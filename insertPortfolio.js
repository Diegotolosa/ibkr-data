// insertPortfolio.js
const fs = require('fs')
const path = require('path')
const { createClient } = require('@supabase/supabase-js')

// ----------------------
// CONFIGURA TUS VARIABLES
// ----------------------
const SUPABASE_URL = 'https://kkzbcqrreydhvugqhnpu.supabase.co'          // URL de tu proyecto
const SUPABASE_SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtremJjcXJyZXlkaHZ1Z3FobnB1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTgxMTY3NSwiZXhwIjoyMDgxMzg3Njc1fQ.CBWOYI7bbg9gmcR5sqoy-5i3SXCT3rZnK_u12auN3xI' // Tu Service Role Key

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

// ----------------------
// GENERAR DATOS DE EJEMPLO
// ----------------------
const startDate = new Date('2026-01-16')
const portfolioData = []

for (let i = 0; i < 5; i++) { // 5 días de ejemplo
  const date = new Date(startDate)
  date.setDate(startDate.getDate() + i)

  portfolioData.push({
    snapshot_date: date.toISOString().split('T')[0],
    nav_eur: 1000 + i * 10,
    pnl_total_eur: i * 10,
    return_1d: 0.01,
    return_ytd: 0.02 + i*0.01,
    return_itd: 0.05 + i*0.01
  })
}

// Guardar JSON local
const jsonPath = path.join(__dirname, 'portfolio_transformed.json')
fs.writeFileSync(jsonPath, JSON.stringify(portfolioData, null, 2))
console.log('✅ Archivo portfolio_transformed.json generado con datos de ejemplo')

// ----------------------
// SUBIR DATOS A SUPABASE
// ----------------------
async function insertPortfolio() {
  for (const item of portfolioData) {
    const { error } = await supabase
      .from('portfolio_snapshots')
      .upsert(item, { onConflict: ['snapshot_date'] }) // evita duplicados
    if (error) {
      console.error('❌ Error insertando:', error)
    } else {
      console.log(`✔️ Insertado: ${item.snapshot_date}`)
    }
  }
  console.log('🎉 Todos los snapshots insertados correctamente en Supabase')
}

// Ejecutar la inserción
insertPortfolio()
