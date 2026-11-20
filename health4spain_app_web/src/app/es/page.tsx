import Link from 'next/link';
import Image from 'next/image';
import { Metadata } from 'next';
import { HERO_IMAGES, LOGO_PATHS } from '@/lib/constants';
import { organizationJsonLd, websiteJsonLd, JsonLd, buildAlternates } from '@/lib/seo';

const LOCALE = 'es' as const;

export const metadata: Metadata = {
  title: 'Health4Spain — Seguro de residencia y de estudiante en España',
  description: 'Te conectamos con un asesor habilitado que revisa tu caso: permiso de residencia o visado de estudios. Sin coste por el contacto, sin letra pequeña.',
  alternates: buildAlternates(LOCALE, ''),
};

// Los dos ejes del producto (decisión 16/11/2026: ver memoria h4s-web-b2c)
const EJES = [
  {
    id: 'residencia',
    title: 'permiso de residencia',
    subtitle: 'contratado desde fuera o ya desde España',
    bullets: [
      'pensado para no lucrativo, arraigo y reagrupación familiar',
      'revisamos tu caso contra lo que pide tu consulado u oficina de extranjería',
      'sin pago fraccionado ni mensual cuando el visado exige pago anual',
      'alta y entrega de la póliza en 24-48h tras contratar',
    ],
  },
  {
    id: 'estudiantes',
    title: 'visado de estudios',
    subtitle: 'para tu primera matrícula o tu prórroga',
    bullets: [
      'cobertura desde el primer día, sin periodos de carencia',
      'válida para el visado de estudios y su renovación',
      'el mismo asesor resuelve las dudas de matrícula o prórroga',
      'sin pago fraccionado ni mensual cuando el visado exige pago anual',
    ],
  },
];

// Casos: para que cada persona sepa si esto va con ella antes de rellenar nada
const CASOS = [
  {
    title: 'vienes desde fuera de España',
    desc: 'tramitas el visado en el consulado de tu país y necesitas el seguro antes de presentar el expediente.',
  },
  {
    title: 'ya estás en España',
    desc: 'tramitas o renuevas tu permiso desde una oficina de extranjería aquí, con o sin seguro todavía.',
  },
  {
    title: 'es tu primera solicitud',
    desc: 'primera vez que pides el visado o el permiso: te explicamos qué pide tu caso concreto, sin dar por hecho nada.',
  },
  {
    title: 'renuevas un permiso',
    desc: 'ya tuviste seguro antes y quieres saber si el que tienes sigue siendo válido o necesitas uno nuevo.',
  },
];

const FAQS = [
  {
    q: '¿el seguro de residencia cubre lo mismo que el de estudiante?',
    a: 'no. cada visado tiene su propio requisito: residencia (no lucrativo, arraigo, reagrupación) y estudios piden coberturas distintas. por eso revisamos tu caso antes de decirte qué necesitas, en vez de ofrecerte una póliza genérica.',
  },
  {
    q: '¿puedo pagar el seguro de visado a plazos?',
    a: 'para la mayoría de visados, el consulado exige el pago anual completo, sin fraccionar ni mensualidades. tu asesor te lo confirma según el consulado y el visado concreto que tramitas.',
  },
  {
    q: '¿qué pasa si ya estoy en España y quiero renovar?',
    a: 'mismo proceso: nos cuentas tu situación y un asesor revisa si tu póliza actual sigue siendo válida para la renovación o si necesitas una nueva.',
  },
  {
    q: '¿cuánto tarda en llegarme la póliza?',
    a: 'depende del asesor y de la aseguradora que te corresponda: normalmente entre 24 y 48 horas tras contratar. el primer contacto, en cambio, no tiene coste y llega antes.',
  },
  {
    q: '¿esto es un seguro oficial del consulado, o una gestoría?',
    a: 'no somos organismo oficial ni gestoría: somos un marketplace que te conecta con un asesor habilitado. la contratación y el asesoramiento los hace él, no nosotros.',
  },
];

export default function HomePage() {
  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <JsonLd data={websiteJsonLd(LOCALE)} />

      {/* Hero — una frase para los dos ejes */}
      <section className="hero-with-image">
        <div className="absolute inset-0 z-0">
          <Image
            src={HERO_IMAGES.home}
            alt="Health4Spain - España simplificado para extranjeros"
            fill
            priority
            fetchPriority="high"
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
        <div className="hero-content-box">
          <Image
            src={LOGO_PATHS.vertical}
            alt="Health 4 Spain"
            height={100}
            width={150}
            className="h-20 md:h-24 w-auto mb-5"
            priority
            fetchPriority="high"
          />
          <h1 className="mb-6" style={{ lineHeight: '0.95' }}>
            tu seguro de residencia<br />o de estudiante, sin vueltas.
          </h1>
          <h2 className="sr-only">
            Health4Spain — seguro de salud para permiso de residencia y visado de estudios en España
          </h2>
          <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl">
            te conectamos con un asesor que revisa tu caso contra lo que pide tu
            consulado u oficina de extranjería. sin coste por el contacto.
          </p>

          <Link href="/es/solicitar?servicio=seguros" className="btn-minimal-lg">
            Hablar con un asesor
          </Link>
        </div>
      </section>

      {/* El cubo → qué cubre tu seguro, por eje */}
      <section className="section">
        <div className="container-narrow text-center mb-16">
          <h2 className="mb-6">qué cubre tu seguro</h2>
          <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto">
            dos ejes, dos necesidades distintas. elige el tuyo.
          </p>
        </div>
        <div className="container-narrow">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {EJES.map((eje) => (
              <div key={eje.id} className="profile-card">
                <h3 className="text-2xl md:text-3xl font-bold mb-1">{eje.title}</h3>
                <p className="text-sm uppercase tracking-wide text-gray-500 mb-5">
                  {eje.subtitle}
                </p>
                <ul className="space-y-3 mb-6">
                  {eje.bullets.map((bullet) => (
                    <li key={bullet} className="flex gap-3 text-base md:text-lg text-gray-600 leading-relaxed">
                      <span className="text-accent font-bold shrink-0">·</span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/es/solicitar?servicio=seguros&eje=${eje.id}`}
                  className="btn-minimal font-semibold"
                >
                  ver qué necesito para esto →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Embudo — dos minutos y te contacta quien puede ayudarte */}
      <section className="section-blue-light text-center">
        <div className="container-narrow">
          <h2 className="mb-6">cuéntanos tu caso en dos minutos</h2>
          <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-2xl mx-auto">
            nos dices qué necesitas y te contacta un asesor que puede ayudarte.
            sin coste por el contacto, sin compromiso de contratar.
          </p>
          <Link href="/es/solicitar?servicio=seguros" className="btn-minimal-lg">
            Empezar →
          </Link>
        </div>
      </section>

      {/* Por qué — valor, no precio */}
      <section className="section-blue-dark">
        <div className="container-base">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16 items-center">
            <div>
              <h2 className="mb-8" style={{ color: 'white' }}>
                por qué este seguro, y no cualquiera
              </h2>
              <p className="text-lg md:text-xl text-gray-200 mb-8">
                un seguro de visado no es una cifra en una comparativa: es un
                documento que tu consulado tiene que aceptar sin dudar. lo que
                importa es que cumpla exactamente lo que pide tu caso, no que
                sea el más barato.
              </p>
              <Link href="/es/solicitar?servicio=seguros" className="btn-minimal-white">
                Revisar mi caso
              </Link>
            </div>

            <div className="flex flex-col gap-6">
              <div className="benefit-item">
                <div className="benefit-icon">✓</div>
                <div>
                  <div className="font-bold text-lg text-white mb-1">
                    cumple el requisito, no solo el precio
                  </div>
                  <div className="text-gray-300">
                    tu asesor revisa que la póliza encaje con lo que pide tu visado concreto.
                  </div>
                </div>
              </div>

              <div className="benefit-item">
                <div className="benefit-icon">✓</div>
                <div>
                  <div className="font-bold text-lg text-white mb-1">
                    revisado antes de contratar
                  </div>
                  <div className="text-gray-300">
                    nadie contrata nada por ti: te acompañamos hasta que decidas tú.
                  </div>
                </div>
              </div>

              <div className="benefit-item">
                <div className="benefit-icon">✓</div>
                <div>
                  <div className="font-bold text-lg text-white mb-1">
                    sin pago fraccionado cuando el visado lo exige
                  </div>
                  <div className="text-gray-300">
                    si tu consulado pide pago anual, no te ofrecemos una cuota mensual que luego no sirva.
                  </div>
                </div>
              </div>

              <div className="benefit-item">
                <div className="benefit-icon">✓</div>
                <div>
                  <div className="font-bold text-lg text-white mb-1">
                    el mismo asesor, de principio a fin
                  </div>
                  <div className="text-gray-300">
                    la misma persona te acompaña hasta que tengas la póliza en tus manos.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cómo funciona — plegable */}
      <section className="section-alt">
        <div className="container-narrow">
          <details className="faq-item faq-item-lg">
            <summary className="faq-summary text-center">
              <h2 className="inline">cómo funciona</h2>
            </summary>
            <div className="faq-answer">
              <div className="timeline">
                <div className="timeline-item">
                  <div className="timeline-number">1</div>
                  <div>
                    <h3 className="text-xl md:text-2xl font-bold mb-4">Cuéntanos</h3>
                    <p className="text-base md:text-lg text-gray-600 leading-relaxed">
                      tu situación, tu visado, tu plazo. sin compromiso.
                    </p>
                  </div>
                </div>

                <div className="timeline-item">
                  <div className="timeline-number">2</div>
                  <div>
                    <h3 className="text-xl md:text-2xl font-bold mb-4">Te conectamos</h3>
                    <p className="text-base md:text-lg text-gray-600 leading-relaxed">
                      con un asesor habilitado que conoce tu tipo de visado.
                    </p>
                  </div>
                </div>

                <div className="timeline-item">
                  <div className="timeline-number">3</div>
                  <div>
                    <h3 className="text-xl md:text-2xl font-bold mb-4">Tú decides</h3>
                    <p className="text-base md:text-lg text-gray-600 leading-relaxed">
                      recibes la propuesta en 24h. sin presión. contratas solo si quieres.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </details>
        </div>
      </section>

      {/* Quién te contacta — transparencia */}
      <section className="section">
        <div className="container-narrow">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-8 md:gap-12 items-center">
            <div>
              <h2 className="mb-4">quién te contacta</h2>
              <p className="text-lg md:text-xl text-gray-600 max-w-2xl">
                Health4Spain conecta, no decide: no somos mediadores ni
                aseguradoras. te ponemos en contacto con un asesor habilitado
                de nuestra red, y es él quien te explica la póliza y te
                acompaña. tú decides si contratas, y con quién.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Casos — para saber si esto va contigo */}
      <section className="section-blue-light">
        <div className="container-narrow text-center mb-16">
          <h2 className="mb-6">¿esto va contigo?</h2>
          <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto">
            cuatro situaciones habituales. puede que la tuya sea más de una.
          </p>
        </div>
        <div className="container-narrow">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {CASOS.map((caso) => (
              <div key={caso.title} className="profile-card" style={{ cursor: 'default' }}>
                <h3 className="text-xl md:text-2xl font-bold mb-3">{caso.title}</h3>
                <p className="text-base md:text-lg text-gray-600 leading-relaxed">
                  {caso.desc}
                </p>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link href="/es/solicitar?servicio=seguros" className="btn-minimal-lg">
              si te reconoces, hablamos →
            </Link>
          </div>
        </div>
      </section>

      {/* Consultorio / FAQ — plegable */}
      <section className="section">
        <div className="container-narrow text-center mb-16">
          <h2 className="mb-6">consultorio</h2>
          <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto">
            preguntas reales, sin letra pequeña.
          </p>
        </div>
        <div className="container-narrow">
          <div className="faq-list">
            {FAQS.map((faq) => (
              <details key={faq.q} className="faq-item">
                <summary className="faq-summary">{faq.q}</summary>
                <div className="faq-answer">
                  <p className="text-base md:text-lg text-gray-600 leading-relaxed">{faq.a}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Herramientas — sin letra pequeña */}
      <section className="section-alt text-center">
        <div className="container-narrow">
          <h2 className="mb-6">sin letra pequeña</h2>
          <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-2xl mx-auto">
            antes de contratar nada, puedes ver exactamente qué te vamos a
            pedir y cómo se usa.
          </p>
          <Link
            href="/es/solicitar?servicio=seguros"
            className="text-lg font-semibold text-black border-b-2 border-accent pb-1 hover:border-b-4 transition-all inline-block"
          >
            así es el formulario →
          </Link>
        </div>
      </section>

      {/* CTA Final */}
      <section className="section text-center">
        <div className="container-narrow">
          <h2 className="mb-8">¿listo para empezar?</h2>
          <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-2xl mx-auto">
            sin coste por el contacto. sin compromiso. respuesta en 24 horas.
          </p>
          <Link href="/es/solicitar?servicio=seguros" className="btn-minimal-lg">
            Hablar con un asesor
          </Link>
        </div>
      </section>
    </>
  );
}
