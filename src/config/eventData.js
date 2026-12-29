// Archivo único de configuración para editar los datos del bautizo.
export const eventData = {
  sacramentLabel: 'Sacramento del Bautismo',
  coverSubtitle: 'Con la bendición de Dios, te invitamos a celebrar',
  invitationIntro:
    'Con el corazón lleno de fe y gratitud, te invitamos a acompañarnos en este día tan especial en el que nuestro hijo recibe la gracia del Santo Bautismo.',

  childName: '[NOMBRE DEL BAUTIZADO]',
  parents: '[NOMBRE PAPÁ] y [NOMBRE MAMÁ]',
  godparents: '[NOMBRE PADRINO] y [NOMBRE MADRINA]',

  // Formato ISO 8601 con zona horaria (ej. Bolivia: -04:00)
  eventDateISO: '2027-02-14T11:00:00-04:00',
  eventDurationHours: 4,

  bibleVerse:
    'Dejad que los niños vengan a mí, y no se lo impidáis; porque de los tales es el reino de Dios.',
  bibleRef: 'Marcos 10:14',

  ceremony: {
    title: 'Misa de Bautismo',
    place: '[NOMBRE DE LA PARROQUIA]',
    address: '[DIRECCIÓN]',
    timeLabel: '11:00 AM',
    mapsUrl: 'https://maps.google.com',
  },

  reception: {
    enabled: true,
    title: 'Recepción',
    place: '[LUGAR]',
    address: '[DIRECCIÓN]',
    timeLabel: '1:00 PM',
    mapsUrl: 'https://maps.google.com',
  },

  dressCode: 'Formal / Tonos claros',

  // Solo dígitos con código de país (sin +, espacios ni guiones)
  whatsappNumber: '59100000000',

  // Nombre del archivo descargado al agregar al calendario
  calendarFileName: 'bautizo-invitacion.ics',

  // Plantilla de saludo al enviar enlace personalizado desde el panel admin
  buildShareMessage({ familyName, link, maxGuests }) {
    const greeting = familyName ? `Querida ${familyName}` : 'Querida familia';
    const quotaNote = maxGuests
      ? `\n\nHemos reservado un cupo para hasta ${maxGuests} ${maxGuests === 1 ? 'persona' : 'personas'}.`
      : '';
    return (
      `${greeting}, con la bendición de Dios tenemos la alegría de invitarles al ` +
      `Sacramento del Bautismo de ${this.childName}.${quotaNote}\n\n` +
      `Aquí pueden ver los detalles y confirmar su asistencia:\n${link}`
    );
  },

  // Plantilla de respaldo para confirmar por WhatsApp desde la vista de invitado
  buildRsvpBackupMessage({ familyName, attending, adults, children, message }) {
    const who = familyName?.trim() || 'Invitado';
    if (attending === false) {
      const note = message?.trim() ? `\nMensaje: "${message.trim()}"` : '';
      return `Hola, somos ${who}. Lamentablemente no podremos asistir al bautizo de ${this.childName}, pero les acompañamos en oración y cariño.${note}`;
    }
    const total = (adults || 0) + (children || 0);
    const detail =
      total > 0
        ? ` (${adults} ${adults === 1 ? 'adulto' : 'adultos'}${children > 0 ? ` y ${children} ${children === 1 ? 'niño' : 'niños'}` : ''})`
        : '';
    const note = message?.trim() ? `\nMensaje: "${message.trim()}"` : '';
    return `Hola, somos ${who}. Con mucha alegría confirmamos nuestra asistencia al bautizo de ${this.childName}${detail}.${note}`;
  },
};
