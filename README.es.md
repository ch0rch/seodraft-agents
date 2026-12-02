# Agentes de seodraft

Plantillas de agentes y plugins listos para conectar con [seodraft](https://seodraft.app), el agente de SEO que escribe sin relleno de IA.

[English](README.md)

## Qué es seodraft

[seodraft](https://seodraft.app/es) es un agente de SEO que funciona como servidor MCP remoto en `https://seodraft.app/mcp`. Lo conectás a la IA que ya usás (Claude, ChatGPT, Cursor, Grok Bot o cualquier cliente MCP) y se encarga del flujo completo del blog:

- **Temas con volumen de búsqueda medido**, con los datos de búsqueda incluidos en el plan. Conectar tu propia cuenta de DataForSEO es opcional.
- **Briefs del SERP**: qué busca la gente y qué cubren los primeros resultados, antes de escribir.
- **Borradores a partir de la evidencia que vos aportás.** Nada de datos, citas ni clientes inventados.
- **Reglas contra el "AI slop"**: sin relleno, con la keyword bien ubicada y sin canibalizar tus posts existentes.
- **Publicación según la política del workspace**, en git o Sanity, o una exportación en Markdown o HTML.

El servidor MCP tiene 15 herramientas y usa OAuth, así que conectar no pide pegar una API key. Las corridas de GEO, el uso y los webhooks van por la API HTTP y sí necesitan una API key que creás vos.

Podés probar gratis los mismos controles con el [detector de AI slop](https://seodraft.app/es/tools/ai-slop).

## Cómo conectarlo

La URL del servidor es siempre la misma: `https://seodraft.app/mcp`. La autenticación es OAuth con registro dinámico de cliente y PKCE.

Necesitás una cuenta de seodraft. La prueba de 7 días pide tarjeta; no se cobra nada si cancelás dentro de la prueba. La tarjeta se deja en [seodraft.app/billing](https://seodraft.app/billing).

- **Claude:** Configuración → Conectores → Agregar conector personalizado, y pegás la URL. En Claude Code: `claude mcp add --transport http seodraft https://seodraft.app/mcp`.
- **ChatGPT:** activás el modo desarrollador y creás una app o conector con la URL y OAuth.
- **Cursor:** usá el botón de instalación del [README en inglés](README.md#cursor) o instalá este repo como plugin.
- **Grok Bot:** partí de la plantilla seodraft Newsroom, https://x.ai/bot/Myl1xWmL1P20IcicRkCzt. Ya conoce la rutina y baja las 7 skills oficiales de https://seodraft.app/skills. La plantilla no trae la conexión MCP: en la primera conversación se agrega `https://seodraft.app/mcp` y se hace el inicio de sesión con OAuth. Más en [`grok-bot/`](grok-bot).
- **eve (Vercel):** mirá la carpeta [`eve/`](eve).

## Precio

seodraft tiene tres planes mensuales. **Emprendedor cuesta US$10** (1 sitio, 1 persona y US$5 de datos), **Freelance US$29** (3 sitios, 5 personas y US$15 de datos) y **Pro US$79** (8 sitios, 10 personas y US$40 de datos). La prueba de 7 días pide tarjeta; no se cobra nada si cancelás dentro de la prueba. Los datos de búsqueda vienen incluidos; conectar tu propia cuenta de DataForSEO es opcional. Más info en [seodraft.app/es/pricing](https://seodraft.app/es/pricing).

## Licencia

[MIT](LICENSE). Cubre solo la configuración, los prompts y la documentación de este repositorio, no el servicio de seodraft.
