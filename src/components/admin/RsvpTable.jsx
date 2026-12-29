import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Loader2,
  MessageSquareQuote,
  Search,
  Trash2,
} from 'lucide-react';

function formatRelativeDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  try {
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return date.toLocaleDateString('es-ES');
  }
}

export function RsvpTable({ rows, onDelete }) {
  const [filter, setFilter] = useState('all'); // 'all' | 'attending' | 'declining'
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (filter === 'attending' && !row.attending) return false;
      if (filter === 'declining' && row.attending) return false;
      if (!q) return true;
      const nameMatch = (row.family_name || '').toLowerCase().includes(q);
      const msgMatch = (row.message || '').toLowerCase().includes(q);
      return nameMatch || msgMatch;
    });
  }, [rows, filter, query]);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeletingId(pendingDelete.id);
    setDeleteError('');
    try {
      await onDelete(pendingDelete.id);
      setPendingDelete(null);
    } catch (error) {
      setDeleteError(error?.message || 'No se pudo eliminar el registro.');
    } finally {
      setDeletingId(null);
    }
  };

  const filterButtons = [
    { id: 'all', label: `Todos (${rows.length})` },
    {
      id: 'attending',
      label: `Asisten (${rows.filter((r) => r.attending).length})`,
    },
    {
      id: 'declining',
      label: `No asisten (${rows.filter((r) => !r.attending).length})`,
    },
  ];

  return (
    <section className="sacred-card rounded-[24px] p-5">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-[15px] font-semibold uppercase tracking-[0.16em] text-[#8F6D2E]">
            Lista de Confirmaciones
          </h2>
          <p className="text-xs text-[#6E655A]">
            Filtra por estado, busca por nombre y lee las bendiciones recibidas.
          </p>
        </div>

        {/* Buscador */}
        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#B8924A]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar familia o mensaje..."
            className="w-full min-h-[42px] rounded-full border border-[#D8C292] bg-[#FDFBF7] py-2 pr-4 pl-10 text-sm text-[#3A352F] placeholder:text-[#6E655A]/55 focus:border-[#8F6D2E] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>
      </div>

      {/* Filtros */}
      <div className="mb-4 flex flex-wrap gap-2">
        {filterButtons.map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => setFilter(btn.id)}
            className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-bold tracking-[0.06em] transition-colors ${
              filter === btn.id
                ? 'border-[#8F6D2E] bg-[#8F6D2E] text-white'
                : 'border-[#D8C292] bg-[#FDFBF7] text-[#6E655A] hover:border-[#B8924A] hover:text-[#8F6D2E]'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {filteredRows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8C292] bg-[#FDFBF7] px-5 py-10 text-center">
          <p className="font-serif text-[20px] text-[#6E655A]">
            {rows.length === 0
              ? 'Aún no hay confirmaciones registradas.'
              : 'No se encontraron resultados con ese filtro.'}
          </p>
        </div>
      ) : (
        <>
          {/* Vista escritorio: tabla */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#D8C292]/75 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8F6D2E]">
                  <th className="py-3 pr-3">Familia</th>
                  <th className="px-3 py-3">Estado</th>
                  <th className="px-3 py-3 text-center">Adultos</th>
                  <th className="px-3 py-3 text-center">Niños</th>
                  <th className="px-3 py-3 text-center">Total</th>
                  <th className="px-3 py-3">Mensaje</th>
                  <th className="px-3 py-3">Fecha</th>
                  <th className="py-3 pl-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8C292]/40">
                {filteredRows.map((row) => {
                  const total = row.attending
                    ? row.total_guests ?? (Number(row.adults) || 0) + (Number(row.children) || 0)
                    : 0;
                  return (
                    <tr key={row.id} className="align-top hover:bg-[#FDFBF7]/80">
                      <td className="py-3.5 pr-3">
                        <p className="font-semibold text-[#3A352F]">{row.family_name}</p>
                        {row.max_guests != null && (
                          <p className="text-[11px] text-[#6E655A]">
                            Cupo máx.: {row.max_guests}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] ${
                            row.attending
                              ? 'bg-[#EEF3EA] text-[#4C683D] border border-[#C6D6BC]'
                              : 'bg-[#F5EFED] text-[#7D4B41] border border-[#DFC9C4]'
                          }`}
                        >
                          {row.attending ? 'Asiste' : 'No asiste'}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-center tabular-nums text-[#3A352F]">
                        {row.attending ? row.adults ?? 0 : '—'}
                      </td>
                      <td className="px-3 py-3.5 text-center tabular-nums text-[#3A352F]">
                        {row.attending ? row.children ?? 0 : '—'}
                      </td>
                      <td className="px-3 py-3.5 text-center font-bold tabular-nums text-[#8F6D2E]">
                        {row.attending ? total : '0'}
                      </td>
                      <td className="max-w-[260px] px-3 py-3.5 text-xs leading-relaxed text-[#6E655A]">
                        {row.message ? (
                          <span className="italic">&ldquo;{row.message}&rdquo;</span>
                        ) : (
                          <span className="opacity-45">—</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-xs text-[#6E655A]">
                        {formatRelativeDate(row.updated_at || row.created_at)}
                      </td>
                      <td className="py-3.5 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError('');
                            setPendingDelete(row);
                          }}
                          aria-label={`Eliminar confirmación de ${row.family_name}`}
                          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#DFC9C4] bg-[#FFFFFF] text-[#8F3A2C] transition-colors hover:bg-[#FDF2F0]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Vista móvil: tarjetas */}
          <div className="space-y-3 md:hidden">
            {filteredRows.map((row) => {
              const total = row.attending
                ? row.total_guests ?? (Number(row.adults) || 0) + (Number(row.children) || 0)
                : 0;
              return (
                <article
                  key={row.id}
                  className="rounded-2xl border border-[#D8C292]/75 bg-[#FDFBF7] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-[#3A352F]">{row.family_name}</p>
                      <p className="text-[11px] text-[#6E655A]">
                        {formatRelativeDate(row.updated_at || row.created_at)}
                        {row.max_guests != null ? ` · Cupo: ${row.max_guests}` : ''}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ${
                        row.attending
                          ? 'bg-[#EEF3EA] text-[#4C683D] border border-[#C6D6BC]'
                          : 'bg-[#F5EFED] text-[#7D4B41] border border-[#DFC9C4]'
                      }`}
                    >
                      {row.attending ? 'Asiste' : 'No asiste'}
                    </span>
                  </div>

                  {row.attending && (
                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-[#3A352F]">
                      <span className="rounded-full border border-[#D8C292]/70 bg-[#FFFFFF] px-2.5 py-0.5">
                        Adultos: <strong>{row.adults ?? 0}</strong>
                      </span>
                      <span className="rounded-full border border-[#D8C292]/70 bg-[#FFFFFF] px-2.5 py-0.5">
                        Niños: <strong>{row.children ?? 0}</strong>
                      </span>
                      <span className="rounded-full border border-[#B8924A]/60 bg-[#FFFFFF] px-2.5 py-0.5 text-[#8F6D2E]">
                        Total: <strong>{total}</strong>
                      </span>
                    </div>
                  )}

                  {row.message && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#D8C292]/55 bg-[#FFFFFF] px-3 py-2 text-xs italic text-[#6E655A]">
                      <MessageSquareQuote
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B8924A]"
                        aria-hidden="true"
                      />
                      <span>{row.message}</span>
                    </div>
                  )}

                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError('');
                        setPendingDelete(row);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DFC9C4] bg-[#FFFFFF] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#8F3A2C] hover:bg-[#FDF2F0]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Eliminar
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* Modal de confirmación de eliminación */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3A352F]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="sacred-card w-full max-w-[380px] rounded-[24px] p-6 text-center">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#FDF2F0] text-[#8F3A2C]">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>

            <h3
              id="delete-modal-title"
              className="font-display text-base font-semibold uppercase tracking-[0.12em] text-[#3A352F]"
            >
              Eliminar confirmación
            </h3>
            <p className="mt-2 text-sm text-[#6E655A]">
              ¿Seguro que deseas eliminar el registro de{' '}
              <strong className="text-[#3A352F]">{pendingDelete.family_name}</strong>? Esta
              acción no se puede deshacer.
            </p>

            {deleteError && (
              <p className="mt-3 rounded-xl border border-[#B85A4A]/35 bg-[#FDF2F0] px-3 py-2 text-xs text-[#8F3A2C]">
                {deleteError}
              </p>
            )}

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                disabled={Boolean(deletingId)}
                className="min-h-[44px] flex-1 cursor-pointer rounded-full border border-[#D8C292] bg-[#FFFFFF] px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#6E655A] hover:bg-[#FDFBF7]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={Boolean(deletingId)}
                className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#8F3A2C] px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-white hover:brightness-110 disabled:opacity-70"
              >
                {deletingId ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    Borrando...
                  </>
                ) : (
                  'Eliminar'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
