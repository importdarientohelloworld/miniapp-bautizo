import { useState } from 'react';
import { ArrowLeft, Loader2, Lock } from 'lucide-react';
import { adminListRsvps } from '../../lib/supabase';
import { LiturgicalCross } from '../SacredArt';

export const ADMIN_PIN_STORAGE_KEY = 'bautizo_admin_pin';

export function PinGate({ onAuthenticated }) {
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    const cleaned = pin.trim();
    if (!cleaned) {
      setErrorMsg('Ingresa el PIN numérico.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const rows = await adminListRsvps(cleaned);
      try {
        window.sessionStorage.setItem(ADMIN_PIN_STORAGE_KEY, cleaned);
      } catch {
        // Ignorar si sessionStorage no está disponible
      }
      onAuthenticated(cleaned, rows);
    } catch (error) {
      setErrorMsg(error?.message || 'PIN incorrecto.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-[#FDFBF7] px-4 py-10 flex items-center justify-center">
      <div className="w-full max-w-[400px] animate-fade-in-up">
        <div className="sacred-card rounded-[26px] p-7 text-center">
          <div className="mb-3 flex justify-center">
            <LiturgicalCross className="h-8 w-6" />
          </div>

          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#D8C292] bg-[#FDFBF7] text-[#8F6D2E]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>

          <h1 className="font-display text-[19px] font-semibold tracking-[0.14em] text-[#3A352F] uppercase">
            Panel de Gestión
          </h1>
          <p className="mt-1.5 text-sm text-[#6E655A]">
            Ingresa tu PIN numérico para consultar las confirmaciones y generar enlaces.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-pin" className="sr-only">
                PIN de administración
              </label>
              <input
                id="admin-pin"
                type="password"
                inputMode="numeric"
                autoComplete="current-password"
                pattern="[0-9]*"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value.replace(/[^\d]/g, ''));
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="••••"
                maxLength={12}
                className="w-full min-h-[52px] rounded-2xl border border-[#D8C292] bg-[#FDFBF7] px-4 text-center font-display text-2xl tracking-[0.4em] text-[#3A352F] placeholder:text-[#6E655A]/40 focus:border-[#8F6D2E] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#D8C292]/40"
                autoFocus
              />
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="rounded-xl border border-[#B85A4A]/35 bg-[#FDF2F0] px-3.5 py-2 text-xs font-medium text-[#8F3A2C]"
              >
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#8F6D2E] bg-gradient-to-b from-[#C49E57] to-[#9E7A35] px-6 py-3 font-display text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-[0_10px_20px_-10px_rgba(143,109,46,0.65)] transition-all hover:brightness-105 disabled:cursor-wait disabled:opacity-75"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Validando...
                </>
              ) : (
                'Ingresar'
              )}
            </button>
          </form>

          <a
            href="#/"
            className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#6E655A] hover:text-[#8F6D2E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Volver a la invitación
          </a>
        </div>
      </div>
    </div>
  );
}
