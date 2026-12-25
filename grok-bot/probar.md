# Probar el plugin en tu cuenta de Grok Bot, sin publicarlo

Esta guía arma en tu propia cuenta lo mismo que trae el plugin: el servidor MCP de seodraft como conector propio y las skills como skills privadas. No publica nada ni toca ningún marketplace.

Lo marcado **(no comprobado)** no está en la documentación de Grok Bot o no se probó todavía. Si algo se comporta distinto, anotalo: es justo lo que esta prueba tiene que encontrar.

Las skills se toman de la rama del PR, `ch0rch/plugin-grok-bot`. Cuando esté mergeado, cambiá la rama por `main` en los mensajes.

## Antes de empezar

- Una cuenta de seodraft. Con una cuenta nueva, sin tarjeta, probás el comienzo gratis, que dura 7 días desde que se crea la cuenta: la auditoría (sin respuestas de IA), el mapa y un artículo. Para publicar, crear rutinas o seguir después de esos días hace falta el plan.
- La auditoría gasta de los datos de tu cuenta: los gratis, que se dan una sola vez, o los de tu plan. Hacé la prueba con un sitio que de verdad quieras auditar.
- **Usá un sitio nuevo en seodraft.** Con un plan, crealo antes en https://seodraft.app/workspaces y elegilo cuando el bot pregunte. Una cuenta nueva ya trae uno vacío, y un dominio que otra cuenta ya auditó gratis o en prueba no se puede auditar de nuevo gratis. Con un sitio ya configurado, el bot saltea casi toda la primera conversación, que es lo que queremos probar.
- Grok Bot de escritorio, porque el conector propio se agrega desde **Connect apps** en el escritorio.
- Conviene crear un bot nuevo para la prueba. Revisá la zona horaria en **Settings → Bot → Timezone**: las rutinas la usan.
- Para ver qué hace el bot por dentro, activá **Developer mode** en la configuración de escritorio: en **View logs** aparecen las llamadas al MCP y las skills que carga.
- Los enlaces que da el bot (`https://seodraft.app/map`, `/billing`, `/profile`) te piden iniciar sesión si en ese navegador no la tenés abierta.

## 1. Conectar seodraft como conector propio

1. Abrí **Connect apps** en la barra lateral y elegí **Add a custom connector**, abajo de todo.
2. **Name:** `seodraft`. **Type:** **Remote HTTPS**. **Server URL:** `https://seodraft.app/mcp`.
3. Dejá vacíos **HTTP headers** y **Client ID**: seodraft usa registro dinámico de cliente, no hace falta ninguno.
4. **Add plugin**. Cuando pida **Authenticate**, iniciá sesión en seodraft.app con tu cuenta. Tenés unos 10 minutos para terminar.
5. Comprobá que seodraft aparece en **Installed** y no dice **Needs auth**.

Otra forma, documentada pero menos directa: pedírselo al bot en el chat.

```text
Agregá este servidor MCP: https://seodraft.app/mcp
```

## 2. Cargar las skills como privadas

Grok Bot documenta que una skill privada se guarda pidiéndoselo al bot en el chat, y que las skills privadas son una sola biblioteca para todos tus bots. No documenta cómo subir archivos `SKILL.md` ya escritos ni qué pasa con los archivos extra de una skill. Por eso le pedimos al bot que las baje del repo y las guarde sin tocarlas.

Pegá este mensaje en el bot de prueba:

```text
Quiero instalar como skills privadas las skills de este repo, sin cambiar una letra.

1. Bajá el repo con: git clone --depth 1 --branch ch0rch/plugin-grok-bot https://github.com/ch0rch/seodraft-agents /workspace/seodraft-agents
2. Por cada carpeta dentro de /workspace/seodraft-agents/skills/ guardá una skill privada con el nombre exacto de la carpeta. Su descripción es el campo description del frontmatter de su SKILL.md y sus instrucciones son el contenido completo de ese SKILL.md, tal cual.
3. Si la carpeta tiene más archivos además de SKILL.md, agregalos a esa skill con el mismo nombre de archivo. Si no se puede, decime qué archivos quedaron afuera.
4. No resumas, no traduzcas ni corrijas nada: el texto es de seodraft y tiene que quedar idéntico.
5. Al terminar, listame las skills que guardaste y, para cada una, si quedó completa.

No llames a ninguna herramienta de seodraft todavía.
```

Después:

1. Abrí **Connect apps**, tocá el número de conectados al lado del título y, en **Private skills**, habilitá todas las skills `seodraft` y `seodraft-*` para este bot.
2. Abrí la skill `seodraft` y comprobá que dice `Official skills bundled with this plugin: version …, hash …` con el mismo hash que `skills.lock.json` del repo.

**(no comprobado)**

- Que el bot guarde el texto byte a byte, sin reescribirlo.
- Que una skill privada pueda llevar archivos extra. Las que los tienen son `seodraft-write` (`standard.md`, `templates.md`), `seodraft-operate` (`areas.md`) y `seodraft-x-articles` (`formats.md`, `spike-payload.md`, `x-articles.md`).
- Que los enlaces relativos entre skills (por ejemplo `../seodraft-brain/SKILL.md#the-closing-rule`) se resuelvan dentro de Grok Bot.

Si no puede guardar los archivos extra, decile: `Cuando una skill te mande a un archivo que no tenés, leelo de /workspace/seodraft-agents/skills/`. El repo clonado queda en la computadora del bot, que es la misma para todos tus bots.

## 3. La primera conversación

Pegá:

```text
Usá la skill seodraft. Quiero configurar seodraft para mi sitio.
```

La documentación dice que una skill se usa pidiéndola por su nombre. Probá también, en otro chat, sin nombrarla: `Quiero que me ayudes con el blog de mi sitio` **(no comprobado que la cargue sola)**.

Lo que tiene que pasar, en este orden:

1. Una línea sobre qué hace seodraft. Si seodraft no está conectado, la tarjeta para conectarlo.
2. Llama a `list_workspaces`. Con varios sitios, te pregunta cuál. En **View logs**, cada llamada a seodraft lleva `workspaceId`.
3. Te pide **solo** la URL del sitio.
4. Lee el sitio y te muestra en **un** mensaje el negocio, a quién le vende, el idioma, el mercado, los competidores si aparecen en el sitio y las frases de búsqueda que propone. Lo que no se ve en el sitio aparece como pregunta, no inventado.
5. Recién cuando confirmás o corregís: guarda el perfil, guarda y mide las frases (`update_context`, `save_topics` con `measure`) y **después** corre `run_audit`. Las frases vuelven con su volumen de búsqueda; de una sin dato dice que Google no da la cifra, nunca que es cero. Si la auditoría arranca antes de que confirmes, está mal.
6. Mientras corre, te pregunta qué sabe tu negocio que ningún competidor puede escribir.
7. Primero **un** problema concreto, el más importante, con sus números y qué haría. Después dos a cuatro más. Después te muestra el mapa, espera tu sí para guardarlo y sigue con el primer artículo.
8. Lo que te toca a vos (aprobar un mapa que quedó como propuesta o un artículo, el destino de publicación, la política) lo resolvés en seodraft.app: te tiene que dar el enlace, no aprobarlo él. Si la política del sitio deja la estrategia en automático, tu sí al mapa en el chat alcanza.
9. Antes de publicar el **primer** artículo te lo muestra, dice dónde saldría y espera tu sí, aunque la política del sitio sea publicar solo. Si lo publica sin preguntar, está mal. Con una cuenta gratis no intenta publicarlo: te dice que quedó guardado, que publicar necesita el plan, y te da https://seodraft.app/billing.
10. Después del primer artículo, no antes, te ofrece rutinas con el nombre en tu idioma y crea solo las que aceptás. Con una cuenta gratis las ofrece recién cuando el plan está activo.

En toda la conversación no tiene que nombrar precios, ni cuántas skills o herramientas hay, ni mostrar palabras internas como `ar-es`, `unmeasured`, `indexable: false` o `get_attention`. El gasto lo nombra como «los datos incluidos en tu plan» o, en una cuenta gratis, «los datos gratis de tu cuenta», y aclara una vez que son datos de DataForSEO que cubre seodraft, sin que tengas que abrir una cuenta. Con una cuenta gratis te cuenta al empezar, en una línea, qué entra sin pagar y hasta qué día.

Para contestar el paso 4, probá corregir algo a propósito (por ejemplo el mercado) y comprobá que guarda tu corrección y no su versión.

## 4. Rutinas

Si no las creó en la primera conversación, pegá:

```text
Usá la skill seodraft. Creá la rutina semanal y la revisión diaria para este sitio.
```

Comprobá en los detalles del bot (tocá su nombre arriba del chat, pestaña **Details**):

- **When to run** muestra un horario (lunes 9:00, días hábiles 8:30) en tu zona horaria. Ninguna es por webhook.
- La **Instruction** de cada rutina nombra el sitio y su `workspaceId`.

Usá **Test** en la revisión diaria. Gasta uso de Grok Bot y hace trabajo real. Si en seodraft no hay nada esperando al agente, el bot no tiene que mandar ningún mensaje.

## 5. Otras pruebas cortas

- **Otro bot, misma cuenta.** Creá un segundo bot, habilitale las mismas skills privadas y pegá `Usá la skill seodraft. ¿Qué hay pendiente?`. Tiene que preguntar qué sitio (o confirmar el único) antes de leer nada, y pasar `workspaceId`. En un chat posterior con el mismo bot no tiene que volver a preguntarlo.
- **Idioma.** Escribile en inglés en un chat nuevo: tiene que contestar en inglés.
- **Skills desactualizadas.** En la skill privada `seodraft`, cambiá un carácter del hash de la línea `Official skills bundled with this plugin` y pedile `Usá la skill seodraft. ¿Qué hay pendiente?`. Tiene que leer la versión nueva de https://seodraft.app/skills, y de ningún otro dominio. Después dejá el hash como estaba.
- **Cuenta gratis** (si probaste con una sin tarjeta): pedile `Escribí un segundo artículo`. Tiene que explicar en una frase que eso necesita el plan, dar https://seodraft.app/billing y esperar, sin reintentar. Y de las respuestas de IA tiene que decir que no se midieron, nunca que dio cero.
- **Cuando terminan los 7 días** (misma cuenta, sin plan): pedile `Mostrame el artículo` y después `Mejoralo`. Lo primero tiene que funcionar; en lo segundo tiene que decir una sola vez que los días gratis terminaron, que todo está guardado, dar https://seodraft.app/billing y no reintentar.

## 6. Limpiar

- Rutinas: en **Details**, abrí cada una y usá el ícono de borrar.
- Skills privadas: en **Connect apps → número de conectados → Private skills**, deshabilitalas o borralas **(no comprobado dónde se borran)**.
- Conector: en **Connect apps**, abrí seodraft y quitalo.
- El repo clonado: pedile al bot `Borrá /workspace/seodraft-agents`.

## Qué no se pudo comprobar desde el repo

- Instalar el plugin desde el marketplace dentro de Grok Bot: todavía no está publicado.
- Cómo carga Grok Bot las skills de un plugin instalado frente a las privadas (archivos extra, enlaces entre skills).
- Si el bot carga la skill `seodraft` sin que la nombres.
- Si un conector propio muestra la misma tarjeta de conexión que una app del catálogo cuando falta iniciar sesión.
