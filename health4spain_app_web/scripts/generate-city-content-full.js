#!/usr/bin/env node
/**
 * Genera contenido COMPLETO para ciudades basado en GUIA_COTENIDO_LANDING_DESTINOS
 * Incluye TODOS los episodios y anexos de la guía
 * 
 * Uso:
 *   node scripts/generate-city-content-full.js murcia alicante
 *   node scripts/generate-city-content-full.js --all
 *   node scripts/generate-city-content-full.js --dry-run murcia
 */

const { createClient } = require('@supabase/supabase-js');
const OpenAI = require('openai');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const MODEL = 'gpt-4o';
const DRY_RUN = process.argv.includes('--dry-run');
const ALL_CITIES = process.argv.includes('--all');
const TARGET_CITIES = process.argv.filter(arg => 
  !arg.includes('node') && !arg.includes('.js') && !arg.startsWith('--')
);

let totalTokens = 0;
let totalGenerated = 0;
let totalErrors = 0;

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// Leer la guía completa
const guiaPath = path.join(__dirname, '..', 'GUIA_COTENIDO_LANDING_DESTINOS');
let GUIA_CONTENT = '';
try {
  GUIA_CONTENT = fs.readFileSync(guiaPath, 'utf-8');
} catch {
  console.error(`❌ No se encontró GUIA_COTENIDO_LANDING_DESTINOS`);
  process.exit(1);
}

// Organismo público de apoyo a emprendedores de la comunidad de la ciudad (solo los comprobados).
function recursoRegional(ciudad) {
  const recursos = {
    Murcia: 'Recursos: INFO, Instituto de Fomento de la Región de Murcia',
    Alicante: 'Recursos: IVACE+i (Generalitat Valenciana)'
  };
  const texto = recursos[ciudad.provincia];
  return texto ? `      "${texto}",\n` : '';
}

// Servicio público de empleo de cada comunidad (el SEPE no tiene oficina en todas las ciudades).
function servicioEmpleo(ciudad) {
  const servicios = {
    Murcia: 'SEF (servicio público de empleo de la Región de Murcia)',
    Alicante: 'LABORA (servicio público de empleo de la Comunitat Valenciana)'
  };
  return servicios[ciudad.provincia] || 'Servicio público de empleo de tu comunidad autónoma';
}

// Rutas del contenido donde queda texto de plantilla sin rellenar (corchetes, XX, "verificar").
function textosSinRellenar(valor, ruta = '') {
  if (typeof valor === 'string') {
    return /[\[\]]|X[.,]?XX|\bXX\b|\(verificar|\bsi aplica\]|si tiene delegación/.test(valor) ? [`${ruta}: ${valor}`] : [];
  }
  if (valor && typeof valor === 'object') {
    return Object.entries(valor).flatMap(([k, v]) => textosSinRellenar(v, `${ruta}/${k}`));
  }
  return [];
}

async function generateCityContent(ciudad) {
  console.log(`\n📝 Generando contenido COMPLETO para ${ciudad.nombre} (${ciudad.slug})...`);
  
  const prompt = `Eres un experto en contenido para migrantes que quieren vivir en España. Vas a crear contenido COMPLETO Y EXHAUSTIVO para una guía sobre "Vivir en ${ciudad.nombre}" siguiendo EXACTAMENTE la estructura de la guía que te proporciono.

CONTEXTO DE LA CIUDAD:
- Nombre: ${ciudad.nombre}
- Población: ${ciudad.poblacion} habitantes
- % Extranjeros: ${ciudad.porcentaje_extranjeros}%
- Provincia: ${ciudad.provincia}
${ciudad.datos_extra ? `- Datos adicionales: ${JSON.stringify(ciudad.datos_extra)}` : ''}

GUÍA DE REFERENCIA (DEBES SEGUIR ESTA ESTRUCTURA):
${GUIA_CONTENT}

INSTRUCCIONES CRÍTICAS:
1. Adapta TODO el contenido de la guía a ${ciudad.nombre} específicamente
2. Usa datos reales de ${ciudad.nombre} (barrios reales, precios reales de 2026, instituciones reales)
3. Incluye información sobre consulados disponibles en ${ciudad.nombre} o provincia
4. Menciona asociaciones reales de apoyo a migrantes en ${ciudad.nombre}
5. Escribe en español de España, tono profesional pero cercano
6. Sé específico: no uses frases genéricas como "la ciudad ofrece..." sino datos concretos

GENERA EL SIGUIENTE JSON COMPLETO (SOLO JSON, SIN MARKDOWN):

{
  "meta_title": "Vivir en ${ciudad.nombre} 2026: Guía Completa para Extranjeros | Trámites, Trabajo, Residencia",
  "meta_description": "Guía completa para vivir en ${ciudad.nombre}: primeros 30 días, consulados, trabajo, residencia, costes. Info oficial 2026.",
  "meta_keywords": ["vivir en ${ciudad.nombre}", "mudarse a ${ciudad.nombre}", "extranjeros ${ciudad.nombre}", "residencia ${ciudad.nombre}", "trabajo ${ciudad.nombre}"],
  
  "intro_text": "Párrafo introductorio de 4-5 líneas sobre por qué ${ciudad.nombre} es excelente para extranjeros. Menciona clima, coste de vida, comunidad internacional, calidad de vida.",
  
  "ventajas": [
    "Ventaja específica 1 de ${ciudad.nombre}",
    "Ventaja específica 2",
    "Ventaja específica 3",
    "Ventaja específica 4",
    "Ventaja específica 5"
  ],
  
  "barrios": [
    {
      "nombre": "Nombre de barrio real 1",
      "descripcion": "Descripción del barrio: tipo de ambiente, precios de alquiler aproximados, perfil de residentes, servicios."
    },
    {
      "nombre": "Nombre de barrio real 2",
      "descripcion": "..."
    },
    {
      "nombre": "Nombre de barrio real 3",
      "descripcion": "..."
    },
    {
      "nombre": "Nombre de barrio real 4",
      "descripcion": "..."
    }
  ],
  
  "coste_vida_alquiler": "Apartamento 1 dormitorio centro: XXX-XXX€/mes. Apartamento 2 dormitorios periferia: XXX-XXX€/mes. Habitación compartida: XXX-XXX€/mes.",
  
  "coste_vida_compra": "Precio medio por m² en ${ciudad.nombre}: XXX-XXX€. Zona centro vs periferia. Tendencias 2026.",
  
  "coste_vida_alimentacion": "Supermercado semanal (2 personas): XX-XX€. Comida restaurante económico: XX€. Menú del día: XX€. Café: X,XX€.",
  
  "coste_vida_transporte": "Billete bus/tranvía: X,XX€. Bono mensual: XX€. Taxi inicio: X€. Gasolina litro: X,XX€.",
  
  "coste_vida_utilidades": "Luz + gas (piso 70m²): XX-XXX€/mes. Internet: XX-XX€/mes. Agua: XX-XX€/mes. Móvil: XX€/mes.",
  
  "tramites": [
    "Empadronamiento en el Ayuntamiento de ${ciudad.nombre}: pasaporte y contrato de alquiler, escritura o autorización de quien vive en la casa",
    "NIE: cita previa en la Oficina de Extranjería o en la comisaría de la Policía Nacional, con el formulario EX-15 y la tasa 790-012. Si tu visado o autorización ya lo lleva, no hace falta pedirlo aparte",
    "TIE: si tu autorización supera los 6 meses, pídela en el plazo de un mes en la Policía Nacional, con cita previa en sede.administracionespublicas.gob.es/icpplus",
    "Ciudadanos de la UE: si vas a quedarte más de 3 meses, pide el certificado de registro con el formulario EX-18 en los 3 primeros meses",
    "Sanidad: comprueba si tienes derecho a la sanidad pública o si necesitas un seguro privado"
  ],
  
  "faqs": [
    {
      "pregunta": "¿Cuánto dinero necesito para mudarme a ${ciudad.nombre}?",
      "respuesta": "Para mudarte a ${ciudad.nombre}, considera un presupuesto inicial de X.XXX-X.XXX€ que cubra: fianza (1 mes), primer mes de alquiler, gastos de instalación, reserva para primeros meses."
    },
    {
      "pregunta": "¿Es difícil encontrar trabajo en ${ciudad.nombre}?",
      "respuesta": "En ${ciudad.nombre} los sectores con más demanda son: [sectores específicos]. El mercado laboral es [característica]. Para buscar: ${servicioEmpleo(ciudad)}, Infojobs y LinkedIn. Si no eres de la UE, el EEE o Suiza, necesitas autorización de trabajo."
    },
    {
      "pregunta": "¿Qué visado necesito para vivir en ${ciudad.nombre}?",
      "respuesta": "Depende de tu nacionalidad y situación. Ciudadanos UE no necesitan visado. Otros: visado de estudios, trabajo, no lucrativo, etc. Consulta en el consulado español de tu país."
    },
    {
      "pregunta": "¿Hay consulados en ${ciudad.nombre}?",
      "respuesta": "En ${ciudad.nombre} o su provincia puede haber consulados u oficinas honorarias. Compruébalo en la lista consular oficial del Ministerio de Asuntos Exteriores antes de ir."
    },
    {
      "pregunta": "¿Dónde puedo aprender español en ${ciudad.nombre}?",
      "respuesta": "Opciones: la Escuela Oficial de Idiomas más cercana, ONG y academias privadas. Pregunta en el Ayuntamiento de ${ciudad.nombre} por cursos gratuitos y confirma que hay plazas de español para extranjeros."
    }
  ],
  
  "clima_detalle": "Descripción del clima de ${ciudad.nombre}: tipo de clima (mediterráneo/continental/etc), temperaturas medias por estación, lluvias, mejor época del año, cómo afecta a la vida diaria.",
  
  "temperatura_media": "XX°C",
  "dias_sol": XXX,
  
  "primeros_30_dias": [
    {
      "titulo": "Semana 1: Documentación y empadronamiento",
      "descripcion": "Organiza carpeta con documentos. Pide cita para empadronamiento en Ayuntamiento de ${ciudad.nombre}. Si tienes visado de residencia, pide cita para TIE.",
      "dias": "1-7"
    },
    {
      "titulo": "Semana 2: Sanidad y vivienda",
      "descripcion": "Acude a cita de empadronamiento. Investiga acceso a sanidad (centro de salud en ${ciudad.nombre}). Si es temporal, busca seguro privado.",
      "dias": "8-14"
    },
    {
      "titulo": "Semana 3: Cuenta bancaria y alquiler",
      "descripcion": "Abre cuenta bancaria española. Busca vivienda definitiva en portales o grupos locales.",
      "dias": "15-21"
    },
    {
      "titulo": "Semana 4: Integración y red de apoyo",
      "descripcion": "Visita asociaciones de apoyo a migrantes en ${ciudad.nombre} (ver sección de integración). Apúntate a curso de español. Haz balance del mes.",
      "dias": "22-30"
    }
  ],
  
  "consulados_embajadas": {
    "descripcion": "Consulta la lista consular oficial del Ministerio de Asuntos Exteriores y confirma cita y horario antes de ir.",
    "lista_consulados": [],
    "documentos_basicos": [
      "Pasaporte o documento de identidad",
      "Formularios específicos del trámite",
      "Fotografías tamaño carnet",
      "Justificantes (depende del trámite: empadronamiento, titulación, etc)"
    ]
  },
  
  "trabajo_emprendimiento": {
    "sectores_principales": [
      "Sector 1 importante en ${ciudad.nombre} (ej: turismo, agricultura, tecnología)",
      "Sector 2",
      "Sector 3",
      "Sector 4"
    ],
    "donde_buscar": [
      "Infojobs, Indeed, LinkedIn",
      "${servicioEmpleo(ciudad)}",
      "Empresas de trabajo temporal (ETT): Adecco, Randstad",
      "Redes personales y grupos de Facebook de ${ciudad.nombre}"
    ],
    "tips_emprendimiento": [
      "Alta como autónomo: cuota reducida desde 80 €/mes los 12 primeros meses si cumples los requisitos; después, según tus ingresos",
      "Cámara de Comercio de la provincia de ${ciudad.provincia}: asesoramiento para emprender",
${recursoRegional(ciudad)}      "Plan de negocio esencial antes de empezar"
    ]
  },
  
  "condiciones_entrada": {
    "sin_visa": [
      "Ciudadanos UE/EEE/Suiza: libre circulación",
      "Muchos países latinoamericanos: hasta 90 días en 180 días sin visado",
      "Si entras como turista: pasaporte en vigor, billete de vuelta, justificante de alojamiento y medios económicos (122,10 € por persona y día, con un mínimo de 1.098,90 €; cifras de 2026)"
    ],
    "con_visa": [
      "Si tu país requiere visado Schengen: tramitarlo en consulado español",
      "Visados de larga duración (residencia): estudios, trabajo, no lucrativa, reagrupación",
      "Si tu autorización supera los 6 meses, pide la TIE en el plazo de un mes desde que entras en España"
    ],
    "documentos_requeridos": [
      "Pasaporte válido al menos 3 meses después de la salida prevista y expedido en los últimos 10 años",
      "Billete de ida y vuelta (o salida del espacio Schengen)",
      "Reserva de alojamiento o carta de invitación",
      "Seguro médico de viaje con cobertura mínima de 30.000 € (obligatorio si necesitas visado Schengen)",
      "Justificante de medios económicos",
      "Visado (si aplica)"
    ]
  },
  
  "riesgos_frontera": {
    "errores_comunes": [
      "No llevar billete de vuelta dentro de 90 días",
      "No poder demostrar medios económicos",
      "Incoherencias entre tu relato y documentos (decir 'turismo' pero llevar CV)",
      "Reservas de hotel falsas o no confirmadas",
      "Pasaporte a punto de caducar"
    ],
    "que_no_hacer": [
      "No mientas sobre el motivo del viaje",
      "No entres con contrato de trabajo si vienes como turista",
      "No uses documentos falsos o manipulados (delito grave)",
      "No discutas con el agente fronterizo",
      "No viajes sin seguro médico si es obligatorio"
    ],
    "consejos": [
      "Lleva copias de todos los documentos (físicas y digitales)",
      "Responde preguntas con claridad y coherencia",
      "Si te retienen, pide hablar con abogado y contactar tu consulado",
      "Conoce tus derechos: derecho a intérprete, a explicación, a asistencia",
      "En caso de denegación, puedes presentar alegaciones"
    ]
  },
  
  "residencia_nacionalidad": {
    "tipos_residencia": [
      "Estancia por estudios: dura lo que tus estudios y, en general, permite trabajar hasta 30 horas a la semana",
      "Residencia temporal (trabajo, no lucrativa, reagrupación): la primera autorización dura, en general, 1 año",
      "Renovación de la residencia temporal: en general, 4 años",
      "Arraigo (social, sociolaboral, socioformativo, familiar o de segunda oportunidad): en general se piden 2 años seguidos en España; el sociolaboral exige además contratos que sumen al menos 20 horas semanales",
      "Residencia de larga duración: tras 5 años de residencia legal y continuada"
    ],
    "proceso_nacionalidad": [
      "Tras 10 años de residencia legal y continuada (regla general)",
      "Tras 5 años si tienes la condición de refugiado",
      "Tras 2 años si eres de un país iberoamericano, Andorra, Filipinas, Guinea Ecuatorial o Portugal, o de origen sefardí",
      "Tras 1 año, entre otros casos, si naciste en España o llevas al menos un año casado con un español o una española",
      "Requisitos: buena conducta, integración, examen CCSE y DELE A2 (el DELE no se pide a nacionales de países hispanohablantes)"
    ],
    "requisitos": [
      "Residencia legal continuada",
      "Medios económicos según tipo de residencia",
      "Seguro médico (según caso)",
      "Empadronamiento",
      "Documentación apostillada y traducida",
      "Para nacionalidad: examen CCSE y, si tu país no es hispanohablante, DELE A2"
    ]
  },
  
  "integracion_practica": {
    "asociaciones": [
      "Nombre de asociación real en ${ciudad.nombre} o provincia (ej: 'Murcia Acoge', 'Asti-Alicante', etc según corresponda)",
      "Cruz Roja ${ciudad.nombre}",
      "Servicios sociales del Ayuntamiento de ${ciudad.nombre}",
      "Otras ONGs locales"
    ],
    "comunidades_online": [
      "Grupos de Facebook: 'Extranjeros en ${ciudad.nombre}', 'Latinos en ${ciudad.nombre}'",
      "Foros y blogs de expats en España",
      "Reddit: r/IWantOut, r/Spain",
      "Grupos de WhatsApp o Telegram de tu nacionalidad"
    ],
    "apps_utiles": [
      "Mi Carpeta de la Seguridad Social (vida laboral)",
      "Certificado Digital / Cl@ve (trámites online)",
      "Google Maps / Moovit (transporte ${ciudad.nombre})",
      "Idealista / Fotocasa (vivienda)"
    ],
    "cursos_idiomas": [
      "Escuela Oficial de Idiomas (EOI) de ${ciudad.nombre}, su extensión o la más cercana (nombra solo la que exista)",
      "Pregunta en el Ayuntamiento de ${ciudad.nombre} por cursos gratuitos de español",
      "ONGs: Cruz Roja, asociaciones de migrantes",
      "Academias privadas",
      "Intercambios de idiomas en cafés y centros culturales"
    ]
  },
  
  "checklists": {
    "antes_viajar": [
      "✅ Visado aprobado (si aplica)",
      "✅ Pasaporte vigente (mín 6 meses)",
      "✅ Seguro médico contratado (con la cobertura que pida tu visado)",
      "✅ Billete de vuelta (si entras como turista)",
      "✅ Reserva de alojamiento primeros días",
      "✅ Documentos apostillados y traducidos",
      "✅ Presupuesto inicial calculado",
      "✅ Contactos de emergencia (consulado, abogado, familia)"
    ],
    "primeros_dias": [
      "✅ Pedir cita empadronamiento",
      "✅ Pedir cita TIE (si tienes visado residencia)",
      "✅ Buscar alojamiento definitivo",
      "✅ Localizar centro de salud",
      "✅ Abrir cuenta bancaria española",
      "✅ Comprar tarjeta SIM española",
      "✅ Orientarte en la ciudad (transporte, supermercados, servicios)"
    ],
    "tramites": [
      "✅ Empadronamiento realizado",
      "✅ TIE recogida (si aplica)",
      "✅ Alta en Seguridad Social (si trabajas)",
      "✅ Contrato de alquiler firmado",
      "✅ Alta de suministros (luz, agua, internet)",
      "✅ Tarjeta sanitaria solicitada",
      "✅ Certificado digital o Cl@ve obtenido"
    ],
    "integracion": [
      "✅ Inscrito en curso de español",
      "✅ Visitada asociación de apoyo",
      "✅ Unido a grupo o comunidad local",
      "✅ Conocidos los servicios del barrio",
      "✅ Rutina establecida",
      "✅ Red social básica creada",
      "✅ Actividades de ocio identificadas"
    ]
  }
}

RECUERDA: 
- Usa nombres REALES de barrios de ${ciudad.nombre}
- Precios REALES aproximados de 2026
- Asociaciones REALES si las conoces
- Sé ESPECÍFICO, no genérico
- Si no conoces un dato con certeza, omite la frase o el elemento de la lista: nunca copies una instrucción, un texto entre corchetes ni "si aplica" como contenido
- JSON válido, sin comentarios, sin markdown`;

  const maxAttempts = 5;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const response = await openai.chat.completions.create({
        model: MODEL,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.4,
        response_format: { type: 'json_object' }
      });

      totalTokens += response.usage?.total_tokens || 0;
      const content = JSON.parse(response.choices[0].message.content);
      
      const pendientes = textosSinRellenar(content);
      if (pendientes.length > 0) {
        throw new Error(`Texto de plantilla sin rellenar: ${pendientes.join(' | ')}`);
      }

      console.log(`  ✅ Contenido generado (${response.usage?.total_tokens} tokens)`);
      return content;
      
    } catch (err) {
      const isRateLimit = (err.status === 429 || err.statusCode === 429) || 
        /rate limit|Rate limit|overloaded/i.test(err.message || '');
      const waitMs = isRateLimit ? 60000 : 5000 * (attempt + 1);
      
      if (attempt < maxAttempts - 1) {
        console.log(`  ⏳ Reintento ${attempt + 1}/${maxAttempts}${isRateLimit ? ' (rate limit, 60s)' : ''}: ${err.message}`);
        await sleep(waitMs);
      } else {
        throw err;
      }
    }
  }
}

async function main() {
  console.log('🌍 GENERACIÓN COMPLETA DE CONTENIDO DE CIUDADES');
  console.log(`   Modelo: ${MODEL}`);
  console.log(`   Modo: ${DRY_RUN ? '🧪 DRY RUN' : '🚀 PRODUCCIÓN'}`);
  console.log('');

  const start = Date.now();

  // Obtener todas las ciudades
  const { data: ciudades, error } = await supabase
    .from('ciudades_catalogo')
    .select('slug, nombre, poblacion, porcentaje_extranjeros, provincia, datos_extra')
    .order('nombre');

  if (error || !ciudades?.length) {
    console.error('❌ Error obteniendo ciudades:', error?.message);
    process.exit(1);
  }

  let ciudadesToProcess = ciudades;

  // Filtrar por ciudades específicas si se indicaron
  if (!ALL_CITIES && TARGET_CITIES.length > 0) {
    ciudadesToProcess = ciudades.filter(c =>
      TARGET_CITIES.some(target =>
        c.slug === target || c.nombre.toLowerCase().includes(target.toLowerCase())
      )
    );
    
    if (ciudadesToProcess.length === 0) {
      console.error(`❌ No se encontraron ciudades: ${TARGET_CITIES.join(', ')}`);
      process.exit(1);
    }
  }

  console.log(`📋 ${ciudadesToProcess.length} ciudades a procesar\n`);

  for (const ciudad of ciudadesToProcess) {
    try {
      const content = await generateCityContent(ciudad);
      
      if (!DRY_RUN) {
        const row = {
          ciudad_slug: ciudad.slug,
          idioma: 'es',
          meta_title: content.meta_title,
          meta_description: content.meta_description,
          meta_keywords: content.meta_keywords,
          intro_text: content.intro_text,
          ventajas: content.ventajas,
          barrios: content.barrios,
          coste_vida_alquiler: content.coste_vida_alquiler,
          coste_vida_compra: content.coste_vida_compra,
          coste_vida_alimentacion: content.coste_vida_alimentacion,
          coste_vida_transporte: content.coste_vida_transporte,
          coste_vida_utilidades: content.coste_vida_utilidades,
          tramites: content.tramites,
          faqs: content.faqs,
          clima_detalle: content.clima_detalle,
          temperatura_media: content.temperatura_media,
          dias_sol: content.dias_sol,
          primeros_30_dias: content.primeros_30_dias,
          consulados_embajadas: content.consulados_embajadas,
          trabajo_emprendimiento: content.trabajo_emprendimiento,
          condiciones_entrada: content.condiciones_entrada,
          riesgos_frontera: content.riesgos_frontera,
          residencia_nacionalidad: content.residencia_nacionalidad,
          integracion_practica: content.integracion_practica,
          checklists: content.checklists,
          activo: true,
          generado_por_ia: true,
          revisado: false,
          fecha_generacion: new Date().toISOString()
        };

        const { error: upsertError } = await supabase
          .from('ciudades_contenido')
          .upsert(row, { onConflict: 'ciudad_slug,idioma' });

        if (upsertError) throw upsertError;
        console.log(`  💾 Guardado en Supabase`);
      } else {
        console.log(`  🧪 DRY RUN: contenido generado pero no insertado`);
      }
      
      totalGenerated++;
      await sleep(3000);
      
    } catch (err) {
      console.log(`  ❌ Error: ${err.message}`);
      totalErrors++;
    }
  }

  const elapsed = ((Date.now() - start) / 1000).toFixed(1);
  const costEstimate = ((totalTokens / 1000000) * 2.50).toFixed(4);

  console.log('\n' + '='.repeat(65));
  console.log('RESUMEN');
  console.log('='.repeat(65));
  console.log(`  ✅ Generadas:  ${totalGenerated} ciudades`);
  console.log(`  ❌ Errores:     ${totalErrors}`);
  console.log(`  🔤 Tokens:      ${totalTokens.toLocaleString()}`);
  console.log(`  💰 Coste aprox: $${costEstimate} (${MODEL})`);
  console.log(`  ⏱️  Tiempo:      ${elapsed}s`);
  console.log('');
}

main().catch(err => {
  console.error('Error fatal:', err);
  process.exit(1);
});
