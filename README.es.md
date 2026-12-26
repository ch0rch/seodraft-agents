# Agentes de seodraft

El plugin de seodraft para Grok Bot y Cursor, y plantillas de agentes que se conectan con [seodraft](https://seodraft.app), el agente de SEO que escribe sin relleno de IA.

[English](README.md)

## Qué es seodraft

[seodraft](https://seodraft.app/es) es un agente de SEO/GEO que funciona como servidor MCP remoto en `https://seodraft.app/mcp`. Lo conectás a la IA que ya usás (Grok Bot, Claude, ChatGPT, Cursor o cualquier cliente MCP) y se encarga del flujo completo del blog:

- **Una auditoría del sitio**: para qué búsquedas aparece, qué le falta y qué cubren los competidores, medido con datos de búsqueda de DataForSEO que seodraft incluye: no necesitás una cuenta de DataForSEO.
- **Un mapa de contenido** en clusters, cada uno sacado de lo que encontró la auditoría.
- **Briefs del SERP**: qué busca la gente y qué cubren los primeros resultados, antes de escribir.
- **Borradores a partir de la evidencia que vos aportás.** Nada de datos, citas ni clientes inventados.
- **Reglas contra el "AI slop"**: sin relleno, con la keyword bien ubicada y sin canibalizar tus posts existentes.
- **Publicación según la política del workspace**, en git o Sanity, o una exportación en Markdown o HTML.
- **GEO**: si las respuestas de IA (ChatGPT, Gemini, AI Overviews de Google) citan tu sitio, y qué escribir cuando dejan de hacerlo.

El servidor MCP usa OAuth con registro dinámico de cliente y PKCE, así que conectar no pide pegar una API key.

Podés probar los mismos controles sobre cualquier texto con el [detector de AI slop](https://seodraft.app/es/tools/ai-slop).

## Qué hay en este repo

| Ruta | Qué es |
| --- | --- |
| [`.cursor-plugin/plugin.json`](.cursor-plugin/plugin.json), [`mcp.json`](mcp.json), [`skills/`](skills), [`rules/`](rules), [`assets/`](assets) | El plugin de seodraft para Grok Bot y Cursor: el servidor MCP, las skills y una regla editorial |
| [`skills/seodraft/`](skills/seodraft/SKILL.md) | La skill de entrada: conecta seodraft, lleva la primera conversación y elige la skill oficial para cada trabajo |
| [`skills/seodraft-*`](skills) | Las skills oficiales de seodraft, copiadas byte a byte de [seodraft.app/skills](https://seodraft.app/skills). No se editan acá |
| [`skills.lock.json`](skills.lock.json) | Versión y hashes de esas copias |
| [`scripts/`](scripts) | `sync-skills.mjs` actualiza las copias oficiales; `validate.mjs` revisa el plugin sin red |
| [`grok-bot/`](grok-bot) | El perfil del bot y una guía para probar el plugin en tu cuenta antes de publicarlo |
| [`eve/`](eve) | Una plantilla de agente para [eve](https://eve.dev) (el framework de agentes de Vercel) |

Este repositorio tiene solo configuración, prompts y documentación. seodraft es un servicio alojado y de código cerrado.

## Planes

Una cuenta nueva empieza gratis durante 7 días, sin tarjeta: la auditoría del sitio (sin respuestas de IA), el mapa de contenido y un artículo. Después de esos días lo hecho se puede leer y copiar, y para seguir hace falta el plan. Durante esos días, publicar, exportar, los webhooks, la visibilidad en IA y un segundo artículo ya necesitan el plan; hasta entonces responden `plan_required`. El plan cuesta USD 10 al mes por sitio y se compra en seodraft.app, no en un marketplace; el plugin es gratis y de código abierto. Se elige en [seodraft.app/billing](https://seodraft.app/billing); lo que incluye está en [seodraft.app/es/pricing](https://seodraft.app/es/pricing).

## Cómo conectarlo

La URL del servidor es siempre la misma: `https://seodraft.app/mcp`. La autenticación es OAuth con registro dinámico de cliente y PKCE.

- **Grok Bot:** cuando el plugin esté publicado, abrís **Connect apps**, agregás **seodraft**, tocás **Connect** e iniciás sesión en seodraft.app (ahí mismo podés crear la cuenta). Después le decís al bot, en tu idioma, `Configurá seodraft para mi sitio`. Te pide la URL, te muestra en un solo mensaje lo que entendió del sitio, lo guarda cuando confirmás, corre la auditoría y te lleva al primer problema que vale la pena resolver, al mapa y al primer artículo. Al final te ofrece rutinas y crea solo las que aceptás. Mientras tanto, para probarlo en tu cuenta: [`grok-bot/probar.md`](grok-bot/probar.md).
- **Claude:** Configuración → Conectores → Agregar conector personalizado, y pegás la URL. En Claude Code: `claude mcp add --transport http seodraft https://seodraft.app/mcp`.
- **ChatGPT:** activás el modo desarrollador y creás una app o conector con la URL y OAuth.
- **Cursor:** usá el botón de instalación del [README en inglés](README.md#cursor) o instalá este repo como plugin. Para probarlo local: `rsync -a --delete --exclude .git ./ ~/.cursor/plugins/local/seodraft/` y **Developer: Reload Window**.
- **eve (Vercel):** mirá la carpeta [`eve/`](eve).

## Skills

Grok Bot no le muestra al modelo los recursos de un servidor MCP, así que las skills oficiales viajan dentro del plugin en vez de bajarse al momento.

- **[`seodraft`](skills/seodraft/SKILL.md)**, la skill de entrada. No tiene procedimiento propio: conecta seodraft, elige el workspace, lleva la primera conversación y manda cada trabajo a la skill oficial que corresponde. Responde en el idioma de la persona.
- **Las skills oficiales (`seodraft-*`)** tienen el procedimiento: puesta en marcha, estrategia, redacción, actualización, la rutina semanal, reportes, GEO, tareas, el Brain y X Articles. Su texto es de seodraft y se fija en [seodraft.app/skills](https://seodraft.app/skills), no acá.

Cuando `get_context` informa un `skills.hash` distinto del incluido, el bot lee la versión nueva de seodraft.app/skills para esa corrida.

Para actualizar las copias:

```bash
node scripts/sync-skills.mjs          # baja, verifica cada hash, reemplaza las copias y registra versión y hash
node scripts/sync-skills.mjs --check  # compara con seodraft.app/skills sin escribir; sale con 1 si está atrasado
node scripts/validate.mjs             # revisión sin red, la misma que corre el CI en cada PR
```

## Soporte, privacidad y términos

- Soporte: [seodraft.app/support](https://seodraft.app/support)
- Política de privacidad, con lo que guarda seodraft y lo que le manda tu agente: [seodraft.app/es/privacy](https://seodraft.app/es/privacy)
- Términos del servicio: [seodraft.app/es/terms](https://seodraft.app/es/terms)

## Licencia

[MIT](LICENSE). Cubre solo la configuración, los prompts y la documentación de este repositorio, no el servicio de seodraft.
