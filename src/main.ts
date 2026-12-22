import Lenis from 'lenis'
import { buildCamera, buildLight } from './journey'
import type { World } from './scene'

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!
const root = document.documentElement
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const chapters = [...document.querySelectorAll<HTMLElement>('.chapter')].map((el) => ({
  el, copy: el.querySelector<HTMLElement>('.copy')!, dark: el.dataset.ink === 'dark', start: 0, end: 0,
}))
const last = chapters.length - 1
const name = $('#name'), mail = $('#mail'), shade = $('.shade'), clock = $('#clock')
const cameraAt = buildCamera(), lightAt = buildLight()
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (v: number) => v * v * (3 - 2 * v)

let vh = innerHeight, t = 0, shown = -1, world: World | undefined
const pointer = { x: 0, y: 0 }

function measure() {
  vh = innerHeight
  for (const c of chapters) {
    c.start = c.el.offsetTop
    c.end = c.start + c.el.offsetHeight - vh
  }
}

/** Scroll position -> chapter time. Slow while a chapter is pinned, quick between chapters. */
function target(y: number) {
  const hold = 0.16
  for (let i = 0; i <= last; i++) {
    const c = chapters[i]
    if (y <= c.end || i === last) {
      const from = i === 0 ? 0 : i - hold, to = i === last ? last : i + hold
      return from + clamp((y - c.start) / (c.end - c.start)) * (to - from)
    }
    const next = chapters[i + 1]
    if (y < next.start) return i + hold + clamp((y - c.end) / (next.start - c.end)) * (1 - 2 * hold)
  }
  return last
}

function paint(y: number) {
  const l = lightAt(t)
  root.style.setProperty('--sky-top', `rgb(${l.top})`)
  root.style.setProperty('--sky-low', `rgb(${l.low})`)

  // Name at the start and email at the end sit in the sky, behind the buildings.
  const a = 1 - ease(clamp((t - 0.16) / 0.2)), b = ease(clamp((t - 9.62) / 0.3))
  name.style.opacity = `${a}`
  name.style.visibility = a ? 'visible' : 'hidden'
  name.style.transform = `translate3d(0,${-t * vh * 0.16}px,0)`
  mail.style.opacity = `${b}`
  mail.style.visibility = b ? 'visible' : 'hidden'
  mail.style.transform = `translate3d(0,${(1 - b) * vh * 0.12}px,0)`

  let current = 0
  const tall = innerWidth < innerHeight
  chapters.forEach((c, i) => {
    if (y > c.start - vh * 0.5) current = i
    const fade = i === 0 ? 1 : clamp((y - c.start + vh * 0.24) / (vh * 0.24))
    // Boards at the top of the screen are gone before they can slide under the header.
    const leave = c.dark && !tall ? [-0.12, 0.14] : [0.02, 0.26]
    const out = i === last ? 1 : 1 - clamp((y - c.end - vh * leave[0]) / (vh * leave[1]))
    c.copy.style.opacity = `${ease(Math.min(fade, out))}`
  })
  const c = chapters[current]
  const near = ease(clamp(Math.min((y - c.start) / vh + 0.5, (c.end - y) / vh + 0.5) / 0.3))
  shade.style.setProperty('--shade', `${(c.dark ? 0 : l.shade * near).toFixed(3)}`)
  if (current !== shown) {
    shown = current
    shade.classList.toggle('wide', c.el.id === 'work' || c.el.id === 'tools')
    shade.classList.toggle('mid', c.el.id === 'talking-shop')
    shade.classList.toggle('long', c.el.id === 'tools')
    shade.classList.toggle('flip', c.el.classList.contains('right'))
  }
  const m = Math.round(l.clock / 5) * 5, h = Math.floor(m / 60)
  const text = `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
  if (clock.textContent !== text) clock.textContent = text
  return l
}

measure()
addEventListener('resize', () => { measure(); shown = -1; world?.resize() })
document.fonts.ready.then(measure)

const lenis = calm.matches ? undefined : new Lenis({ lerp: 0.095, wheelMultiplier: 0.9, anchors: true })
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5 }
}, { passive: true })

t = target(scrollY)
let before = performance.now(), drawn = 0
function frame(now: number) {
  requestAnimationFrame(frame)
  lenis?.raf(now)
  const ms = now - before, dt = Math.min(0.25, ms / 1000)
  before = now
  const goal = calm.matches ? Math.round(target(scrollY)) : target(scrollY)
  t = calm.matches || Math.abs(goal - t) < 0.0004 ? goal : t + (goal - t) * (1 - Math.exp(-dt * 11))
  const moving = goal !== t || (lenis?.isScrolling ?? false)
  // Nobody is scrolling: 30fps is plenty for swaying curtains and traffic, and kinder to batteries.
  if (!moving && now - drawn < 31) return
  drawn = now
  const l = paint(scrollY)
  world?.render(t, cameraAt(t), l, pointer, calm.matches ? 0 : now / 1000, moving ? ms : 0)
}
requestAnimationFrame(frame)

$('#copy').addEventListener('click', async (e) => {
  const b = e.currentTarget as HTMLButtonElement
  try {
    await navigator.clipboard.writeText('amaanshaikh160998@gmail.com')
    b.textContent = 'Address copied'
  } catch {
    b.textContent = 'amaanshaikh160998@gmail.com'
  }
  setTimeout(() => (b.textContent = 'Copy address'), 2500)
})

// The words are already on screen. Load the 3D room behind them.
requestAnimationFrame(() => setTimeout(async () => {
  try {
    const { createWorld } = await import('./scene')
    world = await createWorld($('#room') as unknown as HTMLCanvasElement)
    world.resize()
    root.classList.add('ready')
  } catch (err) {
    console.warn('3D view unavailable, showing the plain page.', err)
    root.classList.add('flat')
    shown = -1
    measure()
  }
}))
