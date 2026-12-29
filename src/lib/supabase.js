import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    })
  : null;

function formatRpcError(error, fallbackMessage) {
  const rawMessage = error?.message || '';
  if (rawMessage.includes('PIN_INVALIDO')) {
    return 'El PIN ingresado no es correcto. Intenta nuevamente.';
  }
  if (rawMessage.includes('CUPO_EXCEDIDO')) {
    return rawMessage.replace(/^.*CUPO_EXCEDIDO:\s*/, '');
  }
  if (rawMessage.includes('ASISTENTES_INVALIDOS')) {
    return 'Debes indicar al menos 1 asistente para confirmar.';
  }
  if (rawMessage.includes('NOMBRE_INVALIDO')) {
    return 'Por favor ingresa tu nombre o familia (máximo 120 caracteres).';
  }
  if (rawMessage.includes('IDENTIFICADOR_INVALIDO')) {
    return 'No se pudo validar tu sesión de invitado. Recarga la página e intenta de nuevo.';
  }
  if (
    rawMessage.toLowerCase().includes('fetch') ||
    rawMessage.toLowerCase().includes('network')
  ) {
    return 'Sin conexión con el servidor. Verifica tu internet o confirma por WhatsApp.';
  }
  return fallbackMessage;
}

function ensureClient() {
  if (!supabase) {
    throw new Error(
      'La conexión con la base de datos no está configurada. Revisa las variables VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY.'
    );
  }
  return supabase;
}

/**
 * RPC pública: registra o actualiza la confirmación de un invitado (upsert por guest_id).
 */
export async function submitRsvp({
  guestId,
  familyName,
  attending,
  adults,
  children,
  maxGuests = null,
  message = null,
}) {
  const client = ensureClient();

  const { data, error } = await client.rpc('submit_rsvp', {
    p_guest_id: guestId,
    p_family_name: familyName,
    p_attending: Boolean(attending),
    p_adults: attending ? Number(adults) || 0 : 0,
    p_children: attending ? Number(children) || 0 : 0,
    p_max_guests: maxGuests != null ? Number(maxGuests) : null,
    p_message: message?.trim() ? message.trim() : null,
  });

  if (error) {
    throw new Error(
      formatRpcError(error, 'No pudimos guardar tu confirmación en este momento. Intenta de nuevo.')
    );
  }

  return data;
}

/**
 * RPC admin: lista todas las confirmaciones validando el PIN en el servidor.
 */
export async function adminListRsvps(pin) {
  const client = ensureClient();

  const { data, error } = await client.rpc('admin_list_rsvps', {
    p_pin: String(pin ?? '').trim(),
  });

  if (error) {
    throw new Error(
      formatRpcError(error, 'No se pudo cargar la lista de confirmaciones.')
    );
  }

  return Array.isArray(data) ? data : [];
}

/**
 * RPC admin: elimina una confirmación por ID validando el PIN en el servidor.
 */
export async function adminDeleteRsvp(pin, id) {
  const client = ensureClient();

  const { data, error } = await client.rpc('admin_delete_rsvp', {
    p_pin: String(pin ?? '').trim(),
    p_id: id,
  });

  if (error) {
    throw new Error(
      formatRpcError(error, 'No se pudo eliminar la confirmación.')
    );
  }

  return Boolean(data);
}
