function escapeIcsText(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function toIcsUtcString(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}` +
    `${pad(date.getUTCSeconds())}Z`
  );
}

/**
 * Construye el contenido de un archivo RFC 5545 (.ics) válido para iOS, Android y Desktop.
 */
export function generateIcsContent(data) {
  const startDate = new Date(data.eventDateISO);
  if (Number.isNaN(startDate.getTime())) {
    throw new Error('La fecha del evento (eventDateISO) no es válida.');
  }

  const durationHours = Number(data.eventDurationHours) > 0 ? Number(data.eventDurationHours) : 4;
  const endDate = new Date(startDate.getTime() + durationHours * 60 * 60 * 1000);
  const now = new Date();

  const summary = `Bautizo de ${data.childName}`;
  const locationParts = [data.ceremony?.place, data.ceremony?.address].filter(Boolean);
  const location = locationParts.join(', ');

  const descriptionLines = [
    data.sacramentLabel || 'Sacramento del Bautismo',
    `Ceremonia: ${data.ceremony?.title || 'Misa de Bautismo'} — ${data.ceremony?.timeLabel || ''}`,
    `Lugar: ${data.ceremony?.place || ''} (${data.ceremony?.address || ''})`,
  ];

  if (data.reception?.enabled) {
    descriptionLines.push(
      '',
      `${data.reception.title || 'Recepción'} — ${data.reception.timeLabel || ''}`,
      `Lugar: ${data.reception.place || ''} (${data.reception.address || ''})`
    );
  }

  if (data.dressCode) {
    descriptionLines.push('', `Código de vestimenta: ${data.dressCode}`);
  }

  const uid = `bautizo-${startDate.getTime()}@miniapp-bautizo.local`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Miniapp Bautizo//Invitacion Digital//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${toIcsUtcString(now)}`,
    `DTSTART:${toIcsUtcString(startDate)}`,
    `DTEND:${toIcsUtcString(endDate)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(descriptionLines.join('\n'))}`,
    `LOCATION:${escapeIcsText(location)}`,
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(`Recordatorio: ${summary}`)}`,
    'TRIGGER:-PT2H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return `${lines.join('\r\n')}\r\n`;
}

/**
 * Genera y descarga el archivo .ics en el navegador.
 */
export function downloadIcsFile(data) {
  const icsContent = generateIcsContent(data);
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = data.calendarFileName || 'bautizo-invitacion.ics';
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);
}
