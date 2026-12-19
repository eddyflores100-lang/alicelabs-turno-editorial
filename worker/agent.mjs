const VERSION='2026-12-19.1';
const ORIGIN='https://eddyflores100-lang.github.io';
const channelRules={
  Instagram:{limit:260,medium:'primer fotograma',action:'Guarda esta idea para volver a probarla.'},
  TikTok:{limit:160,medium:'primeros dos segundos',action:'Cuéntanos en comentarios qué método usas.'},
  LinkedIn:{limit:480,medium:'primera línea',action:'Pide el temario por mensaje.'}
};
const goals={
  guardados:{label:'Guardados',cta:'Guarda esta guía para tu próxima prueba.',next:'Comprueba que la guía se entiende sin audio y anota la tasa de guardado.'},
  consultas:{label:'Consultas',cta:'Escribe GUÍA por mensaje si quieres el temario.',next:'Verifica que la palabra clave esté visible y registra las consultas recibidas.'},
  conversacion:{label:'Conversación',cta:'¿Cómo lo haces en casa? Cuéntanos en comentarios.',next:'Recoge las preguntas más repetidas para la siguiente pieza.'}
};
const base={ 'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'};
function send(data,status=200,origin){
  return Response.json(data,{status,headers:{...base,...(origin===ORIGIN?{'Access-Control-Allow-Origin':ORIGIN}:{} )}});
}
async function body(req){
  const reader=req.body?.getReader(); if(!reader) throw Error('empty');
  const d=new TextDecoder('utf-8',{fatal:true}); let s='',bytes=0;
  while(true){const {done,value}=await reader.read();if(done)break;
    bytes+=value.byteLength;if(bytes>4096){await reader.cancel();throw Error('size');}
    s+=d.decode(value,{stream:true});
  }
  return JSON.parse(s+d.decode());
}
const own=(obj,k)=>typeof k==='string'&&Object.hasOwn(obj,k);
function plan(p){
  const ch=channelRules[p.channel], goal=goals[p.goal];
  const text=p.text.trim().replace(/\s+/g,' '), title=p.title.trim().replace(/\s+/g,' ');
  const cta=goal.cta;
  const hasAction=/\b(guarda|guárdalo|comenta|cuéntanos|envía|escribe|pide|comparte|descarga|responde|reserva)\b/i.test(text);
  const removeAction=value=>value.split(/(?<=[.!?])\s+/).filter((x,i,a)=>i!==a.length-1||!/^(guarda|comenta|cuéntanos|envía|escribe|pide|comparte|descarga|responde|reserva)\b/i.test(x)).join(' ');
  const open=title.replace(/[.!?]+$/,'');
  const hook=/^(¿|¡)/.test(open)?title:open+'.';
  let core=removeAction(text);
  if(!core) core=text;
  const available=ch.limit-hook.length-cta.length-3;
  if(core.length>available){
    let split=core.slice(0,Math.max(14,available-1));
    const last=split.lastIndexOf(' ');
    if(last>Math.min(24,split.length/2))split=split.slice(0,last);
    core=split.replace(/[,:;!.?]+$/,'')+'…';
  }
  const draft=[hook,core,cta].join('\n\n');
  const findings=[
    {label:'Formato',text:text.length>ch.limit?'El borrador supera '+ch.limit+' caracteres de trabajo. Acorta y deja la idea central en '+ch.medium+'.':'La extensión encaja con el objetivo de '+p.channel+'. Coloca la idea central en '+ch.medium+'.'},
    {label:'Llamada a la acción',text:hasAction?'Ya hay una invitación. Deja una sola y alinéala al objetivo: '+goal.label.toLowerCase()+'.':'No se detectó una invitación directa. Prueba: '+cta},
    {label:'Control final',text:'Confirma nombres, cifras y permisos del material. El agente no comprueba hechos ni aprueba por ti.'}
  ];
  return {version:VERSION,mode:'reglas-editoriales',findings,draft,next:goal.next};
}
export default {async fetch(req){
 const origin=req.headers.get('Origin');
 const path=new URL(req.url).pathname;
 if(path==='/health'&&req.method==='GET') return send({status:'ok',version:VERSION,mode:'reglas-editoriales'},200,origin);
 if(path!=='/review') return send({error:'Ruta no disponible.'},404,origin);
 if(origin&&origin!==ORIGIN) return send({error:'Origen no permitido.'},403);
 if(req.method==='OPTIONS'){
   return new Response(null,{status:204,headers:{...base,'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600'}});
 }
 if(req.method!=='POST')return send({error:'Usa POST.'},405,origin);
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('Content-Type')||''))return send({error:'Se requiere JSON.'},415,origin);
 let p;try{p=await body(req);}catch(e){return send({error:e.message==='size'?'El borrador es demasiado largo.':'JSON no válido.'},e.message==='size'?413:400,origin);}
 if(!p||!own(channelRules,p.channel)||!own(goals,p.goal)||typeof p.title!=='string'||p.title.trim().length<2||p.title.trim().length>96||typeof p.text!=='string'||p.text.trim().length<10||p.text.trim().length>900)return send({error:'Elige canal y objetivo; usa un título de 2 a 96 caracteres y un borrador de 10 a 900.'},400,origin);
 return send(plan(p),200,origin);
}};
