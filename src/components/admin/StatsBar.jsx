import { useMemo } from 'react';
import {
  CheckCircle2,
  Download,
  RefreshCw,
  Users,
  XCircle,
} from 'lucide-react';

function sanitizeCsvCell(value) {
  let str = String(value ?? '');
  // Neutraliza inyección de fórmulas en Excel / Google Sheets
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatDateForCsv(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('es-ES');
}

function exportRsvpsToCsv(rows) {
  const headers = [
    'Familia',
    'Estado',
    'Adultos',
    'Niños',
    'Total',
    'Cupo Máximo',
    'Mensaje',
    'Actualizado',
  ];

  const lines = [headers.map(sanitizeCsvCell).join(',')];

  for (const row of rows) {
    const line = [
      row.family_name || '',
      row.attending ? 'Asiste' : 'No asiste',
      row.attending ? row.adults ?? 0 : 0,
      row.attending ? row.children ?? 0 : 0,
      row.attending ? (row.total_guests ?? (row.adults ?? 0) + (row.children ?? 0)) : 0,
      row.max_guests ?? '',
      row.message || '',
      formatDateForCsv(row.updated_at || row.created_at),
    ];
    lines.push(line.map(sanitizeCsvCell).join(','));
  }

  const bom = '\uFEFF';
  const blob = new Blob([bom + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().slice(0, 10);

  const link = document.createElement('a');
  link.href = url;
  link.download = `rsvps-bautizo-${stamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);
}

export function StatsBar({ rows, refreshing, onRefresh }) {
  const stats = useMemo(() => {
    let totalAdults = 0;
    let totalChildren = 0;
    let attendingFamilies = 0;
    let decliningFamilies = 0;

    for (const row of rows) {
      if (row.attending) {
        attendingFamilies += 1;
        totalAdults += Number(row.adults) || 0;
        totalChildren += Number(row.children) || 0;
      } else {
        decliningFamilies += 1;
      }
    }

    return {
      totalGuests: totalAdults + totalChildren,
      totalAdults,
      totalChildren,
      attendingFamilies,
      decliningFamilies,
    };
  }, [rows]);

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sacred-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-[#8F6D2E]">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em]">
              Confirmados
            </span>
            <Users className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="font-display mt-2 text-3xl font-semibold tabular-nums text-[#3A352F]">
            {stats.totalGuests}
          </p>
          <p className="mt-1 text-xs text-[#6E655A]">
            {stats.totalAdults} {stats.totalAdults === 1 ? 'adulto' : 'adultos'} ·{' '}
            {stats.totalChildren} {stats.totalChildren === 1 ? 'niño' : 'niños'}
          </p>
        </div>

        <div className="sacred-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-[#5D7A4C]">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em]">
              Familias que asisten
            </span>
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="font-display mt-2 text-3xl font-semibold tabular-nums text-[#3A352F]">
            {stats.attendingFamilies}
          </p>
          <p className="mt-1 text-xs text-[#6E655A]">
            De {rows.length} {rows.length === 1 ? 'respuesta' : 'respuestas'} registradas
          </p>
        </div>

        <div className="sacred-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-[#8F6D5C]">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em]">
              No asisten
            </span>
            <XCircle className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="font-display mt-2 text-3xl font-semibold tabular-nums text-[#3A352F]">
            {stats.decliningFamilies}
          </p>
          <p className="mt-1 text-xs text-[#6E655A]">
            {stats.decliningFamilies === 1 ? 'Familia declinó' : 'Familias declinaron'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[#D8C292] bg-[#FFFFFF] px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#8F6D2E] transition-colors hover:bg-[#FDFBF7] disabled:opacity-60"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          Actualizar
        </button>

        <button
          type="button"
          onClick={() => exportRsvpsToCsv(rows)}
          disabled={rows.length === 0}
          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[#8F6D2E] bg-gradient-to-b from-[#C49E57] to-[#9E7A35] px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-white transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Exportar CSV
        </button>
      </div>
    </section>
  );
}
