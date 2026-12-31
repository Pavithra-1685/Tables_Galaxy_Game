import { networkInterfaces } from 'node:os'
import { createApp } from './app.ts'

const port = Number(process.env.PORT ?? 3001)
const host = process.env.HOST ?? '0.0.0.0'
const app = await createApp()

function lanAddresses(): string[] {
  const addresses: string[] = []
  for (const entries of Object.values(networkInterfaces())) {
    for (const entry of entries ?? []) {
      if (entry.family === 'IPv4' && !entry.internal) addresses.push(entry.address)
    }
  }
  return addresses
}

app.server.listen(port, host, () => {
  console.log(`Tables Galaxy server listening on port ${port}`)
  console.log(`  On this computer: http://localhost:${port}`)
  for (const address of lanAddresses()) {
    console.log(`  On phones/tablets on the same Wi-Fi: http://${address}:${port}`)
  }
})
