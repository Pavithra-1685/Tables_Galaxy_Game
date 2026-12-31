import { createApp } from './app.ts'

const port = Number(process.env.PORT ?? 3001)
const host = process.env.HOST ?? '127.0.0.1'
const app = createApp()

app.server.listen(port, host, () => {
  console.log(`Tables Galaxy server listening at http://${host}:${port}`)
})
