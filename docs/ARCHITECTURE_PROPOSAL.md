# Nexova Solutions — Propuesta de arquitectura backend
Propuesta de diseño · 26/12/2026

## 1. Contexto y alcance académico
Proyecto ficticio transversal de AI Engineering de 4Geeks Academy. Se solicita una propuesta razonada, no código funcional, en `docs/ARCHITECTURE_PROPOSAL.md` del monorepo existente. Resumen del encargo (no transcripción literal): justificar el patrón según el negocio, proponer carpetas y módulos, describir endpoints y routers FastAPI, investigar organización de aplicaciones FastAPI y separación frontend/backend (repositorios, API, configuración y CORS), identificar al menos dos riesgos y documentar fuentes e influencia. La entrega posterior será mediante enlace GitHub. No se han ejecutado pruebas ni modificado el repositorio para esta propuesta.

## 2. Contexto empresarial (resumen del briefing de 4Geeks)
Nexova, fundada en 2011, opera en Valencia y Miami, tiene 120 empleados y factura aproximadamente 8 millones USD anuales. Sus líneas de negocio son selección de talento, outsourcing de soporte y formación corporativa. Selección: 40 consultores revisan manualmente 30–80 CV por proceso, comunican estados por email y realizan matching por criterio del consultor. Necesita scoring explicable, búsqueda semántica/RAG, portal y comunicaciones automatizadas. Ventas: 18 personas, solo el 40% actualiza regularmente HubSpot; se pierden oportunidades por falta de seguimiento. Formación: 12 personas, catálogo PDF, formularios y hojas de cálculo; necesita catálogo, inscripción, progreso y recomendaciones. Soporte: 30 agentes, resolución media 48 horas frente a SLA de 24; necesita base de conocimiento, RAG, panel y análisis de tickets. Marketing: web antigua y métricas limitadas. RRHH interno: cuatro personas, procesos manuales de contratos, vacaciones, onboarding y evaluaciones. Dirección: informes PDF semanales manuales, 4–8 horas por gerente, datos atrasados. Tecnología: CTO y equipo de seis personas; ATS propio antiguo, HubSpot, Zendesk legacy, Google Workspace y hojas de cálculo desconectados; sin telemetría ni logging centralizado, despliegues manuales. La IA es parte central de las necesidades descritas. No conocemos tráfico, concurrencia, presupuesto técnico, tamaño de bases de datos ni objetivos de disponibilidad cuantificados. Los seis integrantes de tecnología no equivalen necesariamente a seis desarrolladores disponibles.

Antecedentes del proyecto académico: web corporativa con formulario y panel Next.js de selección de talento; modelos Candidate, Vacancy y SelectionProcess trabajados en hitos anteriores. Su estado exacto en GitHub no se ha verificado en esta revisión. La guía del Business Lab, según el contexto recuperado en el trabajo previo, prevé una API FastAPI centralizada bajo services/ con routers por dominio; se aporta enlace para contrastar la versión vigente.

## 3. Decisión arquitectónica
Monolito modular con arquitectura en capas, organizado por dominios y con puertos y adaptadores selectivos. Una aplicación FastAPI central, no un servicio HTTP por dominio. Capas: presentación (routers, esquemas de entrada/salida), negocio (servicios y reglas), acceso a datos e integraciones (repositorios y adaptadores). Las reglas de negocio no deben depender de FastAPI ni de SDK externos. Para integraciones relevantes, la capa de negocio define el contrato (puerto) y la implementación externa lo satisface; la composición de dependencias se realiza fuera de las reglas. Aplicar puertos cuando haya dependencia externa, necesidad de sustitución o pruebas aisladas justificadas; no crear interfaces vacías sistemáticamente.

Justificación: el equipo técnico reducido y el alcance inicial favorecen simplicidad operativa; los sistemas desconectados y la IA justifican aislar dependencias. Una hexagonal completa puede aportar aislamiento uniforme, pero también abstracciones iniciales innecesarias. Capas exclusivamente técnicas son sencillas, pero dispersan cambios de un dominio y pueden acoplar negocio a infraestructura. Microservicios añaden despliegues, comunicación distribuida y consistencia compleja sin carga demostrada. Serverless es una opción de ejecución, no un sustituto de la organización interna; podría evaluarse para tareas concretas. No se descarta evolucionar cuando métricas, aislamiento de fallos o necesidades de escalado lo justifiquen.

## 4. Estructura propuesta (no existente ni obligatoria en su totalidad)
```text
business-lab/
  docs/ARCHITECTURE_PROPOSAL.md
  uis/                         # frontends existentes
  services/
    main.py                 # registro de routers
    database.py             # TinyDB, SQLModel, get_db
    models.py               # modelos SQLModel del Hito 5
    schemas.py              # contratos Pydantic del Hito 5
    routers/
      inventory.py          # obligatorio: /inventory
      recruitment.py        # propuesto
    domains/                # ampliación modular propuesta
      inventory/service.py  # reglas de stock
      recruitment/          # servicios, puertos y adaptadores de IA
    core/                   # configuración, seguridad y logging
    pyproject.toml
    uv.lock
    .env.example
    tests/
```
Añadir __init__.py a paquetes según la organización Python elegida. Los modelos representan conceptos de negocio; schemas define contratos API; para Inventario se utiliza SQLModel y Supabase según el Hito 5; para otros dominios se validarán sus necesidades. Cada dominio mantiene reglas y responsabilidad sobre sus datos. Los módulos se comunican mediante servicios internos explícitos, no HTTP interno ni acceso directo a tablas ajenas; evitar dependencias circulares y código compartido indiscriminado. Configuración y seguridad transversales no deben absorber reglas de negocio. Convenciones PEP8, validación, manejo de excepciones y logs sin datos sensibles. uv para dependencias reproducibles; versionar pyproject.toml y uv.lock, no .venv ni secretos.

## 5. Dominios y prioridades
Selección: candidatos, vacantes, procesos; Inventario: activos, entradas y salidas de TI y Operaciones; Marketing: comunicación y web pública; Ventas: clientes y oportunidades; Formación: catálogo, inscripciones y progreso; Soporte: tickets y conocimiento; RRHH interno: empleados y solicitudes. Informes ejecutivos consumen datos autorizados de los dominios, sin convertirse automáticamente en propietario de esos datos. Tecnología es transversal. Se propone implementar Inventario en el Hito 5 conforme al encargo académico y mantener Selección como prioridad estratégica del negocio, conectando el formulario web y desarrollando progresivamente sus funciones de IA. Soporte y Ventas se incorporarán progresivamente; el orden deberá validarse con el CTO, considerando el incumplimiento del SLA de Soporte. Ventas y Soporte tienen necesidades urgentes según briefing; orden estratégico a validar con CTO. No confundir departamentos con fronteras de dominio ni crear módulos vacíos anticipadamente.

## 6. API propuesta
APIRouter por dominio, registrado en main.py. Las rutas de Inventario conservan exactamente el prefijo `/inventory` exigido. Para las demás rutas se propone versionado `/api/v1` sujeto a compatibilidad con los hitos. Rutas propuestas de Selección relativas a ese prefijo:

| Método | Ruta | Finalidad |
|---|---|---|
| GET | /recruitment/candidates | Listar y filtrar candidatos |
| GET | /recruitment/candidates/{id} | Consultar candidato |
| POST | /recruitment/candidates | Crear candidato |
| PATCH | /recruitment/candidates/{id} | Actualizar parcialmente |
| GET | /recruitment/vacancies | Listar vacantes |
| GET | /recruitment/vacancies/{id} | Consultar vacante |
| POST | /recruitment/vacancies | Crear vacante |
| PATCH | /recruitment/vacancies/{id} | Actualizar vacante |
| GET | /recruitment/selection-processes | Listar procesos |
| GET | /recruitment/selection-processes/{id} | Consultar proceso |
| POST | /recruitment/selection-processes | Crear proceso |
| PATCH | /recruitment/selection-processes/{id} | Actualizar proceso |
| POST | /recruitment/registrations | Recibir el formulario público de registro de talento |
| POST | /recruitment/candidates/{id}/documents | Cargar CV autorizado |
| POST | /recruitment/selection-processes/{id}/assessments | Solicitar evaluación de candidato respecto a vacante; 202 |
| GET | /recruitment/assessments/{id} | Consultar estado y resultado autorizado |
| PATCH | /recruitment/assessments/{id}/review | Registrar revisión humana |
| POST | /recruitment/search | Buscar candidatos por significado y filtros autorizados |

Futuros routers /sales, /training, /support, /hr y /reports, con contratos a definir según requisitos. Usar query parameters para filtros/paginación y path parameters para identificadores. Pydantic para validar contratos, respuestas limitadas a datos necesarios; 200 para consultas/actualizaciones con respuesta, 201 para creación confirmada, 401/403 para autenticación/permisos, 404 para recursos inexistentes, 422 para validación FastAPI, 409 para conflictos cuando corresponda. No eliminar datos indiscriminadamente: definir conservación, supresión y obligaciones aplicables. La lógica no reside en routers. Los endpoints son propuestas, no pruebas realizadas.

### Inventario: requisitos confirmados del Hito 5 (NXV-0201)

El briefing exige una API para equipos y suministros de Valencia y Miami. El objetivo es evitar pérdidas, asignaciones duplicadas y agotamiento de existencias. La estructura obligatoria es `services/main.py`, `database.py`, `models.py`, `schemas.py` y `routers/inventory.py`; los módulos adicionales son una propuesta de evolución, no sustituyen esos archivos.

| Método | Ruta exacta | Finalidad |
|---|---|---|
| GET | /inventory/products | Listar activos con stock calculado |
| POST | /inventory/products | Registrar activo |
| GET | /inventory/products/{id} | Consultar activo y stock |
| POST | /inventory/orders/inbound | Registrar AssetEntry |
| POST | /inventory/orders/outbound | Registrar AssetExit |
| GET | /inventory/orders | Listar entradas y salidas con datos de activos |

- `Asset`: id, name, sku único, category, office; `current_stock` solo en respuesta, nunca almacenado.
- `AssetEntry`: id, asset_id, quantity, supplier, office, created_at, user_uuid.
- `AssetExit`: id, asset_id, quantity, exit_type, assigned_to, office, created_at, user_uuid.
- Stock = suma de entradas menos suma de salidas por activo. Rechazar antes de escribir si la cantidad supera el stock, con HTTP 400 y el mensaje exacto `Insufficient stock for asset '{name}'. Available: {available}, requested: {quantity}.`.
- `assigned_to` obligatorio para `allocation` y nulo para `consumption`. Validar cantidades positivas como medida de diseño. Mantener `office` en modelos y respuestas; ambas oficinas comparten tablas.
- SQLModel y Supabase para activos y movimientos; usuarios en TinyDB, sin tabla SQL de usuarios. Verificar identidad y permisos del administrador y vincular el `user_uuid` al usuario autenticado; no confiar exclusivamente en un UUID recibido del cliente.
- Proteger la comprobación y escritura de salidas mediante una transacción con control de concurrencia por activo; todas las operaciones que modifican existencias deben respetar ese mecanismo. Así se evita que dos salidas simultáneas consuman las mismas unidades. La estrategia concreta se verificará con el motor de datos.
- Pruebas previstas del Hito 5: stock neto con al menos seis activos, cuatro entradas y tres salidas de semilla; rechazo HTTP 400 por exceso, validación de asignación sin destinatario y presencia de office. No se crean datos ni se ejecutan pruebas en esta entrega de arquitectura.

## 7. Frontend/backend y repositorio
Conservar monorepo existente: uis/ y services/ independientes en dependencias, configuración y despliegue. Facilita cambios coordinados, documentación común y revisión por equipo pequeño. Riesgos: acoplamiento accidental, CI innecesaria y permisos de repositorio menos granulares; mitigar con límites, revisiones y pipelines por rutas cuando sea necesario. Repos separados ofrecen aislamiento de acceso y ciclos de release, pero aumentan coordinación de contratos; reevaluar si equipos, permisos o despliegues lo exigen. REST/JSON y contrato OpenAPI; frontend usa URL pública de API configurable; credenciales, claves IA y conexiones solo en backend. CORS permite orígenes concretos del navegador según entorno, no autentica ni sustituye permisos. HTTPS en producción. Respetar Supabase y SQLModel en Inventario; no seleccionar infraestructura adicional sin requisitos.

## 8. Integración, seguridad y evolución
Como supuesto inicial, HubSpot conserva la autoridad sobre clientes y oportunidades, Zendesk sobre tickets y el ATS sobre registros de selección existentes; el nuevo backend conserva sus evaluaciones y estados de trabajo. Validar estos límites con el CTO antes de sincronizar; utilizar identificadores externos y reconciliación de conflictos. No duplicar CRM ni tickets. Evaluar migración del ATS solo tras conocer calidad de datos y capacidades de integración. No asumir que el nuevo backend reemplaza sistemas actuales. Usar tiempos máximos de espera y tratamiento explícito de fallos; reintentos solo cuando sean seguros, evitar duplicados. Para IA prolongada, separar procesamiento de peticiones interactivas; tareas simples pueden ejecutarse en segundo plano, trabajos críticos requieren estado persistido, recuperación y reintentos limitados; un ejecutor recuperable de la misma base de código es suficiente como punto de partida si cumple los objetivos de servicio. Mantener revisión humana de decisiones de selección, trazabilidad del scoring, minimización de datos y evaluación de sesgos y proveedores. Autenticación y autorización por rol y recurso, separación de datos entre clientes cuando proceda, protección del formulario público contra abuso, secretos privados y logs sin CV ni credenciales. Evaluar requisitos de privacidad y transferencias internacionales antes de operar; no se afirma cumplimiento legal. Monitorización, logs estructurados, comprobaciones de disponibilidad y alertas; definir objetivos de servicio y medir antes de separar servicios. Pruebas futuras de reglas, endpoints, contratos de integración, permisos y fallos; ninguna ejecutada.

### Flujo de IA en Selección

1. El consultor autorizado carga el CV; se comprueban tamaño, tipo real y seguridad del archivo, y se almacena de forma privada.
2. Se extrae información relevante, se vincula al candidato y a la vacante y se registra un trabajo persistente con identificador único. La API responde 202 sin esperar el resultado.
3. Un ejecutor recuperable analiza competencias frente a criterios de la vacante mediante un adaptador de IA. Estados: pendiente, en proceso, completado y fallido. Los reintentos limitados y la recuperación de trabajos interrumpidos evitan pérdidas y duplicados.
4. Se registra puntuación, evidencia, limitaciones y versión del modelo y criterios. El consultor revisa y puede corregir la recomendación; no se rechaza automáticamente a candidatos.
5. La búsqueda semántica recupera documentos autorizados por significado. RAG (generación aumentada por recuperación) utiliza fragmentos recuperados para fundamentar respuestas, con referencias a la evidencia y sin ampliar permisos.

Los servicios de negocio coordinan el flujo; los puertos definen contratos de extracción, IA, persistencia y búsqueda; los adaptadores implementan esos contratos. El router no llama directamente al proveedor. Los datos transaccionales y estados requieren almacenamiento persistente; los CV, almacenamiento privado de archivos; la búsqueda semántica, un índice recuperable y sincronizado con permisos y supresiones. No se selecciona producto adicional para archivos o índice semántico.

### Acceso y operación

Propuesta: autenticación central mediante tokens de acceso validados por el backend (emisor, audiencia, caducidad y firma), con autorización por rol y recurso. Evaluar Google Workspace como proveedor de identidad para empleados; no asumir que cubre clientes o candidatos. Consultores acceden a procesos asignados; responsables supervisan los autorizados; administradores gestionan permisos sin acceso indiscriminado a CV. El formulario público de registro de talento pertenece al dominio Selección; su contrato de 11 campos se verificará en el repositorio antes de implementar. Las demás rutas de selección son privadas. Aplicar HTTPS, límites de solicitudes y archivos, auditoría de accesos y protección de secretos. Prever despliegues repetibles, pruebas automatizadas, copias de seguridad y recuperación comprobada.

## 9. Riesgos y mitigación
| Riesgo | Mitigación propuesta |
|---|---|
| Acoplamiento entre dominios | Contratos internos, propiedad de datos, revisiones y pruebas |
| Inconsistencia con sistemas actuales | Fuente de verdad, reconciliación, integración gradual |
| Caída o lentitud de proveedor | Timeouts, errores controlados, reintentos seguros |
| Fallo del backend central | Monitorización, recuperación y evaluación de redundancia según objetivos |
| IA lenta o pérdida de trabajos | Procesamiento separado y persistencia cuando sea necesaria |
| Exposición de datos o abuso | Permisos, minimización, protección de formulario, secretos y trazabilidad |
| Instrucciones maliciosas en CV | Tratar documentos como datos no confiables, limitar herramientas del modelo, validar salidas y exigir revisión humana |
| Archivos maliciosos | Validar formato y tamaño, analizar archivos y aislar extracción |
| Sesgo y puntuación incorrecta | Criterios vinculados a vacante, evaluación de calidad y sesgo, revisión humana y trazabilidad |
| Costes de IA | Límites de consumo, presupuesto, métricas por trabajo y alertas |
| Datos heredados deficientes | Validación, deduplicación y reconciliación antes de migrar |
| Salidas concurrentes de inventario | Transacción y control de concurrencia por activo; prueba de dos solicitudes simultáneas |
| Sobreingeniería | Introducir abstracciones y componentes solo con necesidad demostrada |

## 10. Evolución arquitectónica y mejoras futuras

Las alternativas se han evaluado, pero se incorporarán únicamente cuando exista una necesidad técnica, operativa o económica demostrada. Las medidas esenciales de seguridad y recuperación no se aplazan.

| Evolución | Condición que justificaría incorporarla |
|---|---|
| Worker independiente con escalado propio | Trabajos de IA afectan a latencia o capacidad de la API |
| Broker y colas dedicadas | Volumen, concurrencia o recuperación superan al ejecutor inicial |
| Puertos y adaptadores más generalizados | Aumentan proveedores sustituibles y complejidad de reglas |
| Microservicios | Un dominio requiere despliegue o escalado independiente y el equipo puede operarlo |
| Serverless | Tareas puntuales con demanda variable y coste/latencia favorables |
| Agentes especializados | Procesos repetitivos validados, supervisión y permisos adecuados |
| Monitorización avanzada y redundancia | Métricas y objetivos de disponibilidad justifican inversión |

## 11. Investigación y referencias

- [FastAPI: aplicaciones grandes](https://fastapi.tiangolo.com/tutorial/bigger-applications/). Confirma la composición de una aplicación mediante routers; se adopta un router por dominio, no una API independiente por departamento.
- [FastAPI: configuración](https://fastapi.tiangolo.com/advanced/settings/). Respalda separar configuración de código y centralizar variables de entorno.
- [FastAPI: CORS](https://fastapi.tiangolo.com/tutorial/cors/). Fundamenta configurar orígenes concretos por entorno y distinguir CORS de autorización.
- [FastAPI: tareas en segundo plano](https://fastapi.tiangolo.com/tutorial/background-tasks/). Distingue tareas pequeñas de procesamiento pesado; motiva separar la ejecución de IA de las solicitudes y prever recuperación persistente.
- [Cloud Posse: estrategia de repositorios](https://docs.cloudposse.com/layers/software-delivery/design-decisions/decide-on-repositories-strategy/) y [Gartner: monorepo y multirepo (resumen público)](https://www.gartner.com/en/documents/5082431). La comparación de coordinación centralizada frente a autonomía de equipos respalda conservar el monorepo con límites y despliegues independientes.
- [Temario de AI Engineering, 4Geeks](https://github.com/4GeeksAcademy/ai-engineering-syllabus). Confirma el contexto de aprendizaje de FastAPI, monorepo, RAG y trabajos en segundo plano. El contexto general se apoya en el resumen de trabajo previo y la guía [Business Lab](https://github.com/4GeeksAcademy/business-lab). El briefing específico de Inventario, Hito 5, Nexova, ticket NXV-0201, fue aportado íntegramente por la estudiante desde el repositorio oficial (archivo `nexova-BRIEFING.es.md` de la carpeta Backend Development; ruta interna declarada `05-backend-inventory-orm/nexova-BRIEFING.md`). Este documento determina la estructura obligatoria, entidades, rutas, persistencia y reglas de Inventario. No se ha verificado directamente la versión remota del briefing general ni el estado actual del repositorio de la estudiante.

La propuesta es conceptual: no acredita implementación, pruebas ni cumplimiento normativo. Antes de operar con datos reales deberán evaluarse RGPD, normativa de IA aplicable a selección, transferencias internacionales y obligaciones correspondientes, sin presuponer fechas ni cumplimiento.
