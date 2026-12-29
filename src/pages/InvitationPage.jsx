import { useMemo, useState } from 'react';
import { eventData } from '../config/eventData';
import { AudioToggle } from '../components/AudioToggle';
import { Countdown } from '../components/Countdown';
import { EnvelopeIntro } from '../components/EnvelopeIntro';
import { LocationCards } from '../components/LocationCards';
import { RsvpForm } from '../components/RsvpForm';
import {
  BaptismalShell,
  HeroSacredArtwork,
  HolySpiritDove,
  LiturgicalCross,
  OliveLilyDivider,
} from '../components/SacredArt';

function readUrlParams() {
  try {
    const params = new URLSearchParams(window.location.search);
    const rawFamily = params.get('familia');
    const familyParam = rawFamily ? rawFamily.trim().slice(0, 120) : '';

    const rawMax = params.get('max');
    const parsedMax = rawMax ? Number.parseInt(rawMax, 10) : NaN;
    const maxParam =
      Number.isFinite(parsedMax) && parsedMax >= 1 && parsedMax <= 100
        ? parsedMax
        : null;

    return { familyParam, maxParam };
  } catch {
    return { familyParam: '', maxParam: null };
  }
}

export function InvitationPage() {
  const { familyParam, maxParam } = useMemo(() => readUrlParams(), []);
  const [isOpened, setIsOpened] = useState(false);

  const handleOpenInvitation = () => {
    setIsOpened(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (!isOpened) {
    return (
      <>
        <EnvelopeIntro
          eventData={eventData}
          familyParam={familyParam}
          maxParam={maxParam}
          onOpen={handleOpenInvitation}
        />
        <AudioToggle />
      </>
    );
  }

  return (
    <div className="min-h-dvh w-full bg-[#FDFBF7] px-4 py-6 pb-20 sm:py-10">
      <main className="mx-auto w-full max-w-[480px] space-y-6">
        {/* Cabecera sacra + nombre + cita bíblica */}
        <header className="sacred-card animate-fade-in-up overflow-hidden rounded-[28px] p-2.5">
          <div className="rounded-[22px] border border-[#D8C292]/65 bg-gradient-to-b from-[#FFFFFF] via-[#FFFFFF] to-[#FDFBF7] px-5 py-7 text-center">
            <div className="mb-2 flex justify-center">
              <HolySpiritDove className="h-12 w-16 animate-gentle-float" />
            </div>

            <p className="font-display text-[11px] font-semibold uppercase tracking-[0.26em] text-[#8F6D2E]">
              {eventData.sacramentLabel}
            </p>

            {familyParam && (
              <div className="mt-4 inline-block rounded-full border border-[#D8C292]/80 bg-[#FDFBF7] px-4 py-1.5">
                <p className="text-xs font-semibold text-[#8F6D2E]">
                  Con cariño para:{' '}
                  <span className="font-serif text-[16px] font-semibold text-[#3A352F]">
                    {familyParam}
                  </span>
                </p>
              </div>
            )}

            <div className="my-5">
              <HeroSacredArtwork alt={`Ilustración de bautizo de ${eventData.childName}`} />
            </div>

            <h1 className="font-display text-[28px] font-semibold leading-tight tracking-[0.06em] text-[#3A352F] sm:text-[32px]">
              {eventData.childName}
            </h1>

            <div className="my-4">
              <OliveLilyDivider className="mx-auto h-6 w-full max-w-[230px]" />
            </div>

            <blockquote className="font-serif mx-auto max-w-[360px] text-[19px] italic leading-relaxed text-[#3A352F]">
              &ldquo;{eventData.bibleVerse}&rdquo;
            </blockquote>
            <p className="font-display mt-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8F6D2E]">
              — {eventData.bibleRef}
            </p>
          </div>
        </header>

        {/* Mensaje, Padres y Padrinos */}
        <section className="sacred-card animate-fade-in-up-delay-1 rounded-[24px] px-6 py-7 text-center">
          <div className="mb-3 flex justify-center">
            <BaptismalShell className="h-12 w-12" />
          </div>

          <p className="text-[15px] leading-relaxed text-[#6E655A]">
            {eventData.invitationIntro}
          </p>

          <div className="gold-rule my-5" />

          <div className="space-y-5">
            <div>
              <p className="font-display text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8F6D2E]">
                Con la bendición de sus padres
              </p>
              <p className="font-serif mt-1.5 text-[23px] font-medium leading-snug text-[#3A352F]">
                {eventData.parents}
              </p>
            </div>

            <div className="mx-auto h-px w-16 bg-[#D8C292]/80" />

            <div>
              <p className="font-display text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8F6D2E]">
                Y sus padrinos
              </p>
              <p className="font-serif mt-1.5 text-[23px] font-medium leading-snug text-[#3A352F]">
                {eventData.godparents}
              </p>
            </div>
          </div>
        </section>

        {/* Cuenta regresiva */}
        <div className="animate-fade-in-up-delay-2">
          <Countdown eventDateISO={eventData.eventDateISO} />
        </div>

        {/* Ubicaciones y descarga .ics */}
        <div className="animate-fade-in-up-delay-3">
          <LocationCards eventData={eventData} />
        </div>

        {/* Formulario RSVP */}
        <RsvpForm
          eventData={eventData}
          familyParam={familyParam}
          maxParam={maxParam}
        />

        {/* Pie litúrgico (sin enlaces de administración) */}
        <footer className="px-4 pt-2 pb-6 text-center">
          <LiturgicalCross className="mx-auto mb-3 h-7 w-5 opacity-80" />
          <p className="font-serif text-[19px] italic text-[#6E655A]">
            Tu presencia y tus oraciones son nuestro mejor regalo.
          </p>
          <p className="font-display mt-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8F6D2E]/80">
            {eventData.childName}
          </p>
        </footer>
      </main>

      <AudioToggle />
    </div>
  );
}
