# Turno Editorial · AliceLabs

Demo independiente de gestión de redes para Pulsar Café, una marca ficticia.

- Calendario de cinco piezas, filtros por canal, detalle y aprobación local.
- Guion de un reel, flujo de revisión, dossier en PDF y exportación CSV.
- Reporte con datos introducidos por el visitante. No usa cuentas de redes ni publica contenido.

Sitio estático: abre index.html o sírvelo localmente con cualquier servidor de archivos.

## Agente editorial en Cloudflare Workers

La sección **El segundo ojo** revisa borradores por canal y objetivo. Es un agente de reglas editoriales, sin LLM, cuentas de redes, base de datos ni publicación automática. Los datos del calendario y las aprobaciones siguen en el navegador. Revisa únicamente texto de muestra; no envíes datos privados.

- Worker: `worker/agent.mjs`; `GET /health` y `POST /review`.
- La web pública en GitHub Pages es el único origen habilitado para peticiones de navegador.
- Pruebas del Worker: `node worker/test.mjs`.
