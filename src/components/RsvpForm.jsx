import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Heart,
  Loader2,
  MessageCircle,
  Minus,
  PencilLine,
  Plus,
  Users,
  XCircle,
} from 'lucide-react';
import { submitRsvp } from '../lib/supabase';

const STORAGE_KEY = 'bautizo_rsvp_v1';

function createGuestId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const r = (Math.random() * 16) | 0;
    const v = char === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function readStoredState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.guestId === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage puede estar deshabilitado en modo privado estricto
  }
}

function CounterControl({ label, subtitle, value, onDecrement, onIncrement, canDecrement, canIncrement }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-[#D8C292]/75 bg-[#FDFBF7] px-4 py-3">
      <div>
        <p className="text-sm font-bold text-[#3A352F]">{label}</p>
        {subtitle && <p className="text-xs text-[#6E655A]">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onDecrement}
          disabled={!canDecrement}
          aria-label={`Disminuir ${label}`}
          className="flex h-11 w-11 min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-[#D8C292] bg-[#FFFFFF] text-[#8F6D2E] transition-all hover:bg-[#F4EDE0]/60 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="font-display w-7 text-center text-lg font-semibold tabular-nums text-[#3A352F]">
          {value}
        </span>
        <button
          type="button"
          onClick={onIncrement}
          disabled={!canIncrement}
          aria-label={`Aumentar ${label}`}
          className="flex h-11 w-11 min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-[#B8924A] bg-[#FFFFFF] text-[#8F6D2E] transition-all hover:bg-[#F4EDE0]/60 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function RsvpForm({ eventData, familyParam, maxParam }) {
  const initialStored = useMemo(() => readStoredState(), []);
  const [guestId] = useState(() => initialStored?.guestId || createGuestId());
  const [savedRsvp, setSavedRsvp] = useState(() => initialStored?.summary || null);
  const [isEditing, setIsEditing] = useState(() => !initialStored?.summary);

  const effectiveMax = maxParam || savedRsvp?.max_guests || null;

  const [attending, setAttending] = useState(() =>
    typeof savedRsvp?.attending === 'boolean' ? savedRsvp.attending : true
  );
  const [familyName, setFamilyName] = useState(
    () => savedRsvp?.family_name || familyParam || ''
  );
  const [adults, setAdults] = useState(() => {
    if (typeof savedRsvp?.adults === 'number') {
      return savedRsvp.adults;
    }
    return 1;
  });
  const [children, setChildren] = useState(() =>
    typeof savedRsvp?.children === 'number' ? savedRsvp.children : 0
  );
  const [message, setMessage] = useState(() => savedRsvp?.message || '');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const totalGuests = attending ? adults + children : 0;
  const maxReached = effectiveMax != null && adults + children >= effectiveMax;

  const handleSelectAttending = (nextValue) => {
    setAttending(nextValue);
    setErrorMsg('');
    if (nextValue && adults + children === 0) {
      setAdults(1);
      setChildren(0);
    }
  };

  const handleAdjustAdults = (delta) => {
    setErrorMsg('');
    setAdults((prev) => {
      const next = prev + delta;
      if (next < 0) return 0;
      if (effectiveMax != null && next + children > effectiveMax) return prev;
      return next;
    });
  };

  const handleAdjustChildren = (delta) => {
    setErrorMsg('');
    setChildren((prev) => {
      const next = prev + delta;
      if (next < 0) return 0;
      if (effectiveMax != null && adults + next > effectiveMax) return prev;
      return next;
    });
  };

  const handleStartEdit = () => {
    if (savedRsvp) {
      setAttending(Boolean(savedRsvp.attending));
      setFamilyName(savedRsvp.family_name || familyParam || '');
      if (savedRsvp.attending) {
        setAdults(Number(savedRsvp.adults) || 1);
        setChildren(Number(savedRsvp.children) || 0);
      } else {
        setAdults(1);
        setChildren(0);
      }
      setMessage(savedRsvp.message || '');
    }
    setErrorMsg('');
    setIsEditing(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMsg('');

    const trimmedName = familyName.trim();
    if (!trimmedName) {
      setErrorMsg('Por favor ingresa tu nombre o el nombre de tu familia.');
      return;
    }

    if (attending && adults + children < 1) {
      setErrorMsg('Indica al menos 1 persona (adulto o niño) para confirmar asistencia.');
      return;
    }

    if (attending && effectiveMax != null && adults + children > effectiveMax) {
      setErrorMsg(
        `Tu cupo reservado es de hasta ${effectiveMax} ${effectiveMax === 1 ? 'persona' : 'personas'}.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const serverRow = await submitRsvp({
        guestId,
        familyName: trimmedName,
        attending,
        adults: attending ? adults : 0,
        children: attending ? children : 0,
        maxGuests: effectiveMax,
        message: message.trim() || null,
      });

      const summary = {
        family_name: serverRow?.family_name ?? trimmedName,
        attending: serverRow?.attending ?? attending,
        adults: serverRow?.adults ?? (attending ? adults : 0),
        children: serverRow?.children ?? (attending ? children : 0),
        total_guests: serverRow?.total_guests ?? (attending ? adults + children : 0),
        max_guests: serverRow?.max_guests ?? effectiveMax,
        message: serverRow?.message ?? (message.trim() || null),
        updated_at: serverRow?.updated_at ?? new Date().toISOString(),
      };

      writeStoredState({ guestId, summary });
      setSavedRsvp(summary);
      setIsEditing(false);
    } catch (error) {
      setErrorMsg(error?.message || 'Ocurrió un error al enviar tu confirmación.');
    } finally {
      setSubmitting(false);
    }
  };

  const cleanWhatsappNumber = String(eventData.whatsappNumber || '').replace(/\D/g, '');
  const whatsappText = eventData.buildRsvpBackupMessage({
    familyName: savedRsvp && !isEditing ? savedRsvp.family_name : familyName,
    attending: savedRsvp && !isEditing ? savedRsvp.attending : attending,
    adults: savedRsvp && !isEditing ? savedRsvp.adults : adults,
    children: savedRsvp && !isEditing ? savedRsvp.children : children,
    message: savedRsvp && !isEditing ? savedRsvp.message : message,
  });
  const whatsappHref = cleanWhatsappNumber
    ? `https://wa.me/${cleanWhatsappNumber}?text=${encodeURIComponent(whatsappText)}`
    : `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;

  return (
    <section id="rsvp" className="sacred-card rounded-[24px] p-5 sm:p-6">
      <div className="mb-5 text-center">
        <p className="font-display text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8F6D2E]">
          Confirmación
        </p>
        <h2 className="font-serif mt-1 text-[28px] font-medium text-[#3A352F]">
          Confirmar Asistencia
        </h2>
        <p className="mt-1 text-sm text-[#6E655A]">
          Será una gran alegría contar con tu presencia y tus oraciones.
        </p>
      </div>

      {/* Estado confirmado (resumen guardado en localStorage) */}
      {!isEditing && savedRsvp ? (
        <div className="animate-fade-in-up text-center">
          <div className="rounded-2xl border border-[#D8C292] bg-[#FDFBF7] px-5 py-6">
            {savedRsvp.attending ? (
              <>
                <CheckCircle2
                  className="mx-auto mb-3 h-11 w-11 text-[#8F6D2E]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <p className="font-serif text-[23px] font-semibold leading-snug text-[#3A352F]">
                  Confirmaste asistencia para {savedRsvp.total_guests}{' '}
                  {savedRsvp.total_guests === 1 ? 'persona' : 'personas'}
                </p>
                <p className="mt-2 text-sm text-[#6E655A]">
                  <strong className="text-[#3A352F]">{savedRsvp.family_name}</strong> ·{' '}
                  {savedRsvp.adults} {savedRsvp.adults === 1 ? 'adulto' : 'adultos'}
                  {savedRsvp.children > 0
                    ? ` y ${savedRsvp.children} ${savedRsvp.children === 1 ? 'niño' : 'niños'}`
                    : ''}
                </p>
              </>
            ) : (
              <>
                <Heart
                  className="mx-auto mb-3 h-10 w-10 text-[#B8924A]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <p className="font-serif text-[22px] font-semibold leading-snug text-[#3A352F]">
                  Registramos que no podrás asistir
                </p>
                <p className="mt-2 text-sm text-[#6E655A]">
                  Gracias por avisarnos, <strong className="text-[#3A352F]">{savedRsvp.family_name}</strong>. ¡Los llevamos en nuestras oraciones!
                </p>
              </>
            )}

            {savedRsvp.message && (
              <blockquote className="mt-4 rounded-xl border border-[#D8C292]/60 bg-[#FFFFFF] px-4 py-3 font-serif text-[17px] italic text-[#6E655A]">
                &ldquo;{savedRsvp.message}&rdquo;
              </blockquote>
            )}

            <button
              type="button"
              onClick={handleStartEdit}
              className="mt-5 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#B8924A] bg-[#FFFFFF] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#8F6D2E] transition-colors hover:bg-[#F4EDE0]/50"
            >
              <PencilLine className="h-4 w-4" aria-hidden="true" />
              Modificar mi confirmación
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Selector visual de asistencia */}
          <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="¿Podrás asistir?">
            <button
              type="button"
              role="radio"
              aria-checked={attending}
              onClick={() => handleSelectAttending(true)}
              className={`flex min-h-[60px] cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border px-3 py-3 text-center text-xs font-bold uppercase tracking-[0.12em] transition-all ${
                attending
                  ? 'border-[#8F6D2E] bg-gradient-to-b from-[#C49E57] to-[#9E7A35] text-white shadow-[0_8px_18px_-10px_rgba(143,109,46,0.7)]'
                  : 'border-[#D8C292] bg-[#FFFFFF] text-[#6E655A] hover:bg-[#FDFBF7]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Sí, asistiremos</span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={!attending}
              onClick={() => handleSelectAttending(false)}
              className={`flex min-h-[60px] cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border px-3 py-3 text-center text-xs font-bold uppercase tracking-[0.12em] transition-all ${
                !attending
                  ? 'border-[#6E655A] bg-[#3A352F] text-white shadow-[0_8px_18px_-10px_rgba(58,53,47,0.45)]'
                  : 'border-[#D8C292] bg-[#FFFFFF] text-[#6E655A] hover:bg-[#FDFBF7]'
              }`}
            >
              <XCircle className="h-4 w-4" aria-hidden="true" />
              <span>No podremos asistir</span>
            </button>
          </div>

          {/* Nombre o familia */}
          <div>
            <label
              htmlFor="rsvp-family-name"
              className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-[#8F6D2E]"
            >
              Nombre o Familia
            </label>
            <input
              id="rsvp-family-name"
              type="text"
              required
              maxLength={120}
              value={familyName}
              onChange={(e) => {
                setFamilyName(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Ej. Familia Pérez Gómez"
              className="w-full min-h-[48px] rounded-xl border border-[#D8C292] bg-[#FDFBF7] px-4 py-3 text-[15px] text-[#3A352F] placeholder:text-[#6E655A]/55 focus:border-[#8F6D2E] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#D8C292]/40"
            />
          </div>

          {/* Contadores si asiste */}
          {attending && (
            <div className="space-y-2.5">
              {effectiveMax != null && (
                <div className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D8C292]/70 bg-[#F4EDE0]/45 px-3 py-2 text-xs font-semibold text-[#8F6D2E]">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    Cupo reservado: hasta {effectiveMax}{' '}
                    {effectiveMax === 1 ? 'persona' : 'personas'}
                  </span>
                </div>
              )}

              <CounterControl
                label="Adultos"
                subtitle="Mayores de 12 años"
                value={adults}
                onDecrement={() => handleAdjustAdults(-1)}
                onIncrement={() => handleAdjustAdults(1)}
                canDecrement={adults > 0 && adults + children > 1}
                canIncrement={!maxReached}
              />

              <CounterControl
                label="Niños"
                subtitle="Menores de 12 años"
                value={children}
                onDecrement={() => handleAdjustChildren(-1)}
                onIncrement={() => handleAdjustChildren(1)}
                canDecrement={children > 0 && adults + children > 1}
                canIncrement={!maxReached}
              />

              <div className="flex items-center justify-between px-2 pt-1 text-sm">
                <span className="font-semibold text-[#6E655A]">Total de asistentes</span>
                <span className="font-display text-base font-bold tabular-nums text-[#8F6D2E]">
                  {totalGuests} {totalGuests === 1 ? 'persona' : 'personas'}
                  {effectiveMax != null ? ` / ${effectiveMax}` : ''}
                </span>
              </div>
            </div>
          )}

          {/* Mensaje o bendición */}
          <div>
            <label
              htmlFor="rsvp-message"
              className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-[#8F6D2E]"
            >
              Mensaje o bendición <span className="font-normal text-[#6E655A]">(opcional)</span>
            </label>
            <textarea
              id="rsvp-message"
              rows={3}
              maxLength={600}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Escribe unas palabras o una bendición para este día..."
              className="w-full resize-none rounded-xl border border-[#D8C292] bg-[#FDFBF7] px-4 py-3 text-[15px] text-[#3A352F] placeholder:text-[#6E655A]/55 focus:border-[#8F6D2E] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#D8C292]/40"
            />
          </div>

          {errorMsg && (
            <p
              role="alert"
              className="rounded-xl border border-[#B85A4A]/35 bg-[#FDF2F0] px-4 py-2.5 text-sm text-[#8F3A2C]"
            >
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#8F6D2E] bg-gradient-to-b from-[#C49E57] to-[#9E7A35] px-6 py-3.5 font-display text-[13px] font-semibold uppercase tracking-[0.18em] text-white shadow-[0_12px_24px_-12px_rgba(143,109,46,0.75)] transition-all hover:brightness-105 active:scale-[0.99] disabled:cursor-wait disabled:opacity-75"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Enviando...
              </>
            ) : savedRsvp ? (
              'Actualizar confirmación'
            ) : (
              'Enviar confirmación'
            )}
          </button>

          {savedRsvp && (
            <button
              type="button"
              onClick={() => {
                setErrorMsg('');
                setIsEditing(false);
              }}
              className="w-full cursor-pointer py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#6E655A] hover:text-[#3A352F]"
            >
              Cancelar edición
            </button>
          )}
        </form>
      )}

      {/* Respaldo discreto por WhatsApp */}
      <div className="gold-rule my-5" />

      <div className="text-center">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-[#D8C292] bg-[#FDFBF7] px-5 py-2 text-xs font-semibold tracking-[0.06em] text-[#6E655A] transition-colors hover:border-[#B8924A] hover:text-[#8F6D2E]"
        >
          <MessageCircle className="h-4 w-4 text-[#B8924A]" aria-hidden="true" />
          Confirmar por WhatsApp
        </a>
      </div>
    </section>
  );
}
