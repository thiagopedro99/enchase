import { expect } from 'vitest'
import { page } from 'vitest/browser'

import type { Rgba } from './color.ts'

export const loudColor = 'rgb(255, 0, 255)'

export type Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

export type CornerReading = {
  corner: Corner
  cornerPixel: Rgba
  innerPixel: Rgba
  hitInsidePanel: boolean
}

const isLoud = ({ r, g, b }: Rgba) => r > 235 && g < 25 && b > 235

const capture = async () => {
  const base64 = await page.screenshot({ save: false })
  const image = new Image()

  image.src = `data:image/png;base64,${base64}`
  await image.decode()

  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D

  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  context.drawImage(image, 0, 0)

  const scale = image.naturalHeight / window.innerHeight

  return {
    size: `${image.naturalWidth}x${image.naturalHeight} for a ${window.innerWidth}x${window.innerHeight} window, scale ${scale}`,
    at: (x: number, y: number): Rgba => {
      const [r, g, b, a] = context.getImageData(Math.floor(x * scale), Math.floor(y * scale), 1, 1).data

      return { r, g, b, a: a / 255 }
    }
  }
}

const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

export const readCorners = async (panel: HTMLElement, corners: Corner[], inset = 40) => {
  await frame()
  await frame()
  const { at, size } = await capture()
  const box = panel.getBoundingClientRect()
  const readings = corners.map((corner): CornerReading => {
    const top = corner.startsWith('top')
    const left = corner.endsWith('left')
    const x = left ? box.left + 1 : box.right - 1
    const y = top ? box.top + 1 : box.bottom - 1
    const hit = document.elementFromPoint(x, y)

    return {
      corner,
      cornerPixel: at(x, y),
      innerPixel: at(box.left + box.width / 2, top ? box.top + inset : box.bottom - inset),
      hitInsidePanel: hit !== null && panel.contains(hit)
    }
  })

  return { size, readings }
}

const channels = ({ r, g, b }: Rgba) => `${r},${g},${b}`

export const describeReadings = (label: string, size: string, readings: CornerReading[]) =>
  `${label} (screenshot ${size}): ${readings.map((reading) => `${reading.corner} pixel ${isLoud(reading.cornerPixel) ? 'LOUD' : 'clean'} (${channels(reading.cornerPixel)}), inner ${isLoud(reading.innerPixel) ? 'loud' : 'MISSING'} (${channels(reading.innerPixel)}), hit test ${reading.hitInsidePanel ? 'INSIDE the panel' : 'outside the panel'}`).join('; ')}`

export const clipsOnScreen = (readings: CornerReading[]) => readings.every((reading) => !isLoud(reading.cornerPixel) && isLoud(reading.innerPixel))

export const withStyle = async <Result>(css: string, run: () => Promise<Result>) => {
  const style = document.createElement('style')

  style.textContent = css
  document.head.append(style)
  await frame()
  await frame()

  try {
    return await run()
  } finally {
    style.remove()
  }
}

type Plan = {
  panel: () => HTMLElement
  body: () => HTMLElement
  slot: string
  oldTransform: string
  top: Corner[]
  bottom: Corner[]
  inset?: number
  extraCss?: string
}

export const compareWithOldTransform = async ({ panel, body, slot, oldTransform, top, bottom, inset, extraCss = '' }: Plan) => {
  const measure = async () => {
    body().scrollTop = 0
    const upper = await readCorners(panel(), top, inset)

    body().scrollTop = body().scrollHeight
    await expect.poll(() => body().scrollTop + body().clientHeight).toBeGreaterThanOrEqual(body().scrollHeight - 1)
    const lower = await readCorners(panel(), bottom, inset)

    return { size: upper.size, readings: [...upper.readings, ...lower.readings] }
  }

  const { now, before } = await withStyle(extraCss, async () => ({ now: await measure(), before: await withStyle(`[data-slot="${slot}"] { transform: ${oldTransform} !important }`, measure) }))
  const report = `${describeReadings('new CSS, resting transform none', now.size, now.readings)} | ${describeReadings(`old CSS, resting transform ${oldTransform}`, before.size, before.readings)}`

  return { now, report }
}
