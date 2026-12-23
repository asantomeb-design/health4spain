import type { Locale } from './routes';

// Sitios donde se puede opinar de Health4Spain. Con '' no se enseñan: se rellenan cuando el perfil esté
// abierto y comprobado. No se ofrece nada a cambio (lo prohíben Meta y Trustpilot).
export const OPINAR = {
  trustpilot: '',
  facebook: '',
};

export const REDES = [
  { nombre: 'Facebook', url: 'https://www.facebook.com/health4spain' },
  { nombre: 'Instagram', url: 'https://www.instagram.com/health4spain.es' },
  { nombre: 'LinkedIn', url: 'https://www.linkedin.com/company/health4spain' },
];

interface TextosUtil {
  pregunta: string; si: string; no: string;
  masSi: string; masNo: string; aviso: string; enviar: string; gracias: string; fallo: string; seguir: string;
}

export const TEXTOS_UTIL: Record<Locale, TextosUtil> = {
  es: {
    pregunta: '¿Te ha sido útil?', si: 'Sí', no: 'No mucho',
    masSi: '¿Qué más añadirías?', masNo: '¿Qué te ha faltado?',
    aviso: 'Es anónimo. No pongas nombres ni datos personales. Podemos usar tu idea para mejorar nuestras guías.',
    enviar: 'Enviar', gracias: 'Gracias. Lo leemos y lo tenemos en cuenta.', fallo: 'No se ha podido enviar. Prueba otra vez.',
    seguir: 'Si conoces a alguien que esté a punto de llegar, mándaselo.',
  },
  en: {
    pregunta: 'Was this useful?', si: 'Yes', no: 'Not really',
    masSi: 'What else would you add?', masNo: 'What was missing?',
    aviso: 'It’s anonymous. Please leave out names and personal details. We may use your idea to improve our guides.',
    enviar: 'Send', gracias: 'Thank you. We read every reply.', fallo: 'That didn’t go through. Please try again.',
    seguir: 'If you know someone who is about to arrive, send it to them.',
  },
  fr: {
    pregunta: 'Cela vous a-t-il été utile ?', si: 'Oui', no: 'Pas vraiment',
    masSi: 'Qu’ajouteriez-vous ?', masNo: 'Que manquait-il ?',
    aviso: 'C’est anonyme. N’indiquez ni noms ni données personnelles. Nous pouvons utiliser votre idée pour améliorer nos guides.',
    enviar: 'Envoyer', gracias: 'Merci. Nous lisons chaque réponse.', fallo: 'L’envoi a échoué. Réessayez.',
    seguir: 'Si vous connaissez quelqu’un qui va bientôt arriver, envoyez-lui cette page.',
  },
  de: {
    pregunta: 'War das hilfreich?', si: 'Ja', no: 'Nicht wirklich',
    masSi: 'Was würden Sie ergänzen?', masNo: 'Was hat gefehlt?',
    aviso: 'Anonym. Bitte keine Namen oder persönlichen Daten angeben. Wir können Ihre Idee nutzen, um unsere Ratgeber zu verbessern.',
    enviar: 'Senden', gracias: 'Danke. Wir lesen jede Antwort.', fallo: 'Das hat nicht geklappt. Bitte noch einmal versuchen.',
    seguir: 'Kennen Sie jemanden, der bald ankommt? Schicken Sie es weiter.',
  },
  pt: {
    pregunta: 'Foi útil?', si: 'Sim', no: 'Nem por isso',
    masSi: 'O que acrescentarias?', masNo: 'O que faltou?',
    aviso: 'É anónimo. Não escrevas nomes nem dados pessoais. Podemos usar a tua ideia para melhorar os nossos guias.',
    enviar: 'Enviar', gracias: 'Obrigado. Lemos todas as respostas.', fallo: 'Não foi possível enviar. Tenta outra vez.',
    seguir: 'Se conheces alguém que está prestes a chegar, envia-lhe.',
  },
};

interface TextosPagina {
  metaTitle: string; metaDesc: string; pie: string;
  h1: string; lead: string;
  consejoH: string; consejoP: string; consejoLabel: string;
  opinarH: string; opinarP: string; opinarPronto: string; opinarEn: (s: string) => string;
  reglasH: string; reglas: string[];
  arreglarH: string; arreglarP: string; arreglarCta: string;
  redesH: string; redesP: string;
}

export const TEXTOS_OPINIONES: Record<Locale, TextosPagina> = {
  es: {
    metaTitle: 'Opiniones de Health4Spain: cuéntanos cómo te fue',
    metaDesc: 'Cuenta tu experiencia con Health4Spain y qué te habría gustado saber antes de llegar a España. Así tratamos las opiniones, las buenas y las malas.',
    pie: 'Opiniones',
    h1: 'Lo que sabes tú, le falta a quien llega mañana',
    lead: 'Ya has pasado por el papeleo, la casa y las primeras semanas. Cuéntalo y se lo pones más fácil al siguiente.',
    consejoH: '¿Qué te habría gustado saber antes de llegar?',
    consejoP: 'Una frase basta. Con las respuestas mejoramos nuestras guías.',
    consejoLabel: 'Tu consejo',
    opinarH: '¿Te hemos atendido? Danos tu opinión',
    opinarP: 'Lo bueno y lo que podríamos mejorar. Las dos cosas ayudan.',
    opinarPronto: 'Todavía no hay opiniones publicadas. Estamos abriendo los perfiles donde podrás dejar la tuya.',
    opinarEn: (s) => `Opinar en ${s}`,
    reglasH: 'Cómo tratamos las opiniones',
    reglas: [
      'Pedimos opinión a todas las personas que atendemos, no solo a las contentas.',
      'No compramos opiniones ni las escribimos nosotros. Si alguna vez agradecemos con un detalle que cuentes tu experiencia en esta web, lo indicamos y no depende de lo que digas.',
      'No ocultamos las malas. Las contestamos.',
      'En plataformas externas, cada una comprueba las opiniones con sus propias normas.',
    ],
    arreglarH: '¿Algo no salió bien?',
    arreglarP: 'Escríbenos y lo miramos contigo. Puedes opinar igualmente.',
    arreglarCta: 'Escribir a Health4Spain',
    redesH: 'Síguenos',
    redesP: 'Plazos, trámites y vida en España, contados sin rodeos.',
  },
  en: {
    metaTitle: 'Health4Spain reviews: tell us how it went',
    metaDesc: 'Share your experience with Health4Spain and what you wish you had known before moving to Spain. This is how we handle reviews, good and bad.',
    pie: 'Reviews',
    h1: 'What you know now, someone needs tomorrow',
    lead: 'You’ve been through the paperwork, the house hunt and the first few weeks. Share it and make it easier for the next person.',
    consejoH: 'What do you wish you had known before you arrived?',
    consejoP: 'One sentence is enough. We use the answers to improve our guides.',
    consejoLabel: 'Your tip',
    opinarH: 'Have we helped you? Leave a review',
    opinarP: 'What went well and what we could do better. Both help.',
    opinarPronto: 'There are no published reviews yet. We’re opening the profiles where you’ll be able to leave yours.',
    opinarEn: (s) => `Review us on ${s}`,
    reglasH: 'How we handle reviews',
    reglas: [
      'We ask everyone we help for a review, not only the happy ones.',
      'We don’t buy reviews and we don’t write them ourselves. If we ever thank you with a small gift for sharing your experience on this website, we say so, and it doesn’t depend on what you write.',
      'We don’t hide the bad ones. We answer them.',
      'External platforms check reviews under their own rules.',
    ],
    arreglarH: 'Did something go wrong?',
    arreglarP: 'Write to us and we’ll look into it with you. You can still leave a review.',
    arreglarCta: 'Write to Health4Spain',
    redesH: 'Follow us',
    redesP: 'Deadlines, paperwork and life in Spain, in plain words.',
  },
  fr: {
    metaTitle: 'Avis sur Health4Spain : racontez-nous',
    metaDesc: 'Partagez votre expérience avec Health4Spain et ce que vous auriez aimé savoir avant d’arriver en Espagne. Voici comment nous traitons les avis.',
    pie: 'Avis',
    h1: 'Ce que vous savez manque à celui qui arrive demain',
    lead: 'Vous avez connu les démarches, la recherche de logement et les premières semaines. Racontez-le pour faciliter la vie du suivant.',
    consejoH: 'Qu’auriez-vous aimé savoir avant d’arriver ?',
    consejoP: 'Une phrase suffit. Vos réponses nous aident à améliorer nos guides.',
    consejoLabel: 'Votre conseil',
    opinarH: 'Nous vous avons aidé ? Donnez votre avis',
    opinarP: 'Ce qui s’est bien passé et ce que nous pourrions améliorer. Les deux sont utiles.',
    opinarPronto: 'Aucun avis n’est encore publié. Nous ouvrons les profils où vous pourrez laisser le vôtre.',
    opinarEn: (s) => `Donner mon avis sur ${s}`,
    reglasH: 'Comment nous traitons les avis',
    reglas: [
      'Nous demandons l’avis de toutes les personnes que nous aidons, pas seulement des satisfaites.',
      'Nous n’achetons pas d’avis et nous ne les écrivons pas. Si nous vous remercions un jour par une attention pour avoir raconté votre expérience sur ce site, nous l’indiquons, et cela ne dépend pas de ce que vous dites.',
      'Nous ne cachons pas les mauvais. Nous y répondons.',
      'Les plateformes externes vérifient les avis selon leurs propres règles.',
    ],
    arreglarH: 'Quelque chose s’est mal passé ?',
    arreglarP: 'Écrivez-nous et nous regarderons cela avec vous. Vous pouvez quand même donner votre avis.',
    arreglarCta: 'Écrire à Health4Spain',
    redesH: 'Suivez-nous',
    redesP: 'Délais, démarches et vie en Espagne, en mots simples.',
  },
  de: {
    metaTitle: 'Bewertungen zu Health4Spain: Ihre Erfahrung',
    metaDesc: 'Teilen Sie Ihre Erfahrung mit Health4Spain und was Sie vor der Ankunft in Spanien gern gewusst hätten. So gehen wir mit Bewertungen um.',
    pie: 'Bewertungen',
    h1: 'Was Sie wissen, fehlt dem, der morgen ankommt',
    lead: 'Papierkram, Wohnungssuche und die ersten Wochen haben Sie hinter sich. Erzählen Sie davon und machen Sie es dem Nächsten leichter.',
    consejoH: 'Was hätten Sie vor der Ankunft gern gewusst?',
    consejoP: 'Ein Satz genügt. Mit den Antworten verbessern wir unsere Ratgeber.',
    consejoLabel: 'Ihr Tipp',
    opinarH: 'Haben wir Ihnen geholfen? Bewerten Sie uns',
    opinarP: 'Was gut war und was wir besser machen können. Beides hilft.',
    opinarPronto: 'Es gibt noch keine veröffentlichten Bewertungen. Wir eröffnen gerade die Profile, auf denen Sie Ihre abgeben können.',
    opinarEn: (s) => `Auf ${s} bewerten`,
    reglasH: 'So gehen wir mit Bewertungen um',
    reglas: [
      'Wir bitten alle, denen wir helfen, um ihre Meinung, nicht nur die Zufriedenen.',
      'Wir kaufen keine Bewertungen und schreiben sie nicht selbst. Falls wir uns für einen Erfahrungsbericht auf dieser Website mit einer Kleinigkeit bedanken, weisen wir darauf hin. Das hängt nicht vom Inhalt ab.',
      'Wir verstecken schlechte Bewertungen nicht. Wir beantworten sie.',
      'Externe Plattformen prüfen Bewertungen nach ihren eigenen Regeln.',
    ],
    arreglarH: 'Ist etwas schiefgelaufen?',
    arreglarP: 'Schreiben Sie uns, wir sehen es uns gemeinsam an. Bewerten können Sie trotzdem.',
    arreglarCta: 'Health4Spain schreiben',
    redesH: 'Folgen Sie uns',
    redesP: 'Fristen, Behördengänge und Leben in Spanien, klar erklärt.',
  },
  pt: {
    metaTitle: 'Opiniões sobre a Health4Spain: conta-nos',
    metaDesc: 'Conta a tua experiência com a Health4Spain e o que gostavas de ter sabido antes de chegar a Espanha. É assim que tratamos as opiniões.',
    pie: 'Opiniões',
    h1: 'O que tu sabes faz falta a quem chega amanhã',
    lead: 'Já passaste pela papelada, pela casa e pelas primeiras semanas. Conta como foi e facilita a vida a quem vem a seguir.',
    consejoH: 'O que gostavas de ter sabido antes de chegar?',
    consejoP: 'Uma frase chega. Com as respostas melhoramos os nossos guias.',
    consejoLabel: 'O teu conselho',
    opinarH: 'Já te ajudámos? Dá-nos a tua opinião',
    opinarP: 'O que correu bem e o que podíamos melhorar. As duas coisas ajudam.',
    opinarPronto: 'Ainda não há opiniões publicadas. Estamos a abrir os perfis onde poderás deixar a tua.',
    opinarEn: (s) => `Opinar no ${s}`,
    reglasH: 'Como tratamos as opiniões',
    reglas: [
      'Pedimos opinião a todas as pessoas que atendemos, não só às satisfeitas.',
      'Não compramos opiniões nem as escrevemos nós. Se alguma vez agradecermos com uma lembrança o relato da tua experiência neste site, indicamo-lo, e isso não depende do que disseres.',
      'Não escondemos as más. Respondemos.',
      'Nas plataformas externas, cada uma verifica as opiniões com as suas próprias regras.',
    ],
    arreglarH: 'Alguma coisa não correu bem?',
    arreglarP: 'Escreve-nos e vemos isso contigo. Podes opinar na mesma.',
    arreglarCta: 'Escrever à Health4Spain',
    redesH: 'Segue-nos',
    redesP: 'Prazos, papelada e vida em Espanha, sem rodeios.',
  },
};
