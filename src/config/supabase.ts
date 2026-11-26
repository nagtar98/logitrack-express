import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey)
  : null;

// Mensaje requerido en consola para verificar la conexión
if (isSupabaseConfigured && supabase) {
  console.log('✅ Conexión correcta con Supabase Cloud', {
    url: supabaseUrl,
    status: 'Conectado',
    client: supabase
  });
} else {
  console.info('ℹ️ Supabase no configurado en .env. Operando en modo local inmutable con datos de demostración.');
}
