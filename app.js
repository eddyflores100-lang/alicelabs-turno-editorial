const posts=[
['Lun','Instagram','Reel','Mismo café, dos moliendas','Abrir con las dos tazas; enseñar el cambio en un solo plano.','¿Ácido o amargo? Prueba cambiar la molienda antes de cambiar de café. Guarda esta receta.'],
['Mar','LinkedIn','Post','Cómo diseñamos el taller','Contar por escrito cómo las preguntas típicas se convierten en prácticas de iniciación.','Un buen taller no empieza con la mejor cafetera: empieza con una pregunta clara. Pide el temario.'],
['Mié','Instagram','Carrusel','La receta en cinco tarjetas','Tarjetas: problema, dosis, agua, tiempo y un ajuste por intento.','15 g de café. 250 ml de agua. Ajusta una sola variable a la vez. Guarda la guía.'],
['Jue','TikTok','Video','¿Por qué pasó tan rápido?','Comparar en pantalla dos tiempos de extracción. Subtítulos, sin tecnicismos.','Mismo café, diferente molienda. ¿Qué método usas en casa?'],
['Vie','Instagram','Stories','La consulta de la semana','Tres pantallas: encuesta, respuesta y CTA con palabra clave.','¿Filtro o prensa? Envía GUÍA por DM y te pasamos el temario.']];
const shots=[['0–3 s','Dos tazas en el mismo plano. «Mismo café. ¿Por qué sabe distinto?»'],['3–9 s','Close-up a molienda gruesa y fina. Mostrar el flujo del agua.'],['9–16 s','Repetir con molienda un punto más fina. «Una variable por vez».'],['16–22 s','Receta en pantalla y cierre: «Guárdalo para tu próxima taza».']];
const id = value => document.getElementById(value);
const el = (tag, value = '', className = '') => Object.assign(document.createElement(tag), {textContent:value,className});
const days = ['LUNES','MARTES','MIÉRCOLES','JUEVES','VIERNES'];
const marks = ['↻','✳','▤','▷','◎'];
const key = 'turno-aprobaciones-v1';
let filter = 'Todos', openerIndex = null, approved = {};
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved && typeof saved === 'object') approved = saved;
} catch {}
const status = i => approved[i] === true ? 'Aprobada localmente' : 'Por revisar';
function draw(){
  const cards = id('cards');
  const active = posts.filter((p) => filter === 'Todos' || p[1] === filter).length;
  const done = posts.filter((p,i) => approved[i] === true).length;
  id('resultCount').textContent = active === 1 ? '1 pieza' : active + ' piezas';
  id('reviewCount').textContent = String(posts.length - done).padStart(2,'0');
  id('approvedCount').textContent = String(done).padStart(2,'0');
  id('progressLabel').textContent = done + ' de ' + posts.length + ' piezas';
  id('approvalProgress').value = done;
  cards.replaceChildren();
  posts.forEach((p,i)=>{
    if(filter !== 'Todos' && p[1] !== filter) return;
    const node = el('article','','card');
    const visual = el('div','','card-visual v'+i);
    visual.setAttribute('aria-hidden','true');
    visual.append(el('span',String(i+1).padStart(2,'0'),'num'),el('span',marks[i],'sig'));
    const b = el('button','','open-card');
    b.append(el('span','Ver pieza'),el('span','↗'));
    b.type='button'; b.dataset.index=String(i); b.setAttribute('aria-label','Ver pieza: '+p[3]);
    b.onclick=()=>openDetail(i);
    node.append(el('div',days[i],'day'),visual,el('div',p[1]+' / '+p[2],'channel'),el('h3',p[3]),el('span',status(i),'status'+(approved[i]===true?' approved':'')),b);
    cards.append(node);
  });
}
function openDetail(i){
  openerIndex=i;
  const p=posts[i], body=id('detailBody');
  const title=el('h3',p[3]); title.id='detailTitle';
  const b=el('button',approved[i]===true?'Volver a revisión':'Aprobar muestra','primary'); b.type='button';
  b.onclick=()=>{
    approved[i]=approved[i]!==true;
    let saved=true;
    try { localStorage.setItem(key,JSON.stringify(approved)); } catch { saved=false; }
    draw();
    id('ann').textContent=p[3]+': '+status(i)+'.'+(saved?'':' No se pudo guardar al recargar.');
    id('detail').close();
    focusOpener();
  };
  const review=el('button','Revisar con el agente','outline'); review.type='button';
  review.onclick=()=>{
    fillAgent(i); openerIndex=null; id('detail').close();
    location.hash='asistente'; id('agentDraft').focus();
  };
  const actions=el('div','','detail-actions'); actions.append(b,review);
  body.replaceChildren(el('p',days[i]+' / '+p[1]+' / '+p[2],'eyebrow'),title,el('p',p[4]),el('strong','Texto propuesto'),el('p',p[5]),actions);
  id('detail').showModal();
}
function focusOpener(){ if(openerIndex!==null) id('cards').querySelector('[data-index="'+openerIndex+'"]')?.focus(); }
id('detail').addEventListener('close',focusOpener);
id('filters').addEventListener('click',e=>{
  const b=e.target.closest('button[data-filter]'); if(!b) return;
  filter=b.dataset.filter;
  id('filters').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  draw(); id('ann').textContent=id('resultCount').textContent+' · '+filter+'.';
});
id('csv').onclick=()=>{
  const rows=[['Día','Canal','Formato','Título','Producción','Texto','Estado'],...posts.map((p,i)=>[...p,status(i)])];
  const csv=rows.map(r=>r.map(x=>'"'+x.replaceAll('"','""')+'"').join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
  const a=el('a'); a.href=url; a.download='alicelabs-turno-editorial.csv'; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  id('ann').textContent='Calendario completo descargado: '+posts.length+' piezas.';
};
shots.forEach((s,i)=>{
  const shot=el('div','','shot'), frame=el('div','','shot-frame');
  frame.append(el('span',['◐','≋','↗','✳'][i]),el('span',s[0]));
  shot.append(frame,el('p',s[1])); id('shots').append(shot);
});
const form=id('metrics');
let example=false;
function report(){
  const f=new FormData(form), r=Number(f.get('reach')), s=Number(f.get('saves')), d=Number(f.get('dms'));
  const pct=x=>new Intl.NumberFormat('es',{style:'percent',maximumFractionDigits:2}).format(x/r);
  id('exampleLabel').textContent=example?'Ejemplo ficticio · no son cifras de un cliente.':r||s||d?'Cifras ingresadas en este navegador.':'Sin cifras cargadas.';
  id('sr').textContent=r?pct(s):'—'; id('dr').textContent=r?pct(d):'—';
  id('decision').textContent=!r?'Introduce el alcance.':!d&&s?'Prueba un CTA más claro.':!s?'Pon la receta antes en el video.':'Compara contra el próximo periodo.';
}
form.addEventListener('input',()=>{example=false; id('exampleLabel').textContent='Cifras editadas. Pulsa «Calcular tasas» para actualizar.';});
form.addEventListener('submit',e=>{e.preventDefault();report();});
id('example').onclick=()=>{
  example=true; form.elements.reach.value=1200; form.elements.saves.value=84; form.elements.dms.value=18; report();
};
draw();

const workerURL='https://turno-editorial-agent.eddyflores100.workers.dev/review';
const agentForm=id('agentForm'), piece=id('agentPiece');
posts.forEach((p,i)=>{const o=el('option',p[3]);o.value=String(i);piece.append(o);});
function fillAgent(index){
  const p=posts[index]; if(!p)return;
  piece.value=String(index);id('agentTitle').value=p[3];id('agentDraft').value=p[5];id('agentChannel').value=p[1];
}
piece.addEventListener('change',()=>fillAgent(Number(piece.value)));
fillAgent(0);
agentForm.addEventListener('submit',async e=>{
  e.preventDefault();
  const submit=id('agentSubmit'), result=id('agentResult'), live=id('agentStatus');
  result.replaceChildren(); submit.disabled=true; live.textContent='Cloudflare Workers está revisando el borrador…';
  try{
    const r=await fetch(workerURL,{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(8000),body:JSON.stringify({channel:id('agentChannel').value,goal:id('agentGoal').value,title:id('agentTitle').value,text:id('agentDraft').value})});
    const j=await r.json();
    if(!r.ok){live.textContent=j.error||'No se pudo completar la revisión.';return;}
    if(!Array.isArray(j.findings)||typeof j.draft!=='string'||typeof j.next!=='string')throw Error('respuesta');
    const notes=el('ul','','agent-notes');
    j.findings.forEach(f=>{const n=el('li');n.append(el('b',f.label),el('span',f.text));notes.append(n);});
    const copy=el('button','Copiar texto','outline'); copy.type='button';
    copy.onclick=async()=>{try{await navigator.clipboard.writeText(j.draft);live.textContent='Texto copiado.';}catch{live.textContent='Selecciona y copia el texto de la propuesta.';}};
    const draft=el('div','','agent-copy');draft.append(el('strong','Texto sugerido'),el('div',j.draft),copy);
    result.append(notes,draft,el('p','Siguiente paso: '+j.next,'agent-next'));
    live.textContent='Revisión lista. Revisa la propuesta antes de usarla.';
  }catch{live.textContent='No se pudo conectar con el agente. Tu borrador sigue aquí.';}
  finally{submit.disabled=false;}
});
