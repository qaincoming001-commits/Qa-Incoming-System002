import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

const supabaseUrl = 'https://teychlyheuulapxpfgyl.supabase.co'
const supabaseKey = 'sb_publishable_bCp8xygkEFdLOR2ZG9vp-w_7RTFOzKT'

export const supabase = createClient(supabaseUrl, supabaseKey)
