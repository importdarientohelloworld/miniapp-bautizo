import { useEffect, useMemo, useState } from 'react';
import { CalendarDays } from 'lucide-react';

function getTimeRemaining(targetTimestamp) {
  const diff = targetTimestamp - Date.now();
  if (!Number.isFinite(diff) || diff <= 0) {
    return { finished: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { finished: false, days, hours, minutes, seconds };
}

function formatEventDate(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toLocaleDateString('es-ES');
  }
}

export function Countdown({ eventDateISO }) {
  const targetTimestamp = useMemo(() => new Date(eventDateISO).getTime(), [eventDateISO]);
  const formattedDate = useMemo(() => formatEventDate(eventDateISO), [eventDateISO]);
  const [remaining, setRemaining] = useState(() => getTimeRemaining(targetTimestamp));

  useEffect(() => {
    setRemaining(getTimeRemaining(targetTimestamp));
    const timer = window.setInterval(() => {
      setRemaining(getTimeRemaining(targetTimestamp));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [targetTimestamp]);

  const units = [
    { label: 'Días', value: String(remaining.days).padStart(2, '0') },
    { label: 'Horas', value: String(remaining.hours).padStart(2, '0') },
    { label: 'Min', value: String(remaining.minutes).padStart(2, '0') },
    { label: 'Seg', value: String(remaining.seconds).padStart(2, '0') },
  ];

  return (
    <section className="sacred-card rounded-[24px] px-5 py-6 text-center">
      <div className="mb-1 flex items-center justify-center gap-2 text-[#8F6D2E]">
        <CalendarDays className="h-4 w-4" aria-hidden="true" />
        <p className="font-display text-[11px] font-semibold uppercase tracking-[0.22em]">
          Cuenta Regresiva
        </p>
      </div>

      {formattedDate && (
        <p className="font-serif mb-5 text-[20px] font-medium capitalize text-[#3A352F]">
          {formattedDate}
        </p>
      )}

      {remaining.finished ? (
        <div className="rounded-2xl border border-[#D8C292]/75 bg-[#FDFBF7] px-4 py-5">
          <p className="font-serif text-[22px] italic text-[#8F6D2E]">
            ¡Hoy celebramos esta gran bendición!
          </p>
          <p className="mt-1 text-sm text-[#6E655A]">
            Gracias por acompañarnos en este día tan especial.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2.5" role="timer" aria-live="off">
          {units.map((unit) => (
            <div
              key={unit.label}
              className="rounded-2xl border border-[#D8C292]/75 bg-[#FDFBF7] px-1.5 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
            >
              <span className="font-display block text-[24px] font-semibold leading-none tabular-nums text-[#8F6D2E] sm:text-[26px]">
                {unit.value}
              </span>
              <span className="mt-1.5 block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6E655A]">
                {unit.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
