// insertALL.js (versión final robusta)
require('dotenv').config()
const fs = require('fs')
const path = require('path')
const { createClient } = require('@supabase/supabase-js')

// ----------------------
// Conexión a Supabase
// ----------------------
const SUPABASE_URL = process.env.SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

// ----------------------
// Leer datos JSON de IBKR
// ----------------------
const readJson = (filename) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, filename), 'utf8'))
  } catch (err) {
    console.error(`❌ Error leyendo ${filename}:`, err)
    return []
  }
}

const portfolioData = readJson('portfolio_transformed.json')
const positionsData = readJson('positions_transformed.json')
const benchmarkData = readJson('benchmark_transformed.json')

// ----------------------
// Limpiar Positions (eliminar avg_price si existe)
// ----------------------
const cleanedPositionsData = positionsData.map(({ avg_price, ...rest }) => rest)

// ----------------------
// Función de inserción
// ----------------------
async function insertAll() {

  console.log('🚀 Comenzando inserción en Supabase...')

  // -------- Portfolio (upsert por snapshot_date) --------
  for (const item of portfolioData) {
    const { error } = await supabase
      .from('portfolio_snapshots')
      .upsert(item, { onConflict: 'snapshot_date' })

    if (error) console.error('❌ Portfolio error:', error)
    else console.log(`✔️ Portfolio insertado: ${item.snapshot_date}`)
  }

  // -------- Positions (upsert seguro por snapshot_date + symbol) --------
  for (const item of cleanedPositionsData) {
    const { error } = await supabase
      .from('positions_snapshots')
      .upsert(item, { onConflict: ['snapshot_date', 'symbol'] })

    if (error) console.error('❌ Positions error:', error)
    else console.log(`✔️ Position insertada: ${item.snapshot_date} - ${item.symbol}`)
  }

  // -------- Benchmark (upsert seguro por snapshot_date + symbol) --------
  for (const item of benchmarkData) {
    const { error } = await supabase
      .from('benchmark_snapshots')
      .upsert(item, { onConflict: ['snapshot_date', 'symbol'] })

    if (error) console.error('❌ Benchmark error:', error)
    else console.log(`✔️ Benchmark insertado: ${item.snapshot_date} - ${item.symbol}`)
  }

  console.log('🎉 Todo insertado correctamente en Supabase')
}

// ----------------------
// Ejecutar
// ----------------------
insertAll()
