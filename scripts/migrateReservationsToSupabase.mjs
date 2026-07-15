import fs from 'fs/promises'
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.SUPABASE_URL
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in env before running')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

async function run() {
  try {
    const file = await fs.readFile(new URL('../data/reservations.json', import.meta.url), 'utf8')
    const rows = JSON.parse(file)
    if (!Array.isArray(rows) || rows.length === 0) {
      console.log('No reservations to migrate')
      return
    }

    const { error } = await supabase.from('reservations').upsert(rows)
    if (error) {
      console.error('Supabase upsert error:', error)
      process.exit(1)
    }

    console.log('Migrated', rows.length, 'reservations to Supabase')
  } catch (err) {
    console.error('Migration failed', err)
    process.exit(1)
  }
}

run()
