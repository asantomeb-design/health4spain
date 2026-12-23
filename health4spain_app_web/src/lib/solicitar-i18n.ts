// 09/12/2026 (Taller, Adol: "esto está roto, hay que mejorar los formularios"):
// textos del nuevo formulario /solicitar (familias desplegables + buscador,
// provincias desplegables + buscador, datos mínimos). Van aparte del
// diccionario general para no tocar los 5 bloques `request` que siguen
// usando otras piezas (errores, urgencias, pantalla de éxito).
import type { Locale } from './routes';
import type { IconoFamiliaKey } from './kit-familias';

export type FamiliaFormId = 'seguros' | 'tramites' | 'hogar' | 'movilidad' | 'bienestar' | 'ocio' | 'otros';

/** Familias del formulario: agrupan los slugs reales de servicios_catalogo.
 * Un slug que no esté aquí cae en «otros», nunca se pierde. */
export const FAMILIAS_FORM: { id: FamiliaFormId; icono: IconoFamiliaKey; slugs: string[] }[] = [
  { id: 'seguros', icono: 'escudo', slugs: ['seguros', 'seguro_hogar', 'seguro_vida', 'seguro_decesos', 'seguro_mascota', 'seguro_accidentes', 'seguro_dental'] },
  { id: 'tramites', icono: 'documento', slugs: ['abogados', 'gestorias', 'cuenta_bancaria'] },
  { id: 'hogar', icono: 'casa', slugs: ['inmobiliarias', 'guarda_llaves', 'mantenimiento_hogar'] },
  { id: 'movilidad', icono: 'coche', slugs: ['traslados_aeropuerto', 'agencias_viaje', 'telefonia_sim', 'alquiler_coches', 'guardacoches'] },
  { id: 'bienestar', icono: 'spa', slugs: ['clinica_dental', 'fisioterapia', 'optica', 'peluqueria_estetica', 'veterinario'] },
  { id: 'ocio', icono: 'pesa', slugs: ['gimnasios', 'clubs_deportivos', 'campos_golf', 'senderismo', 'yoga', 'alpinismo'] },
];

export interface SolicitarTextos {
  familias: Record<FamiliaFormId, string>;
  step1Title: string;
  step1Sub: string;
  buscarServicio: string;
  elegidos: (n: number) => string;
  sinResultados: string;
  step2Title: string;
  step2Sub: string;
  buscarCiudad: string;
  ciudadesN: (n: number) => string;
  step3Title: string;
  step3Sub: string;
  labelNombre: string;
  labelEmail: string;
  labelPrefijo: string;
  labelTelefono: string;
  labelPais: string;
  labelFecha: string;
  masDetalles: string;
  labelUrgencia: string;
  labelMensaje: string;
  cambiar: string;
  continuar: string;
  atras: string;
  paso: (n: number, total: number) => string;
  privacidad: [string, string];
  errorWhatsapp: string;
  limpiar: string;
}

export const SOLICITAR_I18N: Record<Locale, SolicitarTextos> = {
  es: {
    familias: { seguros: 'Seguros', tramites: 'Trámites y papeles', hogar: 'Vivienda y hogar', movilidad: 'Llegada, móvil y coche', bienestar: 'Salud, cuidado y mascotas', ocio: 'Deporte y ocio', otros: 'Otros' },
    step1Title: '¿Qué necesitas?',
    step1Sub: 'Escribe lo que buscas o abre una familia. Puedes elegir varios.',
    buscarServicio: 'Ej.: abogado, piso, seguro, gimnasio…',
    elegidos: (n) => (n === 1 ? '1 elegido' : `${n} elegidos`),
    sinResultados: 'No lo encontramos. Elige lo más parecido y cuéntanoslo en el último paso.',
    step2Title: '¿En qué ciudad?',
    step2Sub: 'Escribe tu ciudad o abre tu provincia.',
    buscarCiudad: 'Ej.: Elche, Málaga, Madrid…',
    ciudadesN: (n) => (n === 1 ? '1 ciudad' : `${n} ciudades`),
    step3Title: '¿Cómo te contactamos?',
    step3Sub: 'Solo lo justo para que te llame la persona adecuada.',
    labelNombre: 'Nombre',
    labelEmail: 'Email',
    labelPrefijo: 'Prefijo',
    labelTelefono: 'Teléfono o WhatsApp',
    labelPais: 'País de origen (opcional)',
    labelFecha: 'Fecha de nacimiento (para el seguro de salud)',
    masDetalles: 'Añadir detalles (opcional)',
    labelUrgencia: '¿Cuándo lo necesitas?',
    labelMensaje: '¿Algo más que debamos saber?',
    cambiar: 'cambiar',
    continuar: 'Continuar',
    atras: 'Atrás',
    paso: (n, total) => `Paso ${n} de ${total}`,
    privacidad: ['Al enviar aceptas nuestra ', 'política de privacidad'],
    errorWhatsapp: 'Si no se envía, escríbenos por WhatsApp',
    limpiar: 'Borrar búsqueda',
  },
  en: {
    familias: { seguros: 'Insurance', tramites: 'Paperwork and legal', hogar: 'Housing and home', movilidad: 'Arrival, phone and car', bienestar: 'Health, care and pets', ocio: 'Sport and leisure', otros: 'Other' },
    step1Title: 'What do you need?',
    step1Sub: 'Type what you are looking for or open a group. You can pick several.',
    buscarServicio: 'E.g. lawyer, flat, insurance, gym…',
    elegidos: (n) => `${n} selected`,
    sinResultados: 'No match. Pick the closest one and tell us more in the last step.',
    step2Title: 'Which city?',
    step2Sub: 'Type your city or open your province.',
    buscarCiudad: 'E.g. Elche, Málaga, Madrid…',
    ciudadesN: (n) => (n === 1 ? '1 city' : `${n} cities`),
    step3Title: 'How can we reach you?',
    step3Sub: 'Just enough for the right person to call you.',
    labelNombre: 'Name',
    labelEmail: 'Email',
    labelPrefijo: 'Code',
    labelTelefono: 'Phone or WhatsApp',
    labelPais: 'Country of origin (optional)',
    labelFecha: 'Date of birth (for health insurance)',
    masDetalles: 'Add details (optional)',
    labelUrgencia: 'When do you need it?',
    labelMensaje: 'Anything else we should know?',
    cambiar: 'change',
    continuar: 'Continue',
    atras: 'Back',
    paso: (n, total) => `Step ${n} of ${total}`,
    privacidad: ['By sending you accept our ', 'privacy policy'],
    errorWhatsapp: 'If it does not send, message us on WhatsApp',
    limpiar: 'Clear search',
  },
  fr: {
    familias: { seguros: 'Assurances', tramites: 'Démarches et papiers', hogar: 'Logement et maison', movilidad: 'Arrivée, mobile et voiture', bienestar: 'Santé, soins et animaux', ocio: 'Sport et loisirs', otros: 'Autres' },
    step1Title: 'De quoi avez-vous besoin ?',
    step1Sub: 'Tapez ce que vous cherchez ou ouvrez une famille. Plusieurs choix possibles.',
    buscarServicio: 'Ex. : avocat, appartement, assurance, salle de sport…',
    elegidos: (n) => (n === 1 ? '1 choisi' : `${n} choisis`),
    sinResultados: 'Aucun résultat. Choisissez le plus proche et précisez à la dernière étape.',
    step2Title: 'Dans quelle ville ?',
    step2Sub: 'Tapez votre ville ou ouvrez votre province.',
    buscarCiudad: 'Ex. : Elche, Málaga, Madrid…',
    ciudadesN: (n) => (n === 1 ? '1 ville' : `${n} villes`),
    step3Title: 'Comment vous joindre ?',
    step3Sub: 'Le strict nécessaire pour que la bonne personne vous appelle.',
    labelNombre: 'Nom',
    labelEmail: 'E-mail',
    labelPrefijo: 'Indicatif',
    labelTelefono: 'Téléphone ou WhatsApp',
    labelPais: "Pays d'origine (facultatif)",
    labelFecha: "Date de naissance (pour l'assurance santé)",
    masDetalles: 'Ajouter des détails (facultatif)',
    labelUrgencia: 'Pour quand ?',
    labelMensaje: 'Autre chose à nous dire ?',
    cambiar: 'modifier',
    continuar: 'Continuer',
    atras: 'Retour',
    paso: (n, total) => `Étape ${n} sur ${total}`,
    privacidad: ['En envoyant, vous acceptez notre ', 'politique de confidentialité'],
    errorWhatsapp: "Si l'envoi échoue, écrivez-nous sur WhatsApp",
    limpiar: 'Effacer la recherche',
  },
  de: {
    familias: { seguros: 'Versicherungen', tramites: 'Behördengänge und Papiere', hogar: 'Wohnen und Zuhause', movilidad: 'Ankunft, Handy und Auto', bienestar: 'Gesundheit, Pflege und Haustiere', ocio: 'Sport und Freizeit', otros: 'Sonstiges' },
    step1Title: 'Was brauchen Sie?',
    step1Sub: 'Tippen Sie, was Sie suchen, oder öffnen Sie eine Gruppe. Mehrfachauswahl möglich.',
    buscarServicio: 'Z. B. Anwalt, Wohnung, Versicherung, Fitnessstudio…',
    elegidos: (n) => `${n} gewählt`,
    sinResultados: 'Nichts gefunden. Wählen Sie das Ähnlichste und erzählen Sie uns mehr im letzten Schritt.',
    step2Title: 'In welcher Stadt?',
    step2Sub: 'Tippen Sie Ihre Stadt oder öffnen Sie Ihre Provinz.',
    buscarCiudad: 'Z. B. Elche, Málaga, Madrid…',
    ciudadesN: (n) => (n === 1 ? '1 Stadt' : `${n} Städte`),
    step3Title: 'Wie erreichen wir Sie?',
    step3Sub: 'Nur das Nötigste, damit die richtige Person Sie anruft.',
    labelNombre: 'Name',
    labelEmail: 'E-Mail',
    labelPrefijo: 'Vorwahl',
    labelTelefono: 'Telefon oder WhatsApp',
    labelPais: 'Herkunftsland (optional)',
    labelFecha: 'Geburtsdatum (für die Krankenversicherung)',
    masDetalles: 'Details hinzufügen (optional)',
    labelUrgencia: 'Wann brauchen Sie es?',
    labelMensaje: 'Sonst noch etwas, das wir wissen sollten?',
    cambiar: 'ändern',
    continuar: 'Weiter',
    atras: 'Zurück',
    paso: (n, total) => `Schritt ${n} von ${total}`,
    privacidad: ['Mit dem Absenden akzeptieren Sie unsere ', 'Datenschutzerklärung'],
    errorWhatsapp: 'Falls es nicht klappt, schreiben Sie uns per WhatsApp',
    limpiar: 'Suche löschen',
  },
  pt: {
    familias: { seguros: 'Seguros', tramites: 'Trâmites e papéis', hogar: 'Habitação e casa', movilidad: 'Chegada, telemóvel e carro', bienestar: 'Saúde, cuidados e animais', ocio: 'Desporto e lazer', otros: 'Outros' },
    step1Title: 'De que precisa?',
    step1Sub: 'Escreva o que procura ou abra uma família. Pode escolher vários.',
    buscarServicio: 'Ex.: advogado, casa, seguro, ginásio…',
    elegidos: (n) => (n === 1 ? '1 escolhido' : `${n} escolhidos`),
    sinResultados: 'Sem resultados. Escolha o mais parecido e conte-nos no último passo.',
    step2Title: 'Em que cidade?',
    step2Sub: 'Escreva a sua cidade ou abra a sua província.',
    buscarCiudad: 'Ex.: Elche, Málaga, Madrid…',
    ciudadesN: (n) => (n === 1 ? '1 cidade' : `${n} cidades`),
    step3Title: 'Como o contactamos?',
    step3Sub: 'Só o necessário para que a pessoa certa lhe ligue.',
    labelNombre: 'Nome',
    labelEmail: 'Email',
    labelPrefijo: 'Indicativo',
    labelTelefono: 'Telefone ou WhatsApp',
    labelPais: 'País de origem (opcional)',
    labelFecha: 'Data de nascimento (para o seguro de saúde)',
    masDetalles: 'Adicionar detalhes (opcional)',
    labelUrgencia: 'Quando precisa?',
    labelMensaje: 'Mais alguma coisa que devamos saber?',
    cambiar: 'alterar',
    continuar: 'Continuar',
    atras: 'Voltar',
    paso: (n, total) => `Passo ${n} de ${total}`,
    privacidad: ['Ao enviar aceita a nossa ', 'política de privacidade'],
    errorWhatsapp: 'Se não enviar, escreva-nos por WhatsApp',
    limpiar: 'Limpar pesquisa',
  },
};

/** Normaliza para buscar sin tildes ni mayúsculas («Málaga» = «malaga»). */
export function normalizar(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}
