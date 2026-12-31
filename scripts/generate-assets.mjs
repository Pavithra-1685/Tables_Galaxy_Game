import { mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const iconSvg = join(root, 'assets', 'icon.svg')

mkdirSync(join(root, 'public'), { recursive: true })

const icon = sharp(iconSvg)
await icon.clone().resize(1024, 1024).png().toFile(join(root, 'assets', 'icon.png'))
await icon.clone().resize(512, 512).png().toFile(join(root, 'public', 'icon-512.png'))
await icon.clone().resize(192, 192).png().toFile(join(root, 'public', 'icon.png'))

const splash = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="1920" viewBox="0 0 1280 1920">
  <rect width="1280" height="1920" fill="#e8e2d8"/>
  <circle cx="640" cy="860" r="330" fill="#f6ecd8"/>
  <circle cx="640" cy="860" r="352" fill="none" stroke="#c39943" stroke-width="10" stroke-dasharray="18 18"/>
  <text x="640" y="1330" text-anchor="middle" font-family="Trebuchet MS, Segoe UI, sans-serif" font-size="72" font-weight="bold" fill="#1f304b">Tables Galaxy</text>
  <text x="640" y="1400" text-anchor="middle" font-family="Trebuchet MS, Segoe UI, sans-serif" font-size="34" fill="#6c706d">Pip’s planet adventure</text>
</svg>`)
const pipIcon = await sharp(iconSvg).resize(360, 360).png().toBuffer()
await sharp(splash)
  .composite([{ input: pipIcon, top: 680, left: 460 }])
  .png()
  .toFile(join(root, 'assets', 'splash.png'))

console.log('Generated app icon and splash assets.')
