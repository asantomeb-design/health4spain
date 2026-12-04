// 03/12/2026 (Taller): beneficios (chips) y cobertura del kit de 22 categorías,
// compartidos entre las 5 páginas de Servicios (una sola verdad por dato —
// la versión ES los tiene inline porque se escribió primero, estas 4 los
// importan de aquí para no duplicar 4 veces el mismo mantenimiento).
// Cobertura (transversal/local) es la misma decisión de negocio en los 5
// idiomas: no depende del idioma de quien lee, depende de si hay colaborador
// físico en la ciudad.
import type { Locale } from './routes';

export type Cobertura = 'transversal' | 'local';

export const COBERTURA_POR_SERVICIO: Record<string, Cobertura> = {
  seguros: 'transversal',
  seguro_hogar: 'transversal',
  seguro_vida: 'transversal',
  seguro_decesos: 'transversal',
  seguro_mascota: 'transversal',
  seguro_dental: 'transversal',
  seguro_accidentes: 'transversal',
  abogados: 'transversal',
  gestorias: 'transversal',
  cuenta_bancaria: 'transversal',
  telefonia_sim: 'transversal',
  inmobiliarias: 'local',
  alquiler_coches: 'local',
  traslados_aeropuerto: 'local',
  guarda_llaves: 'local',
  mantenimiento_hogar: 'local',
  guardacoches: 'local',
  clinica_dental: 'local',
  fisioterapia: 'local',
  optica: 'local',
  peluqueria_estetica: 'local',
  veterinario: 'local',
  gimnasios: 'local',
  clubs_deportivos: 'local',
  campos_golf: 'local',
  senderismo: 'local',
  yoga: 'local',
  alpinismo: 'local',
};

// 04/12/2026 (Taller): 6 seguros nuevos de KUBEO como filas reales del catálogo
// (servicios_catalogo en Supabase — pendiente de insertar, ver CHANGELOG). Van
// justo después de 'seguros' (salud/ASISA) para mantener los seguros juntos al
// principio. Nunca se manda ninguno de estos 6 como valor de h4s_categoria_necesidad
// (ese picklist no se toca — decisión de Adol 04/12): el aviso de "hablar con un
// asesor de KUBEO" va por tag (servicio-seguro-<tipo>), igual que 'seguros' ya
// usa el tag servicio-seguros.
export const SERVICIOS_ORDER_UI = [
  'seguros', 'seguro_hogar', 'seguro_vida', 'seguro_decesos', 'seguro_mascota', 'seguro_dental', 'seguro_accidentes',
  'abogados', 'gestorias', 'cuenta_bancaria',
  'inmobiliarias', 'telefonia_sim', 'alquiler_coches', 'traslados_aeropuerto',
  'guarda_llaves', 'mantenimiento_hogar', 'guardacoches',
  'clinica_dental', 'fisioterapia', 'optica', 'peluqueria_estetica', 'veterinario',
  'gimnasios', 'clubs_deportivos', 'campos_golf', 'senderismo', 'yoga', 'alpinismo',
];

/** Los 6 seguros KUBEO nuevos: para saber si un slug es "seguro directo" sin
 * tocar la tabla de cobertura (todos transversales, igual que 'seguros'). */
export const SEGUROS_KUBEO = [
  'seguro_hogar', 'seguro_vida', 'seguro_decesos', 'seguro_mascota', 'seguro_dental', 'seguro_accidentes',
] as const;

/** 04/12/2026 (Adol): "que también enlace desde los otros sitios" — qué
 * servicio del catálogo de siempre lleva a cuál de los 6 seguros nuevos. Un
 * servicio puede apuntar a varios (mantenimiento_hogar y guarda_llaves → hogar
 * Y accidentes del hogar no se inventa, solo hogar). Se usa para la coletilla
 * "puede estar incluido en tu seguro de X" en la ficha del servicio. */
export const SEGURO_RELACIONADO: Record<string, (typeof SEGUROS_KUBEO)[number]> = {
  guarda_llaves: 'seguro_hogar',
  mantenimiento_hogar: 'seguro_hogar',
  guardacoches: 'seguro_hogar',
  veterinario: 'seguro_mascota',
  clinica_dental: 'seguro_dental',
};

export function ordenarPorFamilia<T extends { slug: string }>(servicios: T[]): T[] {
  return [...servicios].sort((a, b) => {
    const ia = SERVICIOS_ORDER_UI.indexOf(a.slug);
    const ib = SERVICIOS_ORDER_UI.indexOf(b.slug);
    if (ia === -1 && ib === -1) return 0;
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
}

const BENEFICIOS: Record<Locale, Record<string, string[]>> = {
  es: {
    seguros: ['Pólizas obligatorias para visados', 'Cobertura completa sin copagos', 'Atención en tu idioma', 'Aprobación en 24-48 horas'],
    // 04/12/2026: los 4 beneficios de cada seguro KUBEO, en español — sirven de
    // fallback para los otros 4 idiomas (ver getBeneficios) hasta traducirlos.
    seguro_hogar: ['Cubre continente y contenido', 'Asistencia 24h en casa', 'Responsabilidad civil incluida', 'Alta en 24-48 horas'],
    seguro_vida: ['Capital para tu familia', 'Sin preguntas médicas invasivas', 'Beneficiario a tu elección', 'Alta en 24-48 horas'],
    seguro_decesos: ['Todos los trámites resueltos', 'Sin coste añadido para tu familia', 'Válido desde el primer día', 'Traslado nacional incluido'],
    seguro_mascota: ['Consultas y vacunación', 'Urgencias veterinarias', 'Responsabilidad civil del animal', 'Alta en 24-48 horas'],
    seguro_dental: ['Revisión y limpieza anual', 'Precios cerrados en tratamientos', 'Red de clínicas dentales', 'Sin carencias en lo básico'],
    seguro_accidentes: ['Cobertura 24h, dentro y fuera del trabajo', 'Indemnización por invalidez', 'Capital por fallecimiento', 'Alta en 24-48 horas'],
    abogados: ['Familia: divorcio, custodia, herencias', 'Civil: contratos, reclamaciones', 'Laboral: despido, conflictos', 'Extranjería: visados, NIE, nacionalidad'],
    gestorias: ['Empadronamiento', 'Trámites administrativos', 'Gestión de documentación', 'Experiencia con extranjeros'],
    cuenta_bancaria: ['Apertura para no residentes y residentes', 'Banca online en tu idioma', 'Tarjeta y transferencias internacionales', 'Sin domicilio fijo previo en España'],
    inmobiliarias: ['Agentes especializados en extranjeros', 'Alquiler y compra', 'Apoyo en trámites legales', 'Conocimiento del mercado local'],
    telefonia_sim: ['Línea española operativa en 24-48h', 'Planes sin permanencia', 'Portabilidad desde tu país', 'Datos para usar desde el aeropuerto'],
    alquiler_coches: ['Recogida en aeropuerto o ciudad', 'Alquiler por días, semanas o meses', 'Carnet de conducir extranjero aceptado', 'Seguro a todo riesgo incluido'],
    traslados_aeropuerto: ['Conductor esperando con tu nombre', 'Precio cerrado, sin taxímetro', 'Furgoneta para equipaje grande', 'Mismo día de reserva si hace falta'],
    guarda_llaves: ['Persona de confianza con copia de llave', 'Apertura si te quedas fuera', 'Revisión puntual en tu ausencia', 'Entrega a visitas o técnicos autorizados'],
    mantenimiento_hogar: ['Fontanería, electricidad y manitas', 'Presupuesto antes de intervenir', 'Urgencias con respuesta rápida', 'Mismo colaborador para el seguimiento'],
    guardacoches: ['Plaza fija cerca de tu vivienda', 'Contratos cortos y largos', 'Garaje cerrado o plaza exterior', 'Sin fianza desproporcionada'],
    clinica_dental: ['Primera revisión sin compromiso', 'Atención en tu idioma', 'Urgencias dentales', 'Ortodoncia y estética dental'],
    fisioterapia: ['Primera visita o seguimiento', 'Recuperación tras lesión', 'Sesiones a domicilio o en consulta', 'Atención en tu idioma'],
    optica: ['Revisión visual completa', 'Gafas y lentillas graduadas', 'Receta en regla para extranjeros', 'Atención en tu idioma'],
    peluqueria_estetica: ['Profesionales que atienden extranjeros', 'Cita el mismo día o próxima semana', 'Peluquería, estética y manicura', 'Precios claros antes de reservar'],
    veterinario: ['Consulta y vacunación', 'Urgencias veterinarias', 'Chip y documentación para extranjeros', 'Atención en tu idioma'],
    gimnasios: ['Altas sin permanencia larga', 'Entrenador personal si lo necesitas', 'Clases dirigidas en varios idiomas', 'Instalaciones cerca de tu zona'],
    clubs_deportivos: ['Tenis, pádel y otras disciplinas', 'Clases para adultos y niños', 'Alta como socio o por bonos', 'Comunidad de expatriados activa'],
    campos_golf: ['Green fees y abonos de temporada', 'Clases con profesional', 'Alquiler de material', 'Campos cerca de tu residencia'],
    senderismo: ['Rutas guiadas por la zona', 'Grupos para todos los niveles', 'Guía en tu idioma', 'Rutas de un día o en grupo'],
    yoga: ['Clases para todos los niveles', 'Grupos reducidos o individuales', 'Profesores en tu idioma', 'Centros cerca de tu zona'],
    alpinismo: ['Guías certificados', 'Salidas para principiantes y avanzados', 'Material incluido o de alquiler', 'Rutas según temporada'],
  },
  en: {
    seguros: ['Mandatory policies for visas', 'Full coverage, no copays', 'Support in your language', 'Approval in 24-48 hours'],
    abogados: ['Family: divorce, custody, inheritance', 'Civil: contracts, claims', 'Labour: dismissal, disputes', 'Immigration: visas, NIE, nationality'],
    gestorias: ['Municipal registration (empadronamiento)', 'Administrative paperwork', 'Document management', 'Experience with foreigners'],
    cuenta_bancaria: ['Opening for residents and non-residents', 'Online banking in your language', 'Card and international transfers', 'No prior fixed address in Spain required'],
    inmobiliarias: ['Agents specialised in foreigners', 'Rentals and purchases', 'Support with legal paperwork', 'Local market knowledge'],
    telefonia_sim: ['Spanish line active in 24-48h', 'No-commitment plans', 'Portability from your country', 'Data to use from the airport'],
    alquiler_coches: ['Pickup at airport or in the city', 'Rental by day, week or month', 'Foreign driving licence accepted', 'Full insurance included'],
    traslados_aeropuerto: ['Driver waiting with your name', 'Fixed price, no meter', 'Van available for large luggage', 'Same-day booking if needed'],
    guarda_llaves: ['A trusted person with a spare key', 'Lets you in if you are locked out', 'Periodic checks while you are away', 'Hand-over to visitors or authorised technicians'],
    mantenimiento_hogar: ['Plumbing, electrics and handyman work', 'Quote before any work starts', 'Fast response for emergencies', 'Same collaborator for follow-up'],
    guardacoches: ['Fixed space near your home', 'Short and long-term contracts', 'Enclosed garage or outdoor space', 'No disproportionate deposit'],
    clinica_dental: ['No-obligation first check-up', 'Support in your language', 'Dental emergencies', 'Orthodontics and cosmetic dentistry'],
    fisioterapia: ['First visit or follow-up', 'Recovery after an injury', 'Home or in-clinic sessions', 'Support in your language'],
    optica: ['Full eye exam', 'Prescription glasses and contact lenses', 'Valid prescription for foreigners', 'Support in your language'],
    peluqueria_estetica: ['Professionals used to foreign clients', 'Same-day or next-week appointments', 'Hairdressing, beauty and manicure', 'Clear prices before booking'],
    veterinario: ['Check-ups and vaccination', 'Veterinary emergencies', 'Microchip and paperwork for foreigners', 'Support in your language'],
    gimnasios: ['Sign-up with no long commitment', 'Personal trainer if you need one', 'Classes taught in several languages', 'Facilities near your area'],
    clubs_deportivos: ['Tennis, padel and other disciplines', 'Classes for adults and children', 'Membership or pay-as-you-go', 'Active expat community'],
    campos_golf: ['Green fees and season passes', 'Lessons with a pro', 'Equipment rental', 'Courses near where you live'],
    senderismo: ['Guided routes in the area', 'Groups for every level', 'Guide in your language', 'Day trips or group outings'],
    yoga: ['Classes for every level', 'Small groups or one-to-one', 'Teachers in your language', 'Studios near your area'],
    alpinismo: ['Certified guides', 'Outings for beginners and advanced climbers', 'Equipment included or for rent', 'Routes by season'],
  },
  fr: {
    seguros: ['Polices obligatoires pour les visas', 'Couverture complète sans quote-part', 'Accueil dans votre langue', 'Approbation en 24-48 heures'],
    abogados: ['Famille : divorce, garde, successions', 'Civil : contrats, réclamations', 'Travail : licenciement, conflits', 'Immigration : visas, NIE, nationalité'],
    gestorias: ['Empadronamiento (inscription municipale)', 'Démarches administratives', 'Gestion des documents', 'Expérience avec les étrangers'],
    cuenta_bancaria: ['Ouverture pour résidents et non-résidents', 'Banque en ligne dans votre langue', 'Carte et virements internationaux', 'Pas besoin d\'adresse fixe préalable en Espagne'],
    inmobiliarias: ['Agents spécialisés dans la clientèle étrangère', 'Location et achat', 'Accompagnement dans les démarches légales', 'Connaissance du marché local'],
    telefonia_sim: ['Ligne espagnole active en 24-48h', 'Forfaits sans engagement', 'Portabilité depuis votre pays', 'Données dès votre arrivée à l\'aéroport'],
    alquiler_coches: ['Prise en charge à l\'aéroport ou en ville', 'Location à la journée, à la semaine ou au mois', 'Permis de conduire étranger accepté', 'Assurance tous risques incluse'],
    traslados_aeropuerto: ['Chauffeur qui vous attend avec votre nom', 'Prix fixe, sans compteur', 'Véhicule pour bagages volumineux', 'Réservation possible le jour même'],
    guarda_llaves: ['Une personne de confiance avec un double des clés', 'Ouverture si vous êtes bloqué dehors', 'Visites ponctuelles en votre absence', 'Remise aux visiteurs ou techniciens autorisés'],
    mantenimiento_hogar: ['Plomberie, électricité et petits travaux', 'Devis avant toute intervention', 'Urgences traitées rapidement', 'Même intervenant pour le suivi'],
    guardacoches: ['Place fixe près de chez vous', 'Contrats courts ou longs', 'Garage fermé ou place extérieure', 'Caution raisonnable'],
    clinica_dental: ['Premier bilan sans engagement', 'Accueil dans votre langue', 'Urgences dentaires', 'Orthodontie et esthétique dentaire'],
    fisioterapia: ['Première visite ou suivi', 'Rééducation après une blessure', 'Séances à domicile ou en cabinet', 'Accueil dans votre langue'],
    optica: ['Examen de la vue complet', 'Lunettes et lentilles sur mesure', 'Ordonnance valable pour les étrangers', 'Accueil dans votre langue'],
    peluqueria_estetica: ['Professionnels habitués à la clientèle étrangère', 'Rendez-vous le jour même ou la semaine suivante', 'Coiffure, esthétique et manucure', 'Prix clairs avant de réserver'],
    veterinario: ['Consultation et vaccination', 'Urgences vétérinaires', 'Puce et papiers pour animaux d\'étrangers', 'Accueil dans votre langue'],
    gimnasios: ['Inscription sans engagement long', 'Coach personnel si besoin', 'Cours dans plusieurs langues', 'Salles près de chez vous'],
    clubs_deportivos: ['Tennis, padel et autres disciplines', 'Cours pour adultes et enfants', 'Adhésion ou formules à la carte', 'Communauté d\'expatriés active'],
    campos_golf: ['Green fees et abonnements saisonniers', 'Cours avec un professionnel', 'Location de matériel', 'Parcours près de chez vous'],
    senderismo: ['Randonnées guidées dans la région', 'Groupes pour tous les niveaux', 'Guide dans votre langue', 'Sorties à la journée ou en groupe'],
    yoga: ['Cours pour tous les niveaux', 'Petits groupes ou cours individuels', 'Professeurs dans votre langue', 'Studios près de chez vous'],
    alpinismo: ['Guides certifiés', 'Sorties pour débutants et confirmés', 'Matériel inclus ou en location', 'Itinéraires selon la saison'],
  },
  de: {
    seguros: ['Pflichtversicherung für Visa', 'Volle Deckung ohne Zuzahlung', 'Betreuung in Ihrer Sprache', 'Genehmigung in 24-48 Stunden'],
    abogados: ['Familie: Scheidung, Sorgerecht, Erbschaft', 'Zivilrecht: Verträge, Ansprüche', 'Arbeitsrecht: Kündigung, Konflikte', 'Ausländerrecht: Visa, NIE, Staatsangehörigkeit'],
    gestorias: ['Meldebescheinigung (Empadronamiento)', 'Verwaltungsangelegenheiten', 'Dokumentenverwaltung', 'Erfahrung mit Ausländern'],
    cuenta_bancaria: ['Eröffnung für Residenten und Nicht-Residenten', 'Online-Banking in Ihrer Sprache', 'Karte und internationale Überweisungen', 'Keine vorherige feste Adresse in Spanien nötig'],
    inmobiliarias: ['Auf Ausländer spezialisierte Makler', 'Miete und Kauf', 'Unterstützung bei rechtlichen Formalitäten', 'Kenntnis des lokalen Marktes'],
    telefonia_sim: ['Spanische Leitung innerhalb von 24-48h aktiv', 'Tarife ohne Vertragsbindung', 'Rufnummernmitnahme aus Ihrem Land', 'Daten schon ab dem Flughafen nutzbar'],
    alquiler_coches: ['Abholung am Flughafen oder in der Stadt', 'Miete pro Tag, Woche oder Monat', 'Ausländischer Führerschein akzeptiert', 'Vollkaskoversicherung inklusive'],
    traslados_aeropuerto: ['Fahrer wartet mit Ihrem Namen', 'Festpreis, kein Taxameter', 'Transporter für großes Gepäck', 'Buchung auch am selben Tag möglich'],
    guarda_llaves: ['Vertrauensperson mit Zweitschlüssel', 'Öffnung, falls Sie ausgesperrt sind', 'Regelmäßige Kontrolle in Ihrer Abwesenheit', 'Übergabe an Besucher oder autorisierte Techniker'],
    mantenimiento_hogar: ['Sanitär, Elektrik und Handwerksarbeiten', 'Kostenvoranschlag vor jedem Eingriff', 'Schnelle Reaktion bei Notfällen', 'Derselbe Ansprechpartner für die Nachverfolgung'],
    guardacoches: ['Fester Platz in der Nähe Ihrer Wohnung', 'Kurz- und langfristige Verträge', 'Geschlossene Garage oder Außenplatz', 'Angemessene Kaution'],
    clinica_dental: ['Erste Untersuchung unverbindlich', 'Betreuung in Ihrer Sprache', 'Zahnnotfälle', 'Kieferorthopädie und ästhetische Zahnmedizin'],
    fisioterapia: ['Erstbesuch oder Nachsorge', 'Genesung nach einer Verletzung', 'Termine zu Hause oder in der Praxis', 'Betreuung in Ihrer Sprache'],
    optica: ['Vollständiger Sehtest', 'Brillen und Kontaktlinsen nach Maß', 'Für Ausländer gültiges Rezept', 'Betreuung in Ihrer Sprache'],
    peluqueria_estetica: ['Fachkräfte mit Erfahrung mit ausländischen Kunden', 'Termin noch am selben Tag oder in der folgenden Woche', 'Friseur, Kosmetik und Maniküre', 'Klare Preise vor der Buchung'],
    veterinario: ['Untersuchung und Impfung', 'Tierärztliche Notfälle', 'Chip und Unterlagen für Haustiere von Ausländern', 'Betreuung in Ihrer Sprache'],
    gimnasios: ['Anmeldung ohne lange Vertragsbindung', 'Personal Trainer bei Bedarf', 'Kurse in mehreren Sprachen', 'Einrichtungen in Ihrer Nähe'],
    clubs_deportivos: ['Tennis, Padel und andere Disziplinen', 'Kurse für Erwachsene und Kinder', 'Mitgliedschaft oder Einzelkarten', 'Aktive Expat-Gemeinschaft'],
    campos_golf: ['Green Fees und Saisonkarten', 'Unterricht mit einem Profi', 'Ausrüstungsverleih', 'Plätze in der Nähe Ihres Wohnorts'],
    senderismo: ['Geführte Wanderungen in der Umgebung', 'Gruppen für jedes Niveau', 'Guide in Ihrer Sprache', 'Tagesausflüge oder Gruppenwanderungen'],
    yoga: ['Kurse für jedes Niveau', 'Kleine Gruppen oder Einzelunterricht', 'Lehrer in Ihrer Sprache', 'Studios in Ihrer Nähe'],
    alpinismo: ['Zertifizierte Guides', 'Touren für Anfänger und Fortgeschrittene', 'Ausrüstung inklusive oder zum Leihen', 'Routen je nach Saison'],
  },
  pt: {
    seguros: ['Apólices obrigatórias para vistos', 'Cobertura completa sem copagamentos', 'Atendimento no seu idioma', 'Aprovação em 24-48 horas'],
    abogados: ['Família: divórcio, custódia, heranças', 'Civil: contratos, reclamações', 'Laboral: despedimento, conflitos', 'Estrangeiros: vistos, NIE, nacionalidade'],
    gestorias: ['Empadronamento (registo municipal)', 'Trâmites administrativos', 'Gestão de documentação', 'Experiência com estrangeiros'],
    cuenta_bancaria: ['Abertura para residentes e não residentes', 'Banca online no seu idioma', 'Cartão e transferências internacionais', 'Sem morada fixa prévia em Espanha'],
    inmobiliarias: ['Agentes especializados em estrangeiros', 'Arrendamento e compra', 'Apoio em trâmites legais', 'Conhecimento do mercado local'],
    telefonia_sim: ['Linha espanhola operacional em 24-48h', 'Planos sem fidelização', 'Portabilidade a partir do seu país', 'Dados para usar desde o aeroporto'],
    alquiler_coches: ['Recolha no aeroporto ou na cidade', 'Aluguer por dias, semanas ou meses', 'Carta de condução estrangeira aceite', 'Seguro contra todos os riscos incluído'],
    traslados_aeropuerto: ['Condutor à sua espera com o seu nome', 'Preço fechado, sem taxímetro', 'Carrinha para bagagem grande', 'Reserva possível no próprio dia'],
    guarda_llaves: ['Pessoa de confiança com cópia da chave', 'Abertura caso fique fora de casa', 'Verificação pontual na sua ausência', 'Entrega a visitas ou técnicos autorizados'],
    mantenimiento_hogar: ['Canalização, eletricidade e pequenos reparos', 'Orçamento antes de qualquer intervenção', 'Urgências com resposta rápida', 'Mesmo colaborador para o acompanhamento'],
    guardacoches: ['Lugar fixo perto da sua casa', 'Contratos curtos e longos', 'Garagem fechada ou lugar exterior', 'Caução proporcional'],
    clinica_dental: ['Primeira consulta sem compromisso', 'Atendimento no seu idioma', 'Urgências dentárias', 'Ortodontia e estética dentária'],
    fisioterapia: ['Primeira consulta ou acompanhamento', 'Recuperação após lesão', 'Sessões ao domicílio ou em consultório', 'Atendimento no seu idioma'],
    optica: ['Exame de vista completo', 'Óculos e lentes de contacto graduadas', 'Receita válida para estrangeiros', 'Atendimento no seu idioma'],
    peluqueria_estetica: ['Profissionais habituados a clientes estrangeiros', 'Marcação no mesmo dia ou na semana seguinte', 'Cabeleireiro, estética e manicure', 'Preços claros antes de marcar'],
    veterinario: ['Consulta e vacinação', 'Urgências veterinárias', 'Chip e documentação para animais de estrangeiros', 'Atendimento no seu idioma'],
    gimnasios: ['Inscrição sem fidelização longa', 'Personal trainer se precisar', 'Aulas em vários idiomas', 'Instalações perto de si'],
    clubs_deportivos: ['Ténis, padel e outras modalidades', 'Aulas para adultos e crianças', 'Sócio ou pacote de aulas avulsas', 'Comunidade de expatriados ativa'],
    campos_golf: ['Green fees e passes de época', 'Aulas com profissional', 'Aluguer de material', 'Campos perto da sua residência'],
    senderismo: ['Rotas guiadas pela zona', 'Grupos para todos os níveis', 'Guia no seu idioma', 'Rotas de um dia ou em grupo'],
    yoga: ['Aulas para todos os níveis', 'Grupos reduzidos ou individuais', 'Professores no seu idioma', 'Centros perto de si'],
    alpinismo: ['Guias certificados', 'Saídas para principiantes e avançados', 'Material incluído ou para alugar', 'Rotas consoante a época'],
  },
};

export function getBeneficios(locale: Locale, slug: string): string[] {
  return BENEFICIOS[locale]?.[slug] || BENEFICIOS.es[slug] || [];
}

// 03/12/2026: aviso cuando el servicio es local y no se promete cobertura
// inventada. Mismo texto que ya usa la versión ES, traducido — nunca se dice
// que hay colaborador donde no lo hay todavía.
const AVISO_LOCAL: Record<Locale, (ciudad: string) => string> = {
  es: (ciudad) => ciudad
    ? `en ${ciudad} lo resolvemos con nuestra red de colaboradores — si no tenemos uno cerca, te lo decimos, sin vueltas.`
    : 'lo resolvemos con nuestra red de colaboradores en tu zona — si no tenemos uno cerca, te lo decimos, sin vueltas.',
  en: (ciudad) => ciudad
    ? `in ${ciudad} we solve it through our network of local partners — if we don't have one nearby, we'll tell you straight away.`
    : 'we solve it through our network of local partners in your area — if we don\'t have one nearby, we\'ll tell you straight away.',
  fr: (ciudad) => ciudad
    ? `à ${ciudad}, nous le résolvons via notre réseau de partenaires locaux — si nous n'en avons pas près de chez vous, on vous le dit directement.`
    : 'nous le résolvons via notre réseau de partenaires locaux dans votre zone — si nous n\'en avons pas près de chez vous, on vous le dit directement.',
  de: (ciudad) => ciudad
    ? `in ${ciudad} lösen wir das über unser Netzwerk lokaler Partner — haben wir dort keinen, sagen wir es Ihnen direkt.`
    : 'wir lösen das über unser Netzwerk lokaler Partner in Ihrer Umgebung — haben wir dort keinen, sagen wir es Ihnen direkt.',
  pt: (ciudad) => ciudad
    ? `em ${ciudad} resolvemos através da nossa rede de colaboradores locais — se não tivermos um perto, dizemos-lhe sem rodeios.`
    : 'resolvemos através da nossa rede de colaboradores locais na sua zona — se não tivermos um perto, dizemos-lhe sem rodeios.',
};

export function avisoLocal(locale: Locale, ciudad: string): string {
  return AVISO_LOCAL[locale](ciudad);
}
