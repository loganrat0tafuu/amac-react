import { createClient } from '@supabase/supabase-js'

// Cliente de Supabase: con esto React habla con la base de datos
// La URL y la llave salen del .env.local, asi no quedan escritas en el codigo
export const supabase = createClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
)