`validation.js` implementa la validación y simulación local. El formulario no transmite ni persiste datos. `hero-carousel.js` gestiona el carrusel fotográfico de la landing: tres WebP de 1122 × 1402, controles manuales accesibles y reproducción automática cada cinco segundos con fundido de 700 ms. El HTML conserva visible la primera imagen sin JavaScript; con movimiento reducido, la usuaria confirmó selección manual sin autoplay ni fundido. La usuaria también confirmó manualmente experiencia 0/50 aceptada y −1/51 rechazada, LinkedIn vacío permitido, envío simulado y reset funcionales tras los últimos cambios; para el vídeo, Tab pausa, salir del foco no reanuda y Enter sí. Con `prefers-reduced-motion: reduce`, confirmó vídeo inicialmente parado y reproducción manual funcional. Estas son pruebas de la usuaria, no del agente. El agente hizo solo revisión estática y pruebas de sintaxis/diff. La auditoría móvil de Lighthouse del inicio en incógnito informada por la usuaria fue 89/100/100/63 y reportó variantes WebP de 768 px; el agente no ejecutó Lighthouse. Los detalles y el resto de resultados están en `memory-bank/progress.md`. El comando documentado para servirlo desde la raíz es `npx http-server uis/website -p 3000 -a 0.0.0.0`. El texto oficial de política de datos no está disponible y no se inventa política ni enlace. La rama de respaldo conserva un experimento previo React/TypeScript/Vite solo como referencia; no se restauró ni fusionó.
# Contexto técnico y decisiones del proyecto

## Referencia estable del respaldo de interfaces

La rama `backup/avance-interfaces-2026-10-17`, en el commit de referencia `c0288d6c199f2223f302b6bd93bc81a337a4021b`, conserva la configuración pnpm/workspace, los esqueletos React + TypeScript + Vite + Tailwind de `uis/website` y `uis/backoffice`, y sus README. El avance llegó a pantallas mínimas; se comprobaron compilación y arranque, y se utilizó la skill `app-readme`. Son prototipos, no interfaces terminadas.

Este código se separó porque no era necesario para la entrega de infraestructura de agentes. Antes de generar una configuración equivalente en un hito futuro, revisar el respaldo y evaluar qué puede reutilizarse según la consigna vigente. No restaurar ni fusionar automáticamente toda la rama: contiene decisiones que pueden no corresponder al siguiente hito. Para el sitio público actual se acordó HTML + Tailwind CSS + JavaScript, sin React.

## Estado histórico de `feature/agent-memory-bank`

`feature/agent-memory-bank` entregó infraestructura de agentes y documentación; no contenía un árbol de aplicaciones web implementadas. Los README conservados entonces describían las responsabilidades según la plantilla. La configuración React/Vite descrita en la referencia estable pertenecía a la rama de respaldo. El trabajo actual del sitio público se desarrolla por separado en `feature/public-website` y se registra más abajo.

## Responsabilidad de las rutas

- `uis/website`: frontend público para la presencia externa de Nexova. El contenido deberá apoyarse en `CONTEXT.md` y no presentar como disponibles capacidades que sean solo planes.
- `uis/backoffice`: frontend interno para administración y operaciones. Se mantiene separado del website público; las funciones concretas están por definir.
- `services`: backend de la compañía, APIs y workers según necesidad. La plantilla recomienda un backend centralizado con FastAPI y evitar microservicios prematuros. No hay API de Nexova implementada ni se confirma aquí una tecnología de base de datos.

Se mantienen los README de la plantilla. Las explicaciones concretas están en `uis/README.md`, `uis/website/README.md`, `uis/backoffice/README.md` y `services/README.md`.

## Website público: primera versión

La primera versión del sitio público está implementada en `uis/website` con **HTML + Tailwind CSS vía CDN + JavaScript nativo**, sin React, backend, Vite ni configuración de workspace. Sus archivos principales son:

- `index.html`
- `application.html`
- `validation.js`
- `hero-carousel.js`

`index.html` contiene la landing con los datos estructurados Schema.org del contexto oficial; `application.html` contiene el formulario separado y la ilustración aprobada `assets/images/talent-pathways.webp`, mostrada completa en proporción 1:3 y con la columna aún oculta en móvil; `validation.js` implementa la validación y simulación local, `hero-carousel.js` el carrusel de fotos (intervalo de cinco segundos), y `why-video.js` la carga diferida y reproducción controlada del mecanismo cinético de «Por qué Nexova». La integración visual de la ilustración de talento sigue pendiente de comprobar. La fuente del vídeo es `assets/videos/nexova-kinetic-original-web.mp4`; la versión anterior con fundido se descartó porque producía una imagen doble de la pelota. El original conserva su proporción, se reproduce silenciado/en bucle/inline y se pausa fuera de vista o con la pestaña oculta; la preferencia reduced-motion desactiva el autoplay. No se añadieron fundidos ni se alteró el vídeo. Su descripción lo presenta únicamente como metáfora de coordinación, no como tecnología de Nexova. La usuaria aprobó visualmente el vídeo original comprimido y su bucle en la página; esto no equivale a pruebas completas de accesibilidad y responsive. La sección de contacto usa la ambientación conceptual `assets/images/contact-conversation-space.webp` (WebP, 1672 × 941, 231 KB), con panel de datos sobre fondo en escritorio y composición apilada en móvil; no representa una oficina real de Nexova. El título editorial de «Por qué Nexova» es «Cuando el talento conecta, todo se pone en marcha.» La usuaria confirmó que abrió la web, probó navegación y botones y le gusta la tipografía; eso no constituye una prueba completa del formulario, carrusel o video. En `feature/public-website` también se amplió aproximadamente un 20 % la marca del header y se añadió a Servicios un hover suave de fondo y línea, sin giro. Siguen pendientes la revisión responsive completa, pruebas completas de accesibilidad, validación exhaustiva del formulario en navegador, texto oficial de política de datos y Lighthouse. No se incluye una política legal inventada. La rama de respaldo conserva un experimento previo React/TypeScript/Vite solo como referencia; no se restauró ni fusionó. Las comprobaciones estáticas registradas están en `memory-bank/progress.md`.

### Actualización de interfaz en `feature/public-website`

La marca del header queda `text-3xl` en tamaños menores y `text-5xl` desde `lg` en ambas páginas. Las tarjetas informativas de Servicios llevan borde neutro completo de 2 px y hover terracota/rosa (`#B34F39`/`#F3E2DA`), sin transformación ni semántica interactiva; transición de color de 200 ms y sin animación con movimiento reducido. Los controles, campos y radios seleccionables cuentan con focos o estados visuales diferenciados. `application.html` incorpora botón `type="reset"`; su listener limpia mensajes, `aria-invalid`, contador y confirmación junto con el reset nativo, y el submit continúa simulado localmente.

El `<aside>` de bienvenida se oculta íntegro debajo de `lg`; permanece una introducción textual alternativa en la sección del formulario. La política de datos oficial sigue sin estar disponible y no se inventa ni enlaza. El agente no ejecutó pruebas de navegador; la usuaria sí informó pruebas manuales responsive y de navegación, confirmó límites de experiencia, LinkedIn vacío, envío/reset, teclado del vídeo y movimiento reducido (detalladas en `progress.md`). La validación exhaustiva independiente del agente y la revisión visual del aside siguen pendientes.

## Contexto oficial específico del sitio público

La copia íntegra del contexto oficial para la actividad «Sitio Web Público de tu Empresa» está en [`uis/website/context-nexova.md`](../uis/website/context-nexova.md). Su fuente es [CONTEXT-nexova.es.md](https://github.com/4GeeksAcademy/ai-engineering-syllabus/blob/main/content/contexts/01-web-fundamentals/CONTEXT-nexova.es.md). Este documento contiene los requisitos específicos del sitio público y complementa el briefing general de `CONTEXT.md`; no lo sustituye.

## Dirección visual y composición aprobadas

La dirección visual aprobada es humana, cercana, profesional, limpia y clara, con prestigio y delicadeza. Predominan fondos claros (marfil, blanco cálido y arena), con verde petróleo para contrastes y acentos contenidos en terracota, coral apagado, maíz cálido y rosa empolvado. Como referencia estética y de combinación tipográfica se indicó [CAC brand identity — Whiteboard](https://www.whiteboard.is/case-studies/cac-brand-identity). La primera versión aplica Cormorant Garamond en titulares y Source Sans 3 en texto y controles, con la paleta de códigos exactos aprobada en conversación. La landing ya integra fotografías WebP ilustrativas coherentes con la paleta; la revisión visual independiente de sus encuadres sigue pendiente.

La composición aprobada, en el orden y con el contenido requerido por el contexto oficial, es:

- **Header:** nombre a la izquierda y navegación a la derecha.
- **Hero:** texto a la izquierda y fotografía humana a la derecha.
- **Servicios:** tres columnas abiertas con descripciones visibles y pequeños recursos gráficos; apiladas en móvil.
- **Por qué Nexova:** dos columnas asimétricas, con título y fotografía a la izquierda y cuatro argumentos a la derecha.
- **Contacto:** imagen amplia y luminosa de fondo con una zona clara para leer los datos. La implementación usa una ambientación conceptual con sillones arena y terracota; no representa una oficina real de Nexova.
- **Footer:** sencillo y claro.

### Formulario de registro de talento: «Editorial con bienvenida»

Se aprobó en conversación una página separada `application.html`, con presentación e imagen vertical a la izquierda y formulario a la derecha en escritorio. La imagen acompaña el lateral hasta el final del formulario; la implementación actual usa `assets/images/talent-pathways.webp`, que se oculta junto con el `<aside>` en móvil, donde permanece una introducción textual alternativa.

El formulario debe conservar los 11 campos, sus opciones, validaciones y mensajes especificados en el contexto oficial. No se añadirá carga de CV ni extracción de datos. Se mantiene el predominio de fondos claros y la identidad visual aprobada. Se descarta la propuesta «Bloques claros».

Este diseño se aprobó en conversación y se implementó en la primera versión descrita arriba. El estado actual de las interacciones y las pruebas comunicadas por la usuaria se detalla en `memory-bank/progress.md`; la revisión independiente del agente en navegador sigue pendiente.

## Fuente de verdad y restricciones

- `CONTEXT.md` contiene el briefing de Nexova y prevalece sobre resúmenes derivados.
- No inventar hechos, cifras, contactos ni capacidades. Distinguir explícitamente funciones existentes de propuestas futuras.
- No resolver por cuenta propia la contradicción del responsable de Ventas (Megan Clarke / Marcos Ibáñez); queda pendiente.
- Mantener supervisión humana en decisiones profesionales de selección y contratación.
- Escribir en castellano la documentación, reglas y skills; usar identificadores de código en inglés.

## Decisiones aún pendientes

El framework final del backoffice, la tecnología del backend más allá de la recomendación de plantilla, la base de datos, autenticación, integraciones, proveedor/modelo de IA, arquitectura interna de agentes y despliegue no están decididos por este hito. Deben definirse cuando corresponda y registrarse sin confundirlos con el estado actual.

## Hito 2: modelos TypeScript de selección

La fuente específica del hito es el [briefing oficial de Fundamentos de Programación](https://github.com/4GeeksAcademy/ai-engineering-syllabus/blob/main/content/contexts/02-coding-fundamentals/nexova-BRIEFING.es.md), que complementa el contexto general y prevalece para los modelos y funciones de esta actividad. `src/types/models.ts` define las interfaces `Candidate`, `Vacancy` y `SelectionProcess` y sus uniones literales según sus campos, tipos y valores oficiales. Las reglas de validación del briefing pertenecen a las futuras utilidades; las interfaces por sí solas no las aplican.

**Estado inicial (fase 1, histórico):** se añadió TypeScript como única dependencia de desarrollo, `tsconfig.json` estricto, `package-lock.json` y `npm run typecheck`. En ese momento las funciones requeridas aún estaban pendientes; esa descripción no representa el estado actual.

**Estado actual:** están implementadas las 18 funciones del briefing en `src/utils/validations.ts`, `collections.ts`, `search.ts` y `transformations.ts`, con cobertura de pruebas en `tests/`. `package.json` ofrece `npm test` para las tres suites y `npm run typecheck` para TypeScript. La ejecución está comprobada con Node v22.15.0 y npm 9.8.1; se requiere Node con soporte de `--experimental-strip-types` (Node 22.6+), y npm para `npm ci`.

En el primer commit de `feature/domain-models` se habían propuesto `Client`, `ClientRequest`, `ClientRequestContact`, `GrossAnnualSalaryRangeEur`, `Application` y `ApplicationStatus`, con un modelo de vacante basado en request y salarios EUR. La búsqueda de referencias en los archivos rastreados no encontró consumidores fuera de `src/types/models.ts`; por eso se retiraron de la implementación activa al alinear los modelos al briefing, preservando el commit histórico en Git. No se adoptan como requisito actual y solo podrían reconsiderarse como propuestas futuras con una necesidad confirmada.

### Validaciones del hito

`src/utils/validations.ts` implementa las tres funciones autorizadas: `validateCandidate`, `validateVacancy` e `isValidEmail`, con sus firmas oficiales y mensajes en castellano. Las validaciones de candidato aplican el intervalo inclusivo de 0–50 años, salarios positivos, al menos una habilidad, formato básico de email y teléfono no vacío. Las vacantes requieren habilidad, experiencia mínima no negativa, máximos no inferiores a mínimos y salarios positivos con máximo no inferior al mínimo. Los campos numéricos comprobados deben ser finitos; se acumulan errores y no se mutan los datos.

Como higiene de entrada ante cadenas vacías/espacios, email y teléfono se recortan para evaluar contenido; las listas de habilidades deben contener al menos un elemento no vacío tras recorte. Esto no añade restricciones sobre el negocio más allá de los requisitos de presencia documentados. El email conserva una comprobación deliberadamente básica (un `@`, texto a ambos lados y punto posterior en el dominio), no una implementación RFC.

`npm run test:validations` ejecuta `tests/validations.test.mjs` con `node --experimental-strip-types`, usando el soporte nativo de Node y sin instalar paquetes de prueba. Cubre ejemplos válidos, límites y rangos, datos numéricos no finitos, entradas vacías, acumulación, email y ausencia de mutación.

### Colecciones y búsquedas del hito

`src/utils/collections.ts` implementa cinco operaciones: filtros por habilidades, seniority y disponibilidad; ordenamiento ascendente/descendente por salario esperado y experiencia. El filtro de habilidades requiere todas las requeridas y compara ignorando mayúsculas/minúsculas; al no haber requisitos, `every` considera coincidente a cada candidato. Los filtros mantienen el orden relativo de entrada. Los ordenamientos usan copias y conservan la entrada.

`src/utils/search.ts` implementa búsquedas lineales por ID y email, con `null` cuando no hay coincidencia. La comparación de email ignora mayúsculas/minúsculas. La anterior discrepancia queda resuelta tras consultar las fuentes originales en el mismo commit de referencia `ae89516d48ad892bc0dbe4f93d75d9245f1a9db2`: ambas versiones oficiales contienen la regla — «Email comparison should be case-insensitive» (`nexova-BRIEFING.en.md`) y «La comparación de email debe ser case-insensitive» (`nexova-BRIEFING.es.md`). URLs: [briefing inglés](https://github.com/4GeeksAcademy/ai-engineering-syllabus/blob/ae89516d48ad892bc0dbe4f93d75d9245f1a9db2/content/contexts/02-coding-fundamentals/nexova-BRIEFING.en.md) y [briefing español](https://github.com/4GeeksAcademy/ai-engineering-syllabus/blob/ae89516d48ad892bc0dbe4f93d75d9245f1a9db2/content/contexts/02-coding-fundamentals/nexova-BRIEFING.es.md). La búsqueda binaria usa `expectedSalary` en el array ascendente dado, retorna índice o `-1`; con salarios duplicados devuelve el que encuentre el algoritmo, como permite el briefing.

`npm run test:collections-search` ejecuta pruebas nativas de Node sobre los datos oficiales y casos límite, sin dependencias nuevas. Cubre listas vacías, habilidades completas/parciales e insensibles a caso, múltiples disponibilidades, ambos sentidos de ordenación, salarios repetidos, búsquedas lineales y binaria, y no mutación.

### Scoring y agregaciones

`src/utils/transformations.ts` implementa las siete firmas oficiales de scoring, ranking y reportes. Para `calculateCandidateScore`, el bloque de habilidades se limita a 40 puntos incluyendo las habilidades preferidas; required/preferred y skills de candidato se deduplican con comparación en minúsculas. Experiencia evalúa la distancia desde el límite de rango más cercano; seniority usa el orden `Junior`, `Semi-Senior`, `Senior`, `Lead`, `Executive`, e inglés el orden oficial `A1` a `Native`. El salario compara `expectedSalary`, con los extremos inclusivos y 20% sobre el máximo como límite superior inclusivo. La suma final se limita a 0–100 para datos válidos.

Las decisiones siguientes son interpretaciones provisionales donde la consigna no fija comportamiento: lista de requeridas vacía no obtiene los 40 puntos vacuamente completos; los porcentajes usan habilidades requeridas únicas; una habilidad preferida coincide una sola vez; el desempate de top skills es frecuencia descendente y texto en minúsculas ascendente (comparación ordinal), mientras que `skill` conserva la primera grafía encontrada; `topN <= 0` devuelve lista vacía. El promedio usa `expectedSalary`, y tanto promedio como tasa de procesos Hired redondean a dos decimales y devuelven 0 ante listas vacías. La tasa tiene como denominador todos los procesos, no las vacantes.

`rankCandidatesForVacancy` ordena por score descendente; el sort estable de JavaScript conserva orden original para empates y la función no modifica la lista fuente. Agrupaciones y conteos inicializan todos los valores oficiales, incluso vacíos. `findTopSkills` cuenta candidatos por habilidad normalizada, no repeticiones de una habilidad dentro del mismo candidato.
