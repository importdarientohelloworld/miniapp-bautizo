import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Loader2, LogOut } from 'lucide-react';
import { eventData } from '../config/eventData';
import { adminDeleteRsvp, adminListRsvps } from '../lib/supabase';
import { LinkGenerator } from '../components/admin/LinkGenerator';
import { ADMIN_PIN_STORAGE_KEY, PinGate } from '../components/admin/PinGate';
import { RsvpTable } from '../components/admin/RsvpTable';
import { StatsBar } from '../components/admin/StatsBar';
import { LiturgicalCross } from '../components/SacredArt';

function readStoredPin() {
  try {
    return window.sessionStorage.getItem(ADMIN_PIN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function AdminPage() {
  const [pin, setPin] = useState('');
  const [rows, setRows] = useState([]);
  const [restoring, setRestoring] = useState(() => Boolean(readStoredPin()));
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Restaurar sesión desde sessionStorage validando el PIN contra Supabase
  useEffect(() => {
    const savedPin = readStoredPin();
    if (!savedPin) {
      setRestoring(false);
      return;
    }

    let cancelled = false;
    async function restoreSession() {
      try {
        const data = await adminListRsvps(savedPin);
        if (cancelled) return;
        setPin(savedPin);
        setRows(data);
      } catch {
        if (cancelled) return;
        try {
          window.sessionStorage.removeItem(ADMIN_PIN_STORAGE_KEY);
        } catch {
          // Ignorar
        }
        setPin('');
        setRows([]);
      } finally {
        if (!cancelled) setRestoring(false);
      }
    }

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAuthenticated = useCallback((validPin, initialRows) => {
    setPin(validPin);
    setRows(initialRows);
    setErrorMsg('');
  }, []);

  const handleRefresh = useCallback(async () => {
    if (!pin) return;
    setRefreshing(true);
    setErrorMsg('');
    try {
      const data = await adminListRsvps(pin);
      setRows(data);
    } catch (error) {
      setErrorMsg(error?.message || 'No se pudo actualizar la lista.');
    } finally {
      setRefreshing(false);
    }
  }, [pin]);

  const handleDelete = useCallback(
    async (id) => {
      if (!pin) return;
      await adminDeleteRsvp(pin, id);
      setRows((prev) => prev.filter((item) => item.id !== id));
    },
    [pin]
  );

  const handleLogout = () => {
    try {
      window.sessionStorage.removeItem(ADMIN_PIN_STORAGE_KEY);
    } catch {
      // Ignorar
    }
    setPin('');
    setRows([]);
    setErrorMsg('');
  };

  if (restoring) {
    return (
      <div className="flex min-h-dvh w-full items-center justify-center bg-[#FDFBF7] px-4">
        <div className="flex flex-col items-center gap-3 text-[#8F6D2E]">
          <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
          <p className="font-display text-xs uppercase tracking-[0.2em]">
            Verificando sesión...
          </p>
        </div>
      </div>
    );
  }

  if (!pin) {
    return <PinGate onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-dvh w-full bg-[#FDFBF7] px-4 py-6 pb-16 sm:py-8">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        {/* Cabecera del Panel Admin */}
        <header className="sacred-card flex flex-col gap-4 rounded-[24px] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D8C292] bg-[#FDFBF7]">
              <LiturgicalCross className="h-6 w-4" />
            </div>
            <div>
              <p className="font-display text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8F6D2E]">
                Panel de Administración
              </p>
              <h1 className="font-serif text-[24px] font-semibold leading-tight text-[#3A352F]">
                Bautizo de {eventData.childName}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="#/"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#D8C292] bg-[#FFFFFF] px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#6E655A] hover:border-[#B8924A] hover:text-[#8F6D2E]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Ver invitación
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#DFC9C4] bg-[#FFFFFF] px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#8F3A2C] hover:bg-[#FDF2F0]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Cerrar sesión
            </button>
          </div>
        </header>

        {errorMsg && (
          <p
            role="alert"
            className="rounded-2xl border border-[#B85A4A]/35 bg-[#FDF2F0] px-4 py-3 text-sm text-[#8F3A2C]"
          >
            {errorMsg}
          </p>
        )}

        <StatsBar rows={rows} refreshing={refreshing} onRefresh={handleRefresh} />

        <LinkGenerator />

        <RsvpTable rows={rows} onDelete={handleDelete} />
      </div>
    </div>
  );
}
