const { XMLParser } = require('fast-xml-parser')
const fs = require('fs')

const FLEX_TOKEN = process.env.IBKR_FLEX_TOKEN
const FLEX_QUERY_ID = process.env.IBKR_FLEX_QUERY_ID

if (!FLEX_TOKEN || !FLEX_QUERY_ID) {
  console.error('❌ Faltan variables de entorno IBKR')
  process.exit(1)
}

const BASE_URL =
  'https://gdcdyn.interactivebrokers.com/Universal/servlet/FlexStatementService.GetStatement'

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
})

async function callIBKR(extraParams = '') {
  const url = `${BASE_URL}?t=${FLEX_TOKEN}&q=${FLEX_QUERY_ID}&v=3${extraParams}`
  const res = await fetch(url)
  const xml = await res.text()
  return parser.parse(xml)
}

async function run() {
  console.log('📡 Llamando a IBKR…')
  let response = await callIBKR()

  const flex = response.FlexStatementResponse

  // 🔁 Caso ASYNC
  if (flex.ReferenceCode) {
    console.log('⏳ Informe en preparación, reintentando…')
    await new Promise(r => setTimeout(r, 5000))

    response = await callIBKR(`&ref=${flex.ReferenceCode}`)
  }

  fs.writeFileSync(
    'ibkr_raw_response.json',
    JSON.stringify(response, null, 2),
    'utf8'
  )

  console.log('✅ Informe IBKR final recibido')
  console.log('📦 ibkr_raw_response.json generado')
}

run().catch(err => {
  console.error('❌ Error ejecutando Flex', err)
})
