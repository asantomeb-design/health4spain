# Historial de Desarrollo - Health4Spain

## Versión 3.8.3 (27 noviembre 2026)

- Se retiran los dos logs de diagnóstico de la 3.8.1 («necesidades crudas del modelo» en `extraerFicha` y «No se abre oportunidad» en `abrirOportunidad`). El flujo Mar-IA → contacto GHL → oportunidad B2C Derivación está verificado en producción. La lógica no cambia.

## Versión 3.8.2 (27 noviembre 2026)

### Mar-IA → GHL: las necesidades llegaban como objeto y se descartaban

El log de la 3.8.1 lo confirmó: gpt-4o-mini devolvió `necesidades` como objeto (`{"cuenta_bancaria":true,"gestorias":[],…}`) en vez de array. `normalizarFicha` solo aceptaba arrays, así que dejaba `[]`. Por eso el contacto no tenía `h4s_categoria_necesidad` y `pideDerivacion` no abría la oportunidad.

- **Prompt** (`INSTRUCCIONES`): formato exacto con ejemplo literal: `["cuenta_bancaria","gestorias"]`, nunca un objeto, `[]` si no hay.
- **`normalizarFicha`**: si llega un objeto, toma las claves con `true` o con un array no vacío. Después filtra igual que antes por `NECESIDADES`. Así no depende solo de que el prompt se cumpla.
- Prueba nueva con el objeto real del log. Los logs de diagnóstico de la 3.8.1 se mantienen.

## Versión 3.8.1 (27 noviembre 2026)

### Mar-IA → GHL: logs de diagnóstico de necesidades y oportunidad

Prueba real en el Preview: contacto creado con tags y ciudad, pero sin `h4s_categoria_necesidad` y sin oportunidad en B2C Derivación. El único log fue «Contacto sincronizado». Por el código, `abrirOportunidad` salió en `pideDerivacion` (salida sin log) con `necesidades = []`. Falta saber si el modelo devolvió `[]` o claves que no coinciden exactamente y que `normalizarFicha` descarta.

- `extraerFicha` registra `[Mar-IA→GHL] necesidades crudas del modelo <json>` antes de normalizar. Solo el array, sin datos personales.
- `abrirOportunidad` registra `[Mar-IA→GHL] No se abre oportunidad: necesidades vacío | sin ciudad <contactId>`.
- El mapeo no se toca hasta ver qué sale en el siguiente test.

## Versión 3.8.0 (27 noviembre 2026)

### Mar-IA crea el contacto en GHL (checklist colaboradores H4S, pasos 10 y 11)

**Causa raíz:** el chat de Mar-IA no creaba ningún contacto en GoHighLevel. Probado el 27/11 con lookup-contact y search-contacts-advanced: cero coincidencias. Tres cosas a la vez:

1. `/api/chat` solo habla con OpenAI y guarda el turno en `chat_messages`. No tiene ninguna llamada a GHL. El prompt v12 (secciones 10 y 12) le dice al modelo «crea/actualiza el contacto y aplica la etiqueta pidio-guia», pero el modelo no tiene ninguna herramienta para hacerlo. La orden se queda en texto.
2. `/api/chat/handoff` sí llama a GHL (`createGHLContact`), pero ningún componente lo llama: `AIChatWidget.tsx` solo hace `fetch('/api/chat')`.
3. El proyecto de Vercel `health4spain` no tiene `GHL_PRIVATE_TOKEN` ni `GHL_LOCATION_ID`. Aunque alguien llamara a handoff, `createGHLContact` diría «Saltando integración» y no haría nada.

**Arreglo:** `src/lib/mar-ia-crm.ts`. Después de cada turno, y solo si el cliente ha escrito un email o un teléfono, el servidor:
- extrae una ficha en JSON con gpt-4o-mini: país, ciudad, perfil, fase, necesidades, si pidió la guía o un asesor, y si no quiere que se guarde nada;
- hace el upsert del contacto en la location Health4Spain (`PGVSSbUitHl5FBptB7r6`);
- pone los tags en una llamada aparte.

Custom fields que rellena: `h4s_categoria_necesidad` (multi, las 11 claves; nunca `seguros_salud`), `h4s_necesidad` (resumen), `h4s_ciudad` y `donde` (zona para el match de colaboradores), `h4s_idioma`, `h4s_pais_origen`, `h4s_perfil_cliente` y `h4s_situacion`.

Tags:
- `origen-chat` y `mar-ia-web`, siempre;
- `pidio-guia`, solo con email;
- `bot-handoff-humano`, si pidió un asesor;
- `servicio-seguros`, si necesita seguro.

El email y el teléfono solo se aceptan si aparecen en lo que escribió el cliente: el modelo no puede inventar un contacto. Si el cliente pidió que no se guarde la conversación, no se envía nada. Va con `waitUntil` (`@vercel/functions`), así no retrasa la respuesta del chat ni la corta Vercel. Nunca rompe el chat: los errores van al log como `[Mar-IA→GHL]`.

**Variable nueva en Vercel:** `H4S_GHL_TOKEN`, el mismo Private Integration token de la location Health4Spain que usa coasemed-web. Si falta, se usa `GHL_PRIVATE_TOKEN`; si faltan las dos, el log dice `Falta H4S_GHL_TOKEN`.

**Pruebas:** `npx tsx --test scripts/pruebas/mar-ia-crm.test.ts` (9 pruebas, OpenAI y GHL simulados). `tsc --noEmit` sin errores.

**Oportunidad para el match:** W1 salta cuando una *oportunidad* entra en «Cualificado» en «B2C Derivación». Crear o actualizar el contacto no basta.

Revisado el 27/11:
- Ningún código abre oportunidades en ese pipeline. health4spain solo las lee (Hub) y coasemed-web solo las mueve (`h4s-match.js`).
- Las 5 que tiene vienen todas del bot de WhatsApp (anuncios de Meta, tags `bot-categoria-a` y `bot-cualificado`). La última es del 06/08 y ninguna viene de la web.

Ahora, cuando la ficha trae al menos una necesidad de colaborador y una ciudad, el chat:
- abre **una** oportunidad en «Nuevo Lead» y la mueve a «Cualificado». Así hay un cambio de etapa real que dispara W1, aunque «Pipeline Stage Changed» no salte al crear. El match lee las necesidades y la ciudad del contacto y reparte todas desde esa oportunidad;
- antes pone el tag `chat-derivacion`, para no abrir una segunda en el turno siguiente;
- no abre otra si el contacto ya tiene una abierta en ese pipeline (por ejemplo, del bot), ni toca las que ya existen.

**Pendiente fuera del código:**
- el workflow de GHL que envía la guía al añadirse `pidio-guia` (hay «H4S - Guía (entrega WhatsApp)» y «H4S - Nutrir guía», pero la API no deja leer sus disparadores);
- decidir si `/api/chat/handoff` se conecta al widget o se retira.

Limitación v1: si el cliente menciona una necesidad nueva después de abierta la oportunidad, se guarda en el contacto pero no relanza el match.

---

## Versión 3.7.0 (27 noviembre 2026)

### Retirada del sistema antiguo de partners + arreglo del 404 de /es/partners

Decisión 0 del checklist de lanzamiento de Colaboradores H4S (26/11/2026): el panel `administrator/partners` tenía cero solicitudes y cero profesionales, así que no hay nada que migrar. El único punto de entrada de colaboradores pasa a ser la landing de coasemed.com (`colaboradores.html`) y su gestión va en GoHighLevel (location Health4Spain, tag `h4s-partners`, pipeline «B2C Derivación»).

**Retirado (21 ficheros, ~3.700 líneas):**

- **Panel:** `src/app/administrator/partners/page.tsx` y la entrada «Partners» del menú lateral (`administrator/layout.tsx`).
- **Páginas públicas:** `src/app/es/partners/` (formulario, gracias, acceso, acceso/contrato y sus clientes).
- **API:** `src/app/api/partners/` (`leads`, `qualify`, `contract-request`, `access/[token]`).
- **Código compartido:** `src/lib/partners.ts` y, en `src/lib/types.ts`, `Partner`, `PartnerLead` y sus tipos (`PartnerService`, `PartnerPlan`, `PartnerTier`, `PartnerCarteraPct`, `PartnerLeadStage`, `PartnerCualificacionTipo`, `PartnerLeadFormPayload`, `PartnerAccessPublicData`).
- **Enlaces:** los 3 de `Navigation.tsx` (menú de escritorio, menú móvil y botón «Partners →» del móvil), «Hazte partner» del pie (`Footer.tsx`), la ruta `partners` de `ROUTES` en los 5 idiomas (es, en, fr, de, pt; las de en, fr, de y pt ya daban 404 porque solo existía la página en español) y, en `dictionaries.ts`, `nav.partners`, `footer.forPartners`, `stickyCta.partners` y `stickyCta.partnersDesc` en los 5 idiomas (las de `stickyCta` no las usaba ningún componente).
- **Contacto (`es/contacto`):** el punto «Partners: únete a nuestro directorio», la columna «Si eres profesional» y el bloque final «¿Eres profesional? · Solicitar acceso partner →». La columna de clientes queda sola y centrada.
- **`messages/es.json`:** `hero.stats.partners` («Partners Verificados»), sin uso.

**Sin tocar:** la tabla `partner_leads` de Supabase (`supabase/16-partner-leads.sql`) queda como está. Tampoco el `mailto:` «¿Eres profesional?» de las páginas de contacto en, fr, de y pt (es un correo, no el sistema antiguo), ni las menciones a «partners» en textos (`profesionales`, `about`) ni en la guía `public/guia-vivir-espana.html`.

**Arreglo del 404:** el commit `ff00956` (20/11/2026, portada estilo KUBEO, sin entrada en este historial) redirigía `/es/partners` y `/es/partners/acceso` a `https://coasemed.com/colaboradores-h4s.html`, que no existe. Comprobado en producción: el menú «Partners» acababa en un 404. El destino pasa a `https://coasemed.com/colaboradores.html`, y una regla nueva `/es/partners/:path*` cubre las páginas retiradas que no tenían redirección (`gracias`, `acceso/contrato`). Ojo: `colaboradores.html` solo existe cuando se fusione con main la rama `colaboradores-h4s-stripe` de coasemed-web. Hasta entonces el destino sigue dando 404.

**Verificación:** `tsc --noEmit` sin errores en esta rama ni en `main`, y ninguna referencia a lo retirado en `src/`.

---

## Versión 3.6.1 (30 junio 2026)

### Guía interactiva «Vivir en España» — corrección de enlaces + documentación

**Archivos:** `public/guia-vivir-espana.html`, `guia definitiva para vivir en España_ORG.html` (sincronizados).

**Correcciones:**

- **`survPath()` / `survUrl()`**: CTAs alineados con `src/lib/routes.ts` — EN `/en/request`, DE `/de/anfrage`, FR `/fr/demande` (evita 404).
- **Trámites:** EX-15 (`modelos-generales`), UNEDasiss (`unedasiss.uned.es`).
- **Transporte Murcia:** Movibus (`movibus.carm.es`), ALSA (`alsa.es`).
- **Asociaciones:** dominios actualizados o enlace web retirado si el sitio está caído.

**Documentación:** `docs/GUIA_VIVIR_ESPANA.md`; actualizados README, índice, ESTADO_PROYECTO, RESUMEN_ACTUALIZACIONES.

**Política acordada:** la guía permanece en HTML como v1 provisional; el HTML del cliente es referencia de contenido, no canal de producción sin revisión; integración Next cuando sea parte del producto principal.

**Commit:** `2ca1818`.

---

## Versión 3.6.0 (18 junio 2026)

### Leads web → GoHighLevel (brief `H4S_BR_1_v2`)

Corrección del payload enviado al CRM tras feedback del cliente (Adol / H4S SEGUROS + CAPTACIÓN). Documentos de referencia en raíz del proyecto: `H4S_BR_1.doc`, `H4S_BR_1_v2.DOC`, `Brief_Javi_Fix_Leads_Web.docx`.

**Problemas corregidos:**

- Servicio como objeto/array en multiservicio → `[object Object]` en emails GHL.
- `h4s_servicio` / `h4s_ciudad` vacíos; ciudad de origen enviada donde debía ir la de destino.
- Falta de marca de canal `origen: web`.

**Implementación:**

- **`POST /api/leads`**: upsert por email/teléfono; servicios fusionados en `leads.servicio` (slugs separados por coma); selección múltiple de servicios en `/es/solicitar`.
- **Webhook** (`buildWebhookPayloadV2`): JSON plano (string o null); mantiene nombres históricos (`ciudad`, `servicio`, `ciudad_origen`); `ciudad` = destino España; **un POST por servicio**.
- **API GHL**: `createGHLContact` con `source: web`, etiquetas `web` + por servicio; custom fields `h4s_*` vía `GHL_CUSTOM_FIELD_IDS`.
- **Textos email**: `servicio_es`, `ciudad_servicio_espana_nombre`, `email_asunto` preconstruido.

**Commits:** `4bf5d5f` (dedup + origen), `62713ff` (alineación v2).

**Pendiente lado cliente:** mapeo en workflow GHL (`servicio` → `h4s_servicio`, `ciudad` → `h4s_ciudad`, plantillas usando `servicio_es` y `ciudad_servicio_espana_nombre`). Detalle: **`README.md`** § CRM GHL.

---

## Versión 3.5.0 (12 junio 2026)

### Hub Colaboradores (comisiones internas B2E)

- **Migración `19-hub-colaboradores.sql`** aplicada en Supabase producción: 9 tablas Hub + vista comisiones + seed ASISA/LBS.
- **SPA `/hub`**: login propio, layout por rol, dashboard, liquidaciones, asignación, comisiones (3 estados), integraciones GHL.
- **APIs `/api/hub/*`**: auth multi-rol, carga CSV (parser ASISA + genérico, dedup SHA-256), asignación bulk, export contable, justificante HTML.
- **Motor de negocio**: `src/lib/hub/` (RBAC, comisiones, IRPF, régimen n+1/n+2, audit log).
- **GHL preparado**: cliente lectura (`ghl-client.ts`), endpoints pipelines/usuarios, webhook entrante con secret + idempotencia; **CVR automático pendiente** confirmación operativa (Claudia).
- **Documentación**: `docs/HUB_COLABORADORES.md`, `HUB_ESTADO_SENCILLO.md`, `docs/reunion-cliente-resumen.pdf`.

### Partners + público

- **Fix layout `/es/partners`**: grids `partners-steps-grid` / `partners-step-card` (tipografía y ancho); evita texto cortado en «De Google a Tu Agenda» y secciones similares.
- **Guía interactiva**: `public/guia-vivir-espana.html` (contenido estático enlazable).

### Otros

- **`.gitignore` en raíz del repo**: excluye archivos sensibles locales (`contraseñas admin.txt`, `test_mail.php`).
- **SerpAPI eliminado del blog IA** (sustituido por OpenAI `web_search`); referencias obsoletas en docs corregidas en esta versión.

---

## Versión 3.4.1 (28 mayo 2026)

### Meta Pixel (Facebook Ads)

- **`MetaPixel.tsx`** + **`src/lib/meta-pixel.ts`**: pixel global en `layout.tsx`; carga tras consentimiento cookies **Marketing** (`CookieConsent.tsx`).
- Eventos **`Lead`** en `LeadForm`, `LandingFormEmbed`, `ContactFormClient`, `PartnersFormClient`.
- Variable **`NEXT_PUBLIC_META_PIXEL_ID=1885591562124890`** en Vercel (Production + Preview); verificado con Meta Pixel Helper.
- HTMLs prototipo partners (`partners_doc/`, `nueva_fase_partners/`) también incluyen pixel + eventos.
- Documentación: **`docs/META_PIXEL.md`**; actualizados README, CONFIGURACION_VERCEL, ESTADO_PROYECTO, índices.

---

## Versión 3.4.0 (8 mayo 2026)

### Blog: asistente IA, traducciones enlazadas y documentación

- **`ai_blog_config`** + wizard «Crear con IA», Config IA, APIs `/api/admin/blog/ai/*` (OpenAI + SerpAPI opcional para noticias).
- **`translation_group_id`** en `blog_posts`; migración `17-blog-translation-groups.sql`; `GET /api/blog/translations`; SEO `buildBlogAlternates`; helper **`src/lib/blog-locale-switch.ts`** usado por **`Navigation.tsx`** y **`LanguageSwitcher.tsx`** (salto al slug correcto entre idiomas en artículos publicados).
- Migración **`18-ai-blog-model-image-gpt-image-1.5.sql`** aplicada en Supabase producción: **`model_image`** y DEFAULT **`gpt-image-1.5`** en `ai_blog_config`.
- Editor: «Generar portada con IA»; **`generate-cover`** normaliza tamaños imagen según modelo (gpt-image vs DALL·E 3).
- Documentación nueva/unificada: **`docs/BLOG_IA_Y_TRADUCCIONES.md`**; actualizados README, ÍNDICE, ESTADO_PROYECTO, supabase/README, GUIA Supabase, CONFIGURACION_VERCEL, AUDITORIA, ESTRATEGIA_BLOG (esquema real), `.env.example`.

---

## Versión 3.2.0 (9 abril 2026)

### SEO: Landings visa no lucrativa + schemas + anti-canibalización

- **100 landings "visa no lucrativa"**: 5 landing madre + 95 landings ciudad (19 ciudades × 5 idiomas). SQL: `13-landing-visa-no-lucrativa.sql`, `14-landing-visa-no-lucrativa-de-fr-pt.sql`.
- **Script generación IA**: `scripts/generate-visa-no-lucrativa-landings.ts` + npm script `generate-visa-landings`.
- **Schema JSON-LD extendido**: `cityPlaceJsonLd()` en destinos (Place con ciudad, provincia, población, % extranjeros) y `localServiceJsonLd()` en landings servicio×ciudad (Service con areaServed local).
- **Anti-canibalización**: keyword "visa no lucrativa" eliminada de `/servicios/seguros` y bloque seguros en destinos (`dictionaries.ts`) — ahora solo en las landings dedicadas.
- **Contacto real**: Teléfono +34 644 404 562 + WhatsApp en footer. Actualizado en `Footer.tsx`, `WhatsAppButton.tsx`, `constants.ts`, `LeadForm.tsx`.
- **Blog styling**: Estilos artículos centralizados en `.blog-article-content` (`globals.css`) con jerarquía H2/H3/H4, spacing, listas, tablas, blockquotes.
- **Home ES**: Meta description alineada con `dictionaries.ts`.
- **Código**: `src/lib/seo.tsx` (2 funciones nuevas), `src/lib/dictionaries.ts` (bloque seguros genérico), `src/app/globals.css`, 5 idiomas × servicios + destinos + blog.

---

## Versión 3.1.0 (2 abril 2026)

### GoHighLevel y leads en español

- **Integración GHL**: Tras insertar en Supabase, `createGHLContact` (API v2 upsert) y `sendLeadToGHLIncomingWebhook` (URL `GHL_INCOMING_WEBHOOK_SALUD`) con una sola pasada de `buildGhlWebhookSpanishFields` (fire-and-forget desde `/api/leads`).
- **Español en CRM**: Custom fields con etiquetas ES; webhook con `servicio_es`, `urgencia_es`, `presupuesto_es`, `ciudad_servicio_espana_nombre`, `pais_origen_es`, `fecha_nacimiento_legible_es`, etc.
- **Admin**: `/administrator/leads` — eliminar leads.
- **Código**: `src/lib/gohighlevel.ts`, `src/lib/ghl-spanish-labels.ts`, `src/app/api/leads/route.ts`.
- **Config**: `.env.example` (variables y mapeo sugerido en GHL).
- **Documentación abril 2026:** decisión de **una sola subcuenta** GHL (sin duplicar locations); segmentación en CRM vía `servicio`, `tipo_ruta` (`salud` \| `otros`) y workflows. Detalle en **`README.md`** (sección CRM GoHighLevel).

---

## Versión 3.0.1 (28 Febrero 2026)

### Logo unificado

- **Logo único**: Toda la web usa `h4s vertical color_recortado.webp` como logo.
- **Constantes**: En `src/lib/constants.ts`, `LOGO_PATHS.siglas`, `LOGO_PATHS.horizontal` y `LOGO_PATHS.vertical` apuntan al mismo archivo.
- **Uso**: Header/navegación, footer, Open Graph, Twitter Cards, JSON-LD y meta SEO (layout y `src/lib/seo.tsx`).
- **Documentación**: README e índices actualizados; `public/images/README.md` describe hero, logo y resto de imágenes.

---

## Versión 2.6.0 (12 Febrero 2026)

### Formulario Embebido en Landings

- **Componente**: `LandingFormEmbed.tsx` — Formulario de conversión directa en hero de landings
- **Condición**: Solo cuando `servicio_slug` y `ciudad_slug` existen (ej. gestorias-jumilla)
- **Flujo**: 2 pasos (datos personales + presupuesto/urgencia), servicio y ciudad fijos
- **Estética**: Idéntica a ContactFormClient (/solicitar) — labels, grids, botones
- **Ubicación**: Debajo de bullets del hero, centrado en PC (`mx-auto`)
- **Rutas**: `servicios/[slug]` y `destinos/[slug]`

### Landings: Mejoras UX

- **H1 interlineado**: `!leading-[1.5]` para evitar solapamiento en títulos largos
- **Formulario centrado**: `max-w-2xl mx-auto` en desktop
- **Iconos**: Círculo-X → Checkmark en sección problemas
- **Enlaces**: `servicio=X&ciudad=Y` en URL → /solicitar abre directamente en paso 3

### Iconos Unificados

- **Seguridad**: Globo → Shield/Lock para "Datos protegidos" (ContactFormClient, LeadForm, PreFooterCTA)
- **Problemas landings**: Círculo-X → Checkmark (servicios/[slug], destinos/[slug])

---

## Versión 2.5.1 (11 Febrero 2026)

### Banner de Cookies (GDPR / Normativa UE)

- **Componente**: `CookieConsent.tsx` — Banner de consentimiento conforme a GDPR
- **Categorías**: Esenciales (siempre activas), Análisis, Marketing — sin casillas pre-marcadas
- **Opciones**: Aceptar todas, Rechazar opcionales, Personalizar (checkboxes por categoría)
- **Modificar consentimiento**: Enlace "Modificar consentimiento de cookies" en footer (Legal)
- **Lib**: `src/lib/cookie-consent.ts` — `getStoredConsent()`, `canUseAnalytics()`, `canUseMarketing()`
- **Página**: `/es/cookies` — Actualizada con referencia al enlace de modificación

### Corrección Menú Móvil

- **Parpadeo**: Corrección del comportamiento del menú móvil en `Navigation.tsx`

---

## Versión 2.5.0 (11 Febrero 2026)

### URL Canónica con www

- **Dominio**: `https://www.health4spain.com` (siempre con www)
- **Redirect 301**: `health4spain.com` → `www.health4spain.com` (next.config.js)
- **metadataBase**: layout.tsx actualizado para canonical y Open Graph
- **Sitemap**: sitemap.ts, sitemap-html con URL www
- **Variables**: .env.example, constants.ts

### UX: Tamaños "Solicitar →" unificados

- **Estándar**: 1rem móvil, 1.125rem desktop, font-weight 600
- **Aplicado en**: /destinos (lista de ciudades), /servicios (lista de servicios)
- **Antes**: destinos usaba text-2xl; ahora usa clase service-arrow
- **Override**: service-item-minimal .service-arrow en globals.css

### Navegación: Blog en navbar

- **Componente**: `Navigation.tsx` — **único navbar del sitio público**
- **Nota**: El layout usa solo `Navigation.tsx`. `Header.tsx` es legacy (no montado en layout); ambos pueden usar `blog-locale-switch.ts` para artículos `/blog/[slug]`.
- **Añadido**: Enlace Blog entre Servicios y Contacto
- **Orden**: Inicio → Destinos → Servicios → Blog → Contacto

### Documentación

- **docs/AUDITORIA.md** (NUEVO): Auditoría completa — rutas, fuentes de datos, CTAs, flujo leads
- README.md: Flujo de datos, CTAs, referencia a auditoría
- RESUMEN_ACTUALIZACIONES.md: Nueva sección mejoras 11 Feb
- CONFIGURACION_VERCEL.md: NEXT_PUBLIC_SITE_URL con www
- docs/ESTRATEGIA_BLOG.md: URLs de ejemplo con www
- INDICE_DOCUMENTACION.md: Fecha actualizada, enlace a auditoría

---

## Versión 2.4.0 (Febrero 2025)

### Migración Destinos a Supabase

- **Fuente única**: Destinos y ciudades desde `ciudades_catalogo` (Supabase)
- **`/es/destinos`**: Usa `getCiudades()`, agrupa por comunidad
- **`/es/contacto`**: Server component que pasa ciudades desde Supabase al formulario
- **`/api/ciudades`**: Nuevo endpoint para componentes cliente (LeadForm)
- **Eliminado**: `src/lib/destinos.ts` (duplicado estático)

### Abogados Generalizado

- **De "Abogados de Extranjería" a "Abogados"** en toda la web
- Incluye: familia, civil, laboral, extranjería y más
- Migración SQL: `supabase/03-actualizar-abogados.sql`

### Diseño y UX

- **Diseño minimalista**: Negro, blanco, rojo. Panel admin actualizado
- **CTAs ampliados**: Servicios, destinos, perfiles y stats totalmente clicables
- **Botón móvil fijo**: "Solicitar Información" en la parte inferior (oculto en contacto)
- **Perfiles actualizados**: Jubilados, Trabajadores, Inversores, Estudiantes

---

## Versión 2.3.0 (Enero 2025)

### Panel de Administración Completo

**Autenticación unificada con Supabase Auth:**
- Login en `/administrator/login` con email/password
- Verificación de emails autorizados via `NEXT_PUBLIC_ADMIN_EMAILS`
- JWT tokens para autenticación en APIs
- Protección de rutas con `ProtectedRoute` component

**Dashboard (`/administrator`):**
- Estadísticas: total leads, leads del mes, posts publicados, landings revisadas
- Gráficos: leads por servicio (top 5), por ciudad (top 5), por estado
- Tabla de últimos 5 leads

**Gestión de Leads (`/administrator/leads`):**
- Lista paginada con filtros (estado, servicio, ciudad, búsqueda)
- Modal de detalle con toda la información del lead
- Cambio de estado: nuevo → contactado → cualificado → asignado → convertido/perdido
- Indicadores de score y urgencia

**Editor de Blog (`/administrator/blog`):**
- Lista de posts con filtros (estado, categoría, búsqueda)
- Editor completo con TinyMCE
- Gestión de imagen destacada
- SEO: meta título, meta descripción
- Estados: borrador, publicado, archivado

**Gestor de Medios (`/administrator/media`):**
- Galería de imágenes del bucket `blog-images`
- Subida drag & drop o por botón
- Creación de carpetas para organizar
- Copiar URL, eliminar imágenes
- Integrado en el editor de blog

**Gestión de Landings (`/administrator/landings`):**
- Lista de 76 landing pages (4 servicios × 19 ciudades)
- Filtros por servicio, estado de revisión
- Toggle de revisado/activo
- Estadísticas de progreso

### APIs Actualizadas

Todas las APIs protegidas ahora usan **Supabase Auth JWT**:

```
POST /api/blog          → Requiere Bearer token
PUT /api/blog/[slug]    → Requiere Bearer token
DELETE /api/blog/[slug] → Requiere Bearer token
GET /api/leads          → Requiere Bearer token
POST /api/upload        → Requiere Bearer token
DELETE /api/upload      → Requiere Bearer token
POST /api/landings      → Requiere Bearer token
PUT /api/landings/[slug] → Requiere Bearer token
...
```

APIs públicas (sin auth):
- `GET /api/blog` - Posts publicados
- `GET /api/blog/[slug]` - Post individual
- `POST /api/leads` - Crear lead (formulario)
- `GET /api/landings` - Landings activas
- `GET /api/landings/[slug]` - Landing individual

### Archivos Creados

```
src/
├── app/administrator/
│   ├── layout.tsx
│   ├── page.tsx (Dashboard)
│   ├── login/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── leads/page.tsx
│   ├── blog/
│   │   ├── page.tsx
│   │   └── [slug]/page.tsx
│   ├── media/page.tsx
│   └── landings/page.tsx
├── components/admin/
│   ├── ProtectedRoute.tsx
│   └── MediaManager.tsx
├── hooks/
│   └── useAuth.ts
└── lib/
    ├── auth.ts (validación JWT)
    └── supabase.ts (helpers admin)

supabase/
├── rls-policies.sql
└── storage-policies.sql
```

---

## Versión 2.2.0 (Enero 2025)

### Sistema de Landing Pages con IA

**✅ COMPLETADO**: 76 landing pages generadas exitosamente (7 Febrero 2026)

**Esquema de base de datos:**
- Tabla `landing_pages` con todos los campos para contenido dinámico
- Tabla `ciudades_catalogo` con 19 ciudades estratégicas
- Tabla `servicios_catalogo` con 4 servicios esenciales
- Tabla `landing_generation_log` para tracking de generaciones
- 4 servicios × 19 ciudades = 76 landings

**Script de generación:**
- `scripts/generate-landings.ts` usando OpenAI GPT-4o-mini
- `scripts/retry-landings.ts` para regenerar landing pages incompletas
- `scripts/check-landings.ts` para verificar estado
- `scripts/verify-landings.ts` para detectar qué faltan
- Prompts optimizados para contenido SEO en español
- Coste real: ~$0.15-0.20 USD (129,200 tokens)

**Proceso de generación:**
- Primera ejecución: 68 exitosas, 8 con errores de JSON
- Corrección manual: Detectada y corregida `gestorias-zaragoza` → `gestorias-san-javier`
- Limpieza de logs: 222 registros obsoletos eliminados
- Tiempo total: ~12 minutos
- Estado final: 76/76 ✅

**Página dinámica:**
- `/es/destinos/[slug]/page.tsx` renderiza las landings
- URL pattern: `/es/destinos/{servicio}-{ciudad}`

**Ciudades incluidas:**
- Región de Murcia (12): Murcia, Cartagena, Lorca, Mazarrón, Torre Pacheco, San Javier, San Pedro del Pinatar, Molina de Segura, Águilas, Cieza, Jumilla, Yecla
- Provincia de Alicante (7): Alicante, Elche, Torrevieja, Orihuela, Rojales, Benidorm, Dénia

### Documentación

**Estructura `/docs`:**
- `ESTRATEGIA_BLOG.md` - Plan de contenido y SEO
- `MODELO_NEGOCIO.md` - Modelo de partners y leads
- `HISTORIAL.md` - Este archivo

**Limpieza:**
- Eliminados 9 archivos markdown redundantes del root
- Consolidada toda la documentación

---

## Versión 2.1.0 (Enero 2025)

### APIs REST

- `/api/blog` - CRUD de posts
- `/api/leads` - Gestión de leads con anti-spam
- `/api/upload` - Subida de imágenes a Supabase Storage

### Base de datos

- Tabla `blog_posts` con soporte multiidioma
- Tabla `leads` con scoring automático
- Índices optimizados para consultas frecuentes

---

## Versión 2.0.0 (Enero 2025)

### Migración a Next.js 15

- App Router con Server Components
- TypeScript estricto
- Tailwind CSS 3.4

### Estructura inicial

- Páginas públicas en `/es` y `/en`
- Componentes reutilizables
- Sistema de formularios con validación

---

## Notas Técnicas

### Next.js 15

- Params en rutas dinámicas son `Promise`: `const { slug } = await params`
- Usar `'use client'` para componentes con hooks

### Supabase

- Cliente público: `supabase` (con anon key)
- Cliente servidor: `createServerSupabaseClient()` (con service role)
- Service role bypasa RLS

### Autenticación

- Admin emails en `NEXT_PUBLIC_ADMIN_EMAILS`
- JWT verificado con `supabase.auth.getUser(token)`
- Hook `useAuth()` para frontend
