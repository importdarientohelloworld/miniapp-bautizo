import { useState } from 'react';
import {
  CalendarPlus,
  Check,
  Church,
  Clock,
  ExternalLink,
  MapPin,
  Shirt,
  Sparkles,
} from 'lucide-react';
import { downloadIcsFile } from '../lib/calendar';

function VenueCard({ icon: Icon, item }) {
  return (
    <article className="sacred-card rounded-[24px] p-5 text-center">
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#D8C292] bg-[#FDFBF7] text-[#8F6D2E]">
        <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
      </div>

      <h3 className="font-display text-[15px] font-semibold uppercase tracking-[0.18em] text-[#8F6D2E]">
        {item.title}
      </h3>

      <p className="font-serif mt-2 text-[23px] font-semibold leading-snug text-[#3A352F]">
        {item.place}
      </p>

      <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#D8C292]/70 bg-[#FDFBF7] px-3.5 py-1 text-xs font-semibold text-[#8F6D2E]">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{item.timeLabel}</span>
      </div>

      <p className="mt-3 flex items-start justify-center gap-1.5 text-sm leading-relaxed text-[#6E655A]">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B8924A]" aria-hidden="true" />
        <span>{item.address}</span>
      </p>

      <a
        href={item.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#B8924A] bg-[#FFFFFF] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#8F6D2E] transition-colors hover:bg-[#FDFBF7] active:scale-[0.99]"
      >
        Cómo llegar
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </article>
  );
}

export function LocationCards({ eventData }) {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownloadCalendar = () => {
    try {
      downloadIcsFile(eventData);
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 3200);
    } catch (error) {
      console.error('Error al generar .ics:', error);
    }
  };

  return (
    <section className="space-y-4">
      <div className="text-center">
        <p className="font-display text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8F6D2E]">
          Dónde &amp; Cuándo
        </p>
        <h2 className="font-serif mt-1 text-[28px] font-medium text-[#3A352F]">
          Detalles de la Celebración
        </h2>
      </div>

      <VenueCard icon={Church} item={eventData.ceremony} />

      {eventData.reception?.enabled && (
        <VenueCard icon={Sparkles} item={eventData.reception} />
      )}

      {/* Código de vestimenta + botón agregar al calendario */}
      <div className="sacred-card rounded-[24px] p-5 text-center">
        {eventData.dressCode && (
          <div className="mb-4 flex flex-col items-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D8C292]/80 bg-[#FDFBF7] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#8F6D2E]">
              <Shirt className="h-3.5 w-3.5" aria-hidden="true" />
              Vestimenta
            </div>
            <p className="font-serif mt-2 text-[20px] font-medium text-[#3A352F]">
              {eventData.dressCode}
            </p>
          </div>
        )}

        <div className="gold-rule my-4" />

        <button
          type="button"
          onClick={handleDownloadCalendar}
          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#8F6D2E] bg-[#FDFBF7] px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#8F6D2E] transition-colors hover:bg-[#F4EDE0]/70 active:scale-[0.99]"
        >
          {downloaded ? (
            <>
              <Check className="h-4 w-4 text-[#5D7A4C]" aria-hidden="true" />
              Evento guardado (.ics)
            </>
          ) : (
            <>
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              Agregar al calendario
            </>
          )}
        </button>
      </div>
    </section>
  );
}
