// transformData.js (versión final robusta)
const fs = require('fs')
const csv = require('csv-parser')

// Array donde guardaremos las posiciones transformadas
const results = []

// Fecha de snapshot: hoy
const snapshotDate = new Date().toISOString().split('T')[0] // yyyy-mm-dd

fs.createReadStream('ibkr_raw.csv')
  .pipe(csv({ mapHeaders: ({ header }) => header.trim() }))
  .on('data', (row) => {
    // Filtrar solo filas válidas
    const symbol = row['Symbol']
    const quantity = parseFloat((row['Quantity'] || '0').replace(/,/g, ''))

    if (!symbol || symbol.toLowerCase() === 'total' || isNaN(quantity) || quantity <= 0) return

    // Parseo seguro de los valores numéricos
    const mark_price = parseFloat((row['MarkPrice'] || '0').replace(/,/g, ''))
    const position_value = parseFloat((row['PositionValue'] || '0').replace(/,/g, ''))
    const cost_basis_price = parseFloat((row['CostBasisPrice'] || '0').replace(/,/g, ''))
    const fifo_pnl_unrealized = parseFloat((row['FifoPnlUnrealized'] || '0').replace(/,/g, ''))

    results.push({
      snapshot_date: snapshotDate, // usamos la fecha actual
      symbol,
      quantity,
      cost_basis_price,
      mark_price,
      position_value,
      fifo_pnl_unrealized
    })
  })
  .on('end', () => {
    fs.writeFileSync(
      'positions_transformed.json',
      JSON.stringify(results, null, 2)
    )
    console.log(`JSON generado correctamente con ${results.length} posiciones.`)
  })
