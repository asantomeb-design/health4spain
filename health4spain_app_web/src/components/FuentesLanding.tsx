import type { LandingPage } from '@/lib/types';
import type { Locale } from '@/lib/routes';

const TEXTOS: Record<Locale, { titulo: string; comprobado: string; aviso: string }> = {
  es: {
    titulo: 'De dónde salen estos datos',
    comprobado: 'Datos comprobados el',
    aviso: 'Los plazos y las oficinas cambian. Confírmalos en la fuente antes de presentar nada.',
  },
  en: {
    titulo: 'Where this information comes from',
    comprobado: 'Information checked on',
    aviso: 'Deadlines and offices change. Confirm them at the source before you file anything.',
  },
  fr: {
    titulo: 'D’où viennent ces informations',
    comprobado: 'Informations vérifiées le',
    aviso: 'Les délais et les bureaux changent. Confirmez-les à la source avant tout dépôt.',
  },
  de: {
    titulo: 'Woher diese Angaben stammen',
    comprobado: 'Angaben überprüft am',
    aviso: 'Fristen und Ämter ändern sich. Prüfen Sie die Quelle, bevor Sie etwas einreichen.',
  },
  pt: {
    titulo: 'De onde vêm estes dados',
    comprobado: 'Dados conferidos em',
    aviso: 'Os prazos e os serviços mudam. Confirme na fonte antes de entregar qualquer documento.',
  },
};

/** Fuentes (schema_org.citation) y fecha de revisión de una landing. Sin fuentes no pinta nada. */
export default function FuentesLanding({ landing, locale }: { landing: LandingPage; locale: Locale }) {
  const fuentes = (landing.schema_org?.citation ?? []).filter((f) => f?.name && /^https:\/\//.test(f?.url ?? ''));
  if (fuentes.length === 0) return null;

  const t = TEXTOS[locale];
  const fecha = landing.fecha_revision
    ? new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'Europe/Madrid' }).format(new Date(landing.fecha_revision))
    : null;

  return (
    <div className="border-t border-gray-300 pt-6 text-sm text-gray-600">
      <h2 className="text-base font-bold mb-3">{t.titulo}</h2>
      <ul className="space-y-2 mb-4">
        {fuentes.map((f) => (
          <li key={f.url}>
            <a href={f.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-accent-700">
              {f.name}
            </a>
          </li>
        ))}
      </ul>
      {fecha && (
        <p className="mb-1">
          {t.comprobado} <time dateTime={landing.fecha_revision ?? undefined}>{fecha}</time>.
        </p>
      )}
      <p>{t.aviso}</p>
    </div>
  );
}
