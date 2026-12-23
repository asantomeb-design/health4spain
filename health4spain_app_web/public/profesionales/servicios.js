// Servicios que puede ofrecer un profesional. Mismas familias, mismo orden y mismos nombres que /es/servicios
// (src/lib/kit-familias.ts); lo comprueba scripts/pruebas/servicios-profesionales.test.ts.
// Lista única de la landing y de la presentación: [clave, nombre que se ve]. La clave es la del CRM
// (h4s_categoria_colaborador); con «otro:» delante no existe en el CRM: llega como «otro» con el nombre escrito,
// así que no se cruza con ningún cliente. El seguro no va aquí: tiene su página en coasemed.com.
const SERVICIOS=[
['Hogar',[['inmobiliarias','Alquiler o compra de vivienda'],['guarda_llaves','Guarda de llaves'],['mantenimiento_hogar','Reparaciones y mantenimiento']]],
['Mascotas',[['veterinario','Veterinario']]],
['Comunicaciones',[['telefonia_sim','Móvil y SIM'],['otro:fibra','Fibra / internet']]],
['Trámites legales',[['otro:traductor_jurado','Traductor/a jurado (traducción de documentos oficiales)'],['abogados_extranjeria','Abogado de extranjería']]],
['Trámites administrativos',[['cuenta_bancaria','Abrir cuenta bancaria'],['gestorias','Gestoría']]],
['Movilidad y transporte',[['traslados_aeropuerto','Traslados aeropuerto'],['agencias_viaje','Agencia de viajes'],['otro:mudanza_enseres','Mudanza o transporte de enseres'],['alquiler_coches','Alquiler de coche'],['otro:compra_vehiculo','Compra de coche (nuevo o segunda mano)'],['guardacoches','Guardacoches / parking']]],
['Salud',[['otro:consulta_medico_general','Consulta médico de familia'],['otro:pediatria','Pediatría'],['otro:enfermeria_curas','Enfermería y curas'],['otro:cardiologia','Cardiología'],['otro:dermatologia','Dermatología'],['otro:ginecologia_obstetricia','Ginecología y obstetricia'],['otro:traumatologia','Traumatología'],['otro:oftalmologia','Oftalmología'],['otro:otorrino','Otorrinolaringología'],['otro:digestivo','Aparato digestivo'],['otro:endocrinologia','Endocrinología'],['otro:neurologia','Neurología'],['otro:urologia','Urología'],['otro:salud_mental_psicologia','Psiquiatría y psicología'],['otro:analisis_clinicos','Análisis clínicos y laboratorio'],['otro:diagnostico_imagen','Diagnóstico por imagen (radiología, ecografía, TAC, resonancia)'],['otro:rehabilitacion_fisioterapia','Rehabilitación y fisioterapia prescrita']]],
['Bienestar',[['clinica_dental','Clínica dental'],['fisioterapia','Fisioterapia'],['optica','Óptica']]],
['Belleza',[['peluqueria_estetica','Peluquería y estética'],['otro:medicina_estetica','Medicina estética']]],
['Deporte',[['gimnasios','Gimnasios'],['clubs_deportivos','Clubs deportivos'],['campos_golf','Golf'],['senderismo','Senderismo'],['yoga','Yoga'],['alpinismo','Alpinismo']]]];
// Las opciones del desplegable, sin las claves de `fuera`
const opcionesServicio=(fuera=[])=>SERVICIOS.map(([g,l])=>[g,l.filter(x=>!fuera.includes(x[0]))]).filter(x=>x[1].length).map(([g,l])=>`<optgroup label="${g}">${l.map(([k,x])=>`<option value="${k}">${x}</option>`).join('')}</optgroup>`).join('');
// Lo que se envía al CRM: `sel` es el desplegable y `escrito`, lo que se cuenta al elegir «Otro servicio»
const servicioCrm=(sel,escrito)=>sel.value.startsWith('otro:')?{categoria:'otro',otro:sel.selectedOptions[0].textContent}:{categoria:sel.value,otro:sel.value=='otro'?escrito.trim():''};
