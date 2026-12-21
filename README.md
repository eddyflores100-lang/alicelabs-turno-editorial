# Turno Editorial · AliceLabs

Demo independiente de gestión de redes para Pulsar Café, una marca ficticia.

- Calendario de cinco piezas, filtros por canal, detalle y aprobación local.
- Guion de un reel, flujo de revisión, dossier en PDF y exportación CSV.
- Reporte con datos introducidos por el visitante. No usa cuentas de redes ni publica contenido.

## Vista previa local

Desde la raíz, ejecuta `python3 -m http.server 8000` y abre `http://localhost:8000`. No hace falta instalar dependencias para ver el calendario, descargar el dossier o recorrer la maqueta. La revisión remota del Worker no está habilitada desde `localhost`; comprueba esa lógica por separado con las pruebas de Node.js.

## Agente editorial en Cloudflare Workers

La sección **El segundo ojo** revisa borradores por canal y objetivo. Es un agente de reglas editoriales, sin LLM, cuentas de redes, base de datos ni publicación automática. Los datos del calendario y las aprobaciones siguen en el navegador. Revisa únicamente texto de muestra; no envíes datos privados.

- Worker: `worker/agent.mjs`; `GET /health` y `POST /review`.
- La web pública en GitHub Pages es el único origen habilitado para peticiones de navegador.
- Pruebas del Worker: `node worker/test.mjs` desde la raíz, con una versión de Node.js que incluya `Request` y `Response` (Node.js 18 o posterior).
- Las pruebas llaman al Worker en memoria: no necesitan una cuenta de Cloudflare ni despliegan nada. Cubren Instagram, TikTok y LinkedIn, el rechazo de orígenes no permitidos y entradas inválidas, y el endpoint de salud.
