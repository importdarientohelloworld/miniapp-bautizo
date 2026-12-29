import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  HeroSacredArtwork,
  LiturgicalCross,
  OliveLilyDivider,
  WaxSealEmblem,
} from './SacredArt';

export function EnvelopeIntro({ eventData, familyParam, maxParam, onOpen }) {
  const [isOpening, setIsOpening] = useState(false);

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    window.setTimeout(() => {
      onOpen();
    }, 480);
  };

  return (
    <div
      className={`min-h-dvh w-full bg-[#FDFBF7] px-4 py-8 flex items-center justify-center ${
        isOpening ? 'animate-envelope-out pointer-events-none' : ''
      }`}
    >
      <div className="w-full max-w-[480px] animate-fade-in-up">
        <div className="sacred-card relative overflow-hidden rounded-[28px] p-2.5">
          {/* Marco interior fino */}
          <div className="relative rounded-[22px] border border-[#D8C292]/65 bg-gradient-to-b from-[#FFFFFF] via-[#FFFFFF] to-[#FDFBF7] px-6 py-8 text-center">
            {/* Cruz superior */}
            <div className="mb-3 flex justify-center">
              <LiturgicalCross className="h-9 w-7 animate-gentle-float" />
            </div>

            <p className="font-display text-[11px] font-medium uppercase tracking-[0.26em] text-[#8F6D2E]">
              {eventData.sacramentLabel}
            </p>

            {/* Ilustración principal */}
            <div className="my-5">
              <HeroSacredArtwork alt={`Ilustración de bautizo de ${eventData.childName}`} />
            </div>

            <p className="font-serif text-[17px] italic leading-relaxed text-[#6E655A]">
              {eventData.coverSubtitle}
            </p>

            <h1 className="font-display mt-2 text-[26px] font-semibold tracking-[0.06em] text-[#3A352F] sm:text-[30px]">
              {eventData.childName}
            </h1>

            <div className="my-4">
              <OliveLilyDivider className="mx-auto h-6 w-full max-w-[230px]" />
            </div>

            {/* Saludo personalizado por URL (?familia= & ?max=) */}
            {familyParam && (
              <div className="mb-5 rounded-2xl border border-[#D8C292]/70 bg-[#FDFBF7] px-4 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8F6D2E]">
                  Con cariño para
                </p>
                <p className="font-serif mt-0.5 text-[22px] font-semibold text-[#3A352F]">
                  {familyParam}
                </p>
                {maxParam && (
                  <p className="mt-1 text-xs text-[#6E655A]">
                    Cupo reservado: hasta {maxParam}{' '}
                    {maxParam === 1 ? 'persona' : 'personas'}
                  </p>
                )}
              </div>
            )}

            {!familyParam && maxParam && (
              <p className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-[#D8C292]/75 bg-[#FDFBF7] px-3.5 py-1 text-xs font-medium text-[#8F6D2E]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Cupo reservado: hasta {maxParam} {maxParam === 1 ? 'persona' : 'personas'}
              </p>
            )}

            {/* Sello dorado central */}
            <div className="my-4 flex flex-col items-center">
              <WaxSealEmblem className="h-[68px] w-[68px] animate-soft-pulse-gold" />
            </div>

            {/* Botón de apertura */}
            <div className="mt-5">
              <button
                type="button"
                onClick={handleOpen}
                className="group relative inline-flex w-full min-h-[52px] cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[#8F6D2E] bg-gradient-to-b from-[#C49E57] to-[#9E7A35] px-7 py-3.5 font-display text-[13px] font-semibold uppercase tracking-[0.2em] text-white shadow-[0_12px_24px_-12px_rgba(143,109,46,0.75)] transition-all duration-300 hover:brightness-105 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F6D2E]"
              >
                Abrir Invitación
              </button>
            </div>

            <p className="mt-4 text-[11px] tracking-[0.12em] text-[#6E655A]/80 uppercase">
              Toca para ver todos los detalles
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
