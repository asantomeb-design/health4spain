// 04/12/2026 (Taller, Fase 3 — traspaso de la maqueta validada
// https://claude.ai/artifact/F5Pxb45QoH373n8vbrf4rg "arma tu kit (familias +
// sub-servicios)"): familias y sub-servicios del kit de /es/servicios, en
// español. Mismo reparto de familias, mismos slugs (una sola verdad por dato
// con itinerario y colaboradores.html) y mismos iconos de línea que ya usaba
// la maqueta — solo cambia el soporte (TS en vez de un objeto JS inline) y
// que el icono se renderiza con el mismo círculo .fam-ico que ya usan el
// resto de servicios (ver IconoFamilia en ArmaTuKit.tsx), para que no
// convivan dos estilos de icono distintos en la misma pantalla.
//
// Items "nuevo:true" son categorías que no existen todavía en
// colaboradores.html: al pasar esto a producción real hay que añadirlas a la
// vez en las dos páginas (regla del proyecto — nunca en una sola). Los que no
// tienen fila propia en servicios_catalogo enrutan, al enviar el kit, a la
// categoría base de su familia (abogados / gestorias) — no se inventa una
// categoría de colaborador que no existe.

export type SeguroSlug = 'salud' | 'hogar' | 'vida' | 'decesos' | 'mascotas' | 'accidentes' | 'dental' | 'kubeo';

export interface Papel {
  texto: string;
}

export interface KitItem {
  slug: string;
  label: string;
  paraQue?: string;
  nuevo?: boolean;
  /** Perfiles para los que este ítem se reordena primero (nunca se oculta). */
  perfiles?: Array<'estudiante' | 'trabajador' | 'jubilado' | 'reagrupacion' | 'empresario'>;
  /** Solo en la familia Salud: subgrupo dentro del acordeón (Atención primaria, Urgencias...). */
  grupo?: string;
  /** Este ítem ES uno de los 6 seguros KUBEO (o el de salud): CTA directa, nunca dentro del kit normal. */
  seguroDirecto?: SeguroSlug;
  /** Coletilla "puede estar incluido en tu seguro de X" bajo este ítem. */
  seguroRelacionado?: SeguroSlug;
  /** Solo en Comunidad y asociaciones: filtro duro por país/ciudad de origen (sin origen = comodín, siempre visible). */
  origen?: string;
  ciudad?: string;
  fuente?: string;
  papeles?: Papel[];
  /** Cuando el ítem no tiene fila propia en servicios_catalogo (nuevo:true sin colaborador propio),
   * a qué categoría real del catálogo enruta al enviar el kit (abogados | gestorias). */
  rutaReal?: string;
}

export type IconoFamiliaKey =
  | 'casa' | 'pata' | 'wifi' | 'sello' | 'balanza' | 'documento' | 'coche' | 'corazon' | 'spa' | 'tijeras' | 'pesa' | 'comunidad' | 'escudo';

export interface Familia {
  id: string;
  nombre: string;
  icono: IconoFamiliaKey;
  /** Familia Salud: lleva buscador propio y sub-grupos plegables. */
  buscador?: boolean;
  /** Pista de checkpoints en la carpeta: comercial (vía colaborador) | oficial (organismos) | comunidad. */
  pista?: 'comercial' | 'oficial' | 'comunidad';
  items: KitItem[];
}

export const NOMBRE_SEGURO: Record<SeguroSlug, string> = {
  salud: 'seguro de salud',
  hogar: 'seguro de hogar',
  vida: 'seguro de vida',
  decesos: 'seguro de decesos',
  mascotas: 'seguro de mascota',
  accidentes: 'seguro de accidentes',
  dental: 'seguro dental',
  kubeo: 'seguro con KUBEO³',
};

// 04/12/2026 (Adol): el seguro de salud va SIEMPRE por un canal propio,
// genérico ("un asesor", nunca una marca ni un mediador por su nombre) y
// nunca mezclado con KUBEO³ — aquí hablamos de extranjeros, no de KUBEO³,
// aunque ambos puedan acabar en el mismo mediador por detrás. El resto de
// seguros (hogar/vida/decesos/mascotas/accidentes/dental) sí son KUBEO³ y
// sí pueden nombrarlo y enlazar a su tarjeta.
export function canalSeguro(s: SeguroSlug): 'salud' | 'kubeo' {
  return s === 'salud' ? 'salud' : 'kubeo';
}

// kit de ejemplo por perfil — mismos 4 ítems reales que la maqueta, cruzando
// varias familias a propósito, para que al probarlo se vea que el kit no es
// una lista dentro de una sola familia.
export const KITS_EJEMPLO: Record<string, string[]> = {
  estudiante: ['homologacion_titulo', 'empadronamiento', 'telefonia_sim', 'inmobiliarias'],
  trabajador: ['cita_seguridad_social', 'empadronamiento', 'cuenta_bancaria', 'telefonia_sim'],
  jubilado: ['empadronamiento', 'registro_ue', 'tarjeta_sanitaria', 'inmobiliarias'],
  reagrupacion: ['escolarizacion', 'registro_civil', 'empadronamiento', 'inmobiliarias'],
  empresario: ['alta_autonomo_reta', 'modelo_036_037', 'cuenta_bancaria', 'gestion_fiscal_autonomo'],
};

export const FAMILIAS: Familia[] = [
  {
    id: 'hogar', nombre: 'Hogar', icono: 'casa',
    items: [
      { slug: 'inmobiliarias', label: 'Alquiler o compra de vivienda', paraQue: 'lo primero de todo: sin dirección no puedes empadronarte ni casi nada más de esta lista' },
      { slug: 'guarda_llaves', label: 'Guarda de llaves', seguroRelacionado: 'hogar' },
      { slug: 'mantenimiento_hogar', label: 'Reparaciones y mantenimiento', seguroRelacionado: 'hogar' },
    ],
  },
  {
    id: 'mascotas', nombre: 'Mascotas', icono: 'pata',
    items: [
      { slug: 'veterinario', label: 'Veterinario', seguroRelacionado: 'mascotas' },
    ],
  },
  {
    id: 'comunicaciones', nombre: 'Comunicaciones', icono: 'wifi',
    items: [
      { slug: 'telefonia_sim', label: 'Móvil y SIM', paraQue: 'un número español te lo piden en el banco, en extranjería y en casi todos los demás trámites' },
      { slug: 'fibra', label: 'Fibra / internet', nuevo: true, paraQue: 'una vez tengas vivienda', rutaReal: 'telefonia_sim' },
    ],
  },
  {
    id: 'organismos_oficiales', nombre: 'Organismos oficiales', icono: 'sello', pista: 'oficial',
    items: [
      { slug: 'empadronamiento', label: 'Ayuntamiento · empadronamiento', nuevo: true, perfiles: ['estudiante', 'trabajador', 'jubilado', 'reagrupacion', 'empresario'], rutaReal: 'gestorias',
        paraQue: 'la puerta de entrada: sin esto no hay NIE/TIE, ni tarjeta sanitaria, ni matrícula escolar',
        papeles: [
          { texto: '[EJEMPLO — verificar por ayuntamiento antes de Fase 3] Pasaporte o DNI en vigor' },
          { texto: '[EJEMPLO] Contrato de alquiler o escritura de la vivienda' },
          { texto: '[EJEMPLO] Autorización del titular si no figuras en el contrato' },
        ] },
      { slug: 'cita_extranjeria', label: 'Gobierno · Extranjería (cita, NIE/TIE)', nuevo: true, perfiles: ['estudiante', 'trabajador', 'jubilado', 'reagrupacion', 'empresario'], rutaReal: 'abogados',
        paraQue: 'con el empadronamiento hecho; el NIE/TIE lo piden después el banco, Hacienda y la Seguridad Social',
        papeles: [
          { texto: '[EJEMPLO — verificar por tipo de trámite antes de Fase 3] Pasaporte en vigor' },
          { texto: '[EJEMPLO] Justificante de pago de la tasa correspondiente (790 012, 790 038...)' },
          { texto: '[EJEMPLO] Empadronamiento o justificante de domicilio' },
          { texto: '[EJEMPLO] Fotografía reciente tamaño carnet' },
        ] },
      { slug: 'tarjeta_sanitaria', label: 'Comunidad Autónoma · tarjeta sanitaria', nuevo: true, perfiles: ['estudiante', 'trabajador', 'jubilado', 'reagrupacion', 'empresario'], paraQue: 'una vez tengas NIE y empadronamiento', rutaReal: 'gestorias' },
      { slug: 'registro_ue', label: 'Europeos · registro ciudadano UE / tarjeta sanitaria europea', nuevo: true, perfiles: ['jubilado', 'trabajador'], paraQue: 'alternativa al TIE si eres de un país UE', rutaReal: 'abogados' },
      { slug: 'cita_seguridad_social', label: 'Gobierno · Seguridad Social (afiliación)', nuevo: true, perfiles: ['trabajador', 'empresario'], paraQue: 'si vienes a trabajar, con el NIE ya en mano', rutaReal: 'gestorias' },
      { slug: 'cita_hacienda', label: 'Gobierno · Agencia Tributaria (NIF, renta)', nuevo: true, perfiles: ['trabajador', 'empresario', 'jubilado'], rutaReal: 'gestorias' },
      { slug: 'cita_sepe', label: 'Gobierno · SEPE (empleo)', nuevo: true, perfiles: ['trabajador'], rutaReal: 'gestorias' },
      { slug: 'escolarizacion', label: 'Comunidad Autónoma · matrícula escolar', nuevo: true, perfiles: ['reagrupacion'], paraQue: 'con el empadronamiento ya hecho', rutaReal: 'gestorias' },
      { slug: 'consulado', label: 'Consulado de tu país · pasaporte, poderes, apostillas', nuevo: true, perfiles: ['estudiante', 'trabajador', 'jubilado', 'reagrupacion', 'empresario'], rutaReal: 'abogados' },
      { slug: 'canje_carnet_conducir', label: 'Gobierno · DGT (canje de carnet)', nuevo: true, perfiles: ['trabajador', 'jubilado', 'empresario'], paraQue: 'más adelante, cuando ya estés instalado', rutaReal: 'gestorias' },
      { slug: 'registro_civil', label: 'Registro Civil · matrimonio o nacimiento', nuevo: true, perfiles: ['reagrupacion'], rutaReal: 'gestorias' },
    ],
  },
  {
    id: 'tramites_legales', nombre: 'Trámites legales', icono: 'balanza',
    items: [
      { slug: 'homologacion_titulo', label: 'Homologación de título extranjero', nuevo: true, perfiles: ['estudiante', 'trabajador'], rutaReal: 'abogados',
        paraQue: 'antes de matricularte o de que te reconozcan el título para trabajar',
        fuente: 'contenido ya publicado en health4spain.com: legalización/apostilla, traducción jurada, solicitud + tasa 790, certificado de plan de estudios',
        papeles: [
          { texto: 'Legalizar o apostillar el título en tu país de origen (Convenio de La Haya si lo firmó)' },
          { texto: 'Traducción jurada al español, por traductor/a reconocido por Asuntos Exteriores' },
          { texto: 'Solicitud + tasa 790 en la sede electrónica del Ministerio de Educación' },
          { texto: 'Certificado de plan de estudios sellado por tu universidad de origen' },
        ] },
      { slug: 'traductor_jurado', label: 'Traductor/a jurado (traducción de documentos oficiales)', nuevo: true, perfiles: ['estudiante', 'trabajador'], paraQue: 'para la homologación y para cualquier documento que pidan en español', rutaReal: 'abogados' },
      { slug: 'residencia_no_lucrativa', label: 'Residencia no lucrativa', nuevo: true, rutaReal: 'abogados' },
      { slug: 'residencia_arraigo', label: 'Residencia por arraigo', nuevo: true, rutaReal: 'abogados' },
      { slug: 'reagrupacion_familiar', label: 'Reagrupación familiar', nuevo: true, rutaReal: 'abogados' },
      { slug: 'constitucion_empresa_autonomo', label: 'Constitución de empresa o alta de autónomo', nuevo: true, paraQue: 'si vienes a montar un negocio, antes de los trámites fiscales', rutaReal: 'gestorias' },
      { slug: 'renovacion_nie_tie', label: 'Renovación de NIE / TIE', nuevo: true, paraQue: 'más adelante, cuando se acerque la caducidad', rutaReal: 'abogados' },
      { slug: 'recurso_denegacion', label: 'Recurso ante una denegación', nuevo: true, rutaReal: 'abogados' },
      { slug: 'nacionalidad_espanola', label: 'Nacionalidad española', nuevo: true, paraQue: 'a largo plazo, tras los años de residencia que toquen', rutaReal: 'abogados' },
      { slug: 'poder_notarial', label: 'Poder notarial', nuevo: true, rutaReal: 'abogados' },
      { slug: 'testamento_herencias', label: 'Testamento y herencias', nuevo: true, rutaReal: 'abogados' },
      { slug: 'divorcio_separacion', label: 'Divorcio o separación', nuevo: true, rutaReal: 'abogados' },
      { slug: 'abogados', label: 'Otro trámite con abogado de extranjería' },
    ],
  },
  {
    id: 'tramites_administrativos', nombre: 'Trámites administrativos', icono: 'documento',
    items: [
      { slug: 'certificado_digital', label: 'Certificado digital / Cl@ve (firma electrónica)', nuevo: true, paraQue: 'te hace falta para casi todos los trámites online que vienen después', rutaReal: 'gestorias' },
      { slug: 'cuenta_bancaria', label: 'Abrir cuenta bancaria', paraQue: 'con el NIE ya en mano, lo piden en seguida para nóminas y alquileres' },
      { slug: 'permiso_trabajo_cuenta_ajena', label: 'Permiso de trabajo por cuenta ajena / modificación de autorización', nuevo: true, perfiles: ['trabajador'], rutaReal: 'abogados' },
      { slug: 'alta_autonomo_reta', label: 'Alta de autónomo en el RETA (Seguridad Social)', nuevo: true, perfiles: ['empresario', 'trabajador'], paraQue: 'si vienes a montar un negocio, justo después de constituirlo', rutaReal: 'gestorias' },
      { slug: 'permiso_trabajo_cuenta_propia', label: 'Permiso de trabajo por cuenta propia (autónomo)', nuevo: true, perfiles: ['empresario'], rutaReal: 'abogados' },
      { slug: 'modelo_036_037', label: 'Alta censal en Hacienda (modelo 036/037)', nuevo: true, perfiles: ['empresario', 'trabajador'], paraQue: 'junto con el alta de autónomo', rutaReal: 'gestorias' },
      { slug: 'licencia_apertura_actividad', label: 'Licencia de apertura o actividad (ayuntamiento)', nuevo: true, perfiles: ['empresario'], rutaReal: 'gestorias' },
      { slug: 'gestion_fiscal_autonomo', label: 'Gestión fiscal y contable de autónomo (trimestral/anual)', nuevo: true, perfiles: ['empresario', 'trabajador'], paraQue: 'ya con el alta hecha, para el día a día', rutaReal: 'gestorias' },
      { slug: 'nominas_seguridad_social_empleados', label: 'Nóminas y Seguridad Social de empleados', nuevo: true, perfiles: ['empresario'], rutaReal: 'gestorias' },
      { slug: 'declaracion_renta', label: 'Declaración de la renta (IRPF)', nuevo: true, paraQue: 'más adelante, cuando llegue la campaña', rutaReal: 'gestorias' },
      { slug: 'certificado_antecedentes_penales', label: 'Certificado de antecedentes penales (apostillado)', nuevo: true, rutaReal: 'gestorias' },
      { slug: 'subvenciones_ayudas_autonomo', label: 'Subvenciones y ayudas al autónomo o emprendedor', nuevo: true, perfiles: ['empresario'], rutaReal: 'gestorias' },
      { slug: 'gestorias', label: 'Gestoría' },
    ],
  },
  {
    id: 'movilidad_transporte', nombre: 'Movilidad y transporte', icono: 'coche',
    items: [
      { slug: 'traslados_aeropuerto', label: 'Traslados aeropuerto', paraQue: 'lo primero, nada más aterrizar' },
      { slug: 'agencias_viaje', label: 'Agencia de viajes', paraQue: 'para venir, y para volver a ver a los tuyos' },
      { slug: 'mudanza_enseres', label: 'Mudanza o transporte de enseres', nuevo: true, rutaReal: 'traslados_aeropuerto' },
      { slug: 'alquiler_coches', label: 'Alquiler de coche', paraQue: 'mientras decides si compras o no' },
      { slug: 'bonos_transporte', label: 'Bono de transporte público', nuevo: true, rutaReal: 'gestorias' },
      { slug: 'compra_vehiculo', label: 'Compra de coche (nuevo o segunda mano)', nuevo: true, rutaReal: 'alquiler_coches' },
      { slug: 'matriculacion_vehiculo', label: 'Matriculación de vehículo extranjero', nuevo: true, paraQue: 'si traes tu propio coche de fuera', rutaReal: 'gestorias' },
      { slug: 'seguro_coche', label: 'Seguro de coche', nuevo: true, paraQue: 'antes de circular, en cuanto tengas coche', rutaReal: 'gestorias' },
      { slug: 'guardacoches', label: 'Guardacoches / parking', seguroRelacionado: 'hogar' },
      { slug: 'itv', label: 'ITV', nuevo: true, rutaReal: 'gestorias' },
    ],
  },
  {
    id: 'salud', nombre: 'Salud', icono: 'corazon', buscador: true,
    items: [
      { slug: 'consulta_medico_general', label: 'Consulta médico de familia', nuevo: true, seguroRelacionado: 'salud', grupo: 'Atención primaria', rutaReal: 'seguros' },
      { slug: 'pediatria', label: 'Pediatría', nuevo: true, seguroRelacionado: 'salud', grupo: 'Atención primaria', rutaReal: 'seguros' },
      { slug: 'enfermeria_curas', label: 'Enfermería y curas', nuevo: true, seguroRelacionado: 'salud', grupo: 'Atención primaria', rutaReal: 'seguros' },
      { slug: 'revision_medica_anual', label: 'Revisión médica anual / chequeo', nuevo: true, seguroRelacionado: 'salud', grupo: 'Atención primaria', rutaReal: 'seguros' },
      { slug: 'vacunacion', label: 'Vacunación', nuevo: true, seguroRelacionado: 'salud', grupo: 'Atención primaria', rutaReal: 'seguros' },
      { slug: 'medicina_preventiva', label: 'Medicina preventiva', nuevo: true, seguroRelacionado: 'salud', grupo: 'Atención primaria', rutaReal: 'seguros' },
      { slug: 'urgencias', label: 'Urgencias médicas 24h', nuevo: true, seguroRelacionado: 'salud', grupo: 'Urgencias', rutaReal: 'seguros' },
      { slug: 'urgencias_pediatricas', label: 'Urgencias pediátricas', nuevo: true, seguroRelacionado: 'salud', grupo: 'Urgencias', rutaReal: 'seguros' },
      { slug: 'ambulancia', label: 'Ambulancia / traslado urgente', nuevo: true, seguroRelacionado: 'salud', grupo: 'Urgencias', rutaReal: 'seguros' },
      { slug: 'hospitalizacion_cirugia', label: 'Hospitalización médica o quirúrgica', nuevo: true, seguroRelacionado: 'salud', grupo: 'Hospitalización', rutaReal: 'seguros' },
      { slug: 'cirugia_general', label: 'Cirugía general', nuevo: true, seguroRelacionado: 'salud', grupo: 'Hospitalización', rutaReal: 'seguros' },
      { slug: 'maternidad', label: 'Maternidad y parto', nuevo: true, seguroRelacionado: 'salud', grupo: 'Hospitalización', rutaReal: 'seguros' },
      { slug: 'uci', label: 'UCI / cuidados intensivos', nuevo: true, seguroRelacionado: 'salud', grupo: 'Hospitalización', rutaReal: 'seguros' },
      { slug: 'protesis_implantes', label: 'Prótesis e implantes', nuevo: true, seguroRelacionado: 'salud', grupo: 'Hospitalización', rutaReal: 'seguros' },
      { slug: 'habitacion_individual', label: 'Habitación individual', nuevo: true, seguroRelacionado: 'salud', grupo: 'Hospitalización', rutaReal: 'seguros' },
      { slug: 'cardiologia', label: 'Cardiología', nuevo: true, seguroRelacionado: 'salud', grupo: 'Especialistas', rutaReal: 'seguros' },
      { slug: 'dermatologia', label: 'Dermatología', nuevo: true, seguroRelacionado: 'salud', grupo: 'Especialistas', rutaReal: 'seguros' },
      { slug: 'ginecologia_obstetricia', label: 'Ginecología y obstetricia', nuevo: true, seguroRelacionado: 'salud', grupo: 'Especialistas', rutaReal: 'seguros' },
      { slug: 'traumatologia', label: 'Traumatología', nuevo: true, seguroRelacionado: 'salud', grupo: 'Especialistas', rutaReal: 'seguros' },
      { slug: 'oftalmologia', label: 'Oftalmología', nuevo: true, seguroRelacionado: 'salud', grupo: 'Especialistas', rutaReal: 'seguros' },
      { slug: 'otorrino', label: 'Otorrinolaringología', nuevo: true, seguroRelacionado: 'salud', grupo: 'Especialistas', rutaReal: 'seguros' },
      { slug: 'digestivo', label: 'Aparato digestivo', nuevo: true, seguroRelacionado: 'salud', grupo: 'Especialistas', rutaReal: 'seguros' },
      { slug: 'endocrinologia', label: 'Endocrinología', nuevo: true, seguroRelacionado: 'salud', grupo: 'Especialistas', rutaReal: 'seguros' },
      { slug: 'neurologia', label: 'Neurología', nuevo: true, seguroRelacionado: 'salud', grupo: 'Especialistas', rutaReal: 'seguros' },
      { slug: 'urologia', label: 'Urología', nuevo: true, seguroRelacionado: 'salud', grupo: 'Especialistas', rutaReal: 'seguros' },
      { slug: 'salud_mental_psicologia', label: 'Psiquiatría y psicología', nuevo: true, seguroRelacionado: 'salud', grupo: 'Especialistas', rutaReal: 'seguros' },
      { slug: 'analisis_clinicos', label: 'Análisis clínicos y laboratorio', nuevo: true, seguroRelacionado: 'salud', grupo: 'Especialistas', rutaReal: 'seguros' },
      { slug: 'diagnostico_imagen', label: 'Diagnóstico por imagen (radiología, ecografía, TAC, resonancia)', nuevo: true, seguroRelacionado: 'salud', grupo: 'Especialistas', rutaReal: 'seguros' },
      { slug: 'rehabilitacion_fisioterapia', label: 'Rehabilitación y fisioterapia prescrita', nuevo: true, seguroRelacionado: 'salud', grupo: 'Especialistas', rutaReal: 'seguros' },
    ],
  },
  {
    id: 'bienestar', nombre: 'Bienestar', icono: 'spa',
    items: [
      { slug: 'clinica_dental', label: 'Clínica dental', seguroRelacionado: 'dental' },
      { slug: 'fisioterapia', label: 'Fisioterapia', seguroRelacionado: 'salud' },
      { slug: 'optica', label: 'Óptica', seguroRelacionado: 'salud' },
    ],
  },
  {
    id: 'belleza', nombre: 'Belleza', icono: 'tijeras',
    items: [
      { slug: 'peluqueria_estetica', label: 'Peluquería y estética' },
      { slug: 'medicina_estetica', label: 'Medicina estética', nuevo: true, rutaReal: 'peluqueria_estetica' },
    ],
  },
  {
    id: 'deporte', nombre: 'Deporte', icono: 'pesa',
    items: [
      { slug: 'gimnasios', label: 'Gimnasios' },
      { slug: 'clubs_deportivos', label: 'Clubs deportivos' },
      { slug: 'campos_golf', label: 'Golf' },
      { slug: 'senderismo', label: 'Senderismo' },
      { slug: 'yoga', label: 'Yoga' },
      { slug: 'alpinismo', label: 'Alpinismo' },
    ],
  },
  {
    id: 'comunidad', nombre: 'Comunidad y asociaciones', icono: 'comunidad', pista: 'comunidad',
    items: [
      { slug: 'atime_cartagena', label: 'ATIME Cartagena (comunidad marroquí)', nuevo: true, origen: 'marruecos', ciudad: 'Cartagena', rutaReal: 'gestorias',
        fuente: 'Asociación de Trabajadores e Inmigrantes Marroquíes en España, delegación Cartagena (estudio Anales de Historia Contemporánea, Univ. de Murcia)' },
      { slug: 'ruminahui_murcia', label: 'Asociación Rumiñahui (comunidad ecuatoriana)', nuevo: true, origen: 'ecuador', rutaReal: 'gestorias',
        fuente: 'Asociación Rumiñahui Hispano Ecuatoriana, con delegada para la Región de Murcia — participa en el Foro Regional para la Inmigración (acta CARM)' },
      { slug: 'senegaleses_murcia', label: 'Asociación de Senegaleses de Murcia', nuevo: true, origen: 'senegal', ciudad: 'Murcia', rutaReal: 'gestorias',
        fuente: 'citada junto a Columbares y ATIME entre las asociaciones que trabajan con el Ayuntamiento de Murcia (Anales de Historia Contemporánea, Univ. de Murcia)' },
      { slug: 'amigos_ucrania_torrevieja', label: 'Amigos de Ucrania (Casa de Ucrania, Torrevieja)', nuevo: true, origen: 'ucrania', ciudad: 'Torrevieja', rutaReal: 'gestorias',
        fuente: 'El Español, 26/02/2025 — asociación con sede física "Casa de Ucrania" en Torrevieja, presidida por Anna Shkalenko' },
      { slug: 'accem_ucrania_urgente', label: 'ACCEM · ayuda urgente a desplazados de Ucrania (línea 24h)', nuevo: true, origen: 'ucrania', rutaReal: 'gestorias',
        fuente: 'Ministerio de Inclusión, línea 24h para la Región de Murcia: 673 315 020' },
      { slug: 'apoyo_general_migrantes', label: 'Apoyo general a migrantes (Columbares, Murcia Acoge, CEPAIM)', nuevo: true, rutaReal: 'gestorias',
        fuente: 'entidades activas en la Región de Murcia con convenio con la CARM — válido para cualquier origen sin asociación propia confirmada todavía' },
      { slug: 'asociacion_otra', label: 'Otra asociación o comunidad de tu país', nuevo: true, rutaReal: 'gestorias' },
    ],
  },
];

export const PISTAS: Record<'comercial' | 'oficial' | 'comunidad', { id: string; etiqueta: string }[]> = {
  comercial: [
    { id: 'anadido', etiqueta: 'añadido' },
    { id: 'con_asesor', etiqueta: 'con tu asesor' },
    { id: 'asignado', etiqueta: 'colaborador asignado' },
  ],
  oficial: [
    { id: 'anadido', etiqueta: 'añadido' },
    { id: 'con_asesor', etiqueta: 'enlace de tu oficina listo' },
    { id: 'asignado', etiqueta: 'recordatorio activado' },
  ],
  comunidad: [
    { id: 'anadido', etiqueta: 'guardado en tu carpeta' },
  ],
};

/** Todos los ítems de todas las familias, en una lista plana — para buscar por slug. */
export const TODOS_LOS_ITEMS: KitItem[] = FAMILIAS.flatMap((f) => f.items);

export function familiaDeSlug(slug: string): Familia | undefined {
  return FAMILIAS.find((f) => f.items.some((i) => i.slug === slug));
}

export function itemPorSlug(slug: string): KitItem | undefined {
  return TODOS_LOS_ITEMS.find((i) => i.slug === slug);
}

/** Slug que de verdad entiende el catálogo/colaboradores — el propio si no es "nuevo" sin fila real, si no su rutaReal. */
export function slugReal(item: KitItem): string {
  return item.rutaReal || item.slug;
}
