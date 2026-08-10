import { createClient } from "@supabase/supabase-js";

// Même projet Supabase que l'app mobile athlète (deuzell-app) — un seul backend.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "[DEUZELL COACH] Variables VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY manquantes — " +
    "copie .env.example vers .env et renseigne tes valeurs Supabase (les mêmes que deuzell-app)."
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
