import { useMemo, useState } from 'react';
import { Check, Copy, Link2, MessageCircle } from 'lucide-react';
import { eventData } from '../../config/eventData';

export function LinkGenerator() {
  const [familyName, setFamilyName] = useState('');
  const [maxGuests, setMaxGuests] = useState('');
  const [copied, setCopied] = useState(false);

  const generatedUrl = useMemo(() => {
    const params = new URLSearchParams();
    const cleanedFamily = familyName.trim();
    if (cleanedFamily) {
      params.set('familia', cleanedFamily);
    }
    const parsedMax = Number.parseInt(maxGuests, 10);
    if (Number.isFinite(parsedMax) && parsedMax > 0) {
      params.set('max', String(parsedMax));
    }
    const qs = params.toString();
    return `${window.location.origin}/${qs ? `?${qs}` : ''}`;
  }, [familyName, maxGuests]);

  const parsedMaxOrNull = useMemo(() => {
    const parsed = Number.parseInt(maxGuests, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }, [maxGuests]);

  const whatsappHref = useMemo(() => {
    const text = eventData.buildShareMessage({
      familyName: familyName.trim(),
      link: generatedUrl,
      maxGuests: parsedMaxOrNull,
    });
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [familyName, generatedUrl, parsedMaxOrNull]);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(generatedUrl);
      } else {
        const temp = document.createElement('textarea');
        temp.value = generatedUrl;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="sacred-card rounded-[24px] p-5">
      <div className="mb-4 flex items-center gap-2 text-[#8F6D2E]">
        <Link2 className="h-4 w-4" aria-hidden="true" />
        <h2 className="font-display text-[15px] font-semibold uppercase tracking-[0.16em]">
          Generador de Enlaces Personalizados
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label
            htmlFor="gen-family-name"
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[#8F6D2E]"
          >
            Nombre de la familia
          </label>
          <input
            id="gen-family-name"
            type="text"
            value={familyName}
            onChange={(e) => setFamilyName(e.target.value)}
            placeholder="Ej. Familia Rodríguez"
            className="w-full min-h-[44px] rounded-xl border border-[#D8C292] bg-[#FDFBF7] px-3.5 py-2.5 text-sm text-[#3A352F] placeholder:text-[#6E655A]/55 focus:border-[#8F6D2E] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="gen-max-guests"
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[#8F6D2E]"
          >
            Cupo máximo (opcional)
          </label>
          <input
            id="gen-max-guests"
            type="number"
            min={1}
            max={50}
            inputMode="numeric"
            value={maxGuests}
            onChange={(e) => setMaxGuests(e.target.value)}
            placeholder="Ej. 4"
            className="w-full min-h-[44px] rounded-xl border border-[#D8C292] bg-[#FDFBF7] px-3.5 py-2.5 text-sm text-[#3A352F] placeholder:text-[#6E655A]/55 focus:border-[#8F6D2E] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-[#D8C292]/75 bg-[#FDFBF7] px-3.5 py-2.5">
        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8F6D2E]">
          Enlace listo para compartir
        </p>
        <p className="break-all font-mono text-xs text-[#3A352F]">{generatedUrl}</p>
      </div>

      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#B8924A] bg-[#FFFFFF] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#8F6D2E] transition-colors hover:bg-[#FDFBF7]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-[#4C683D]" aria-hidden="true" />
              Enlace copiado
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copiar enlace
            </>
          )}
        </button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border border-[#8F6D2E] bg-gradient-to-b from-[#C49E57] to-[#9E7A35] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white transition-all hover:brightness-105"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Enviar por WhatsApp
        </a>
      </div>
    </section>
  );
}
