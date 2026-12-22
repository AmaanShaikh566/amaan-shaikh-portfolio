import { paint, rng } from './kit'

type C = CanvasRenderingContext2D

export const marble = () => paint(1024, 1024, (c, w, h) => {
  const r = rng(4)
  c.fillStyle = '#e6e4df'; c.fillRect(0, 0, w, h)
  c.lineCap = 'round'
  for (let i = 0; i < 130; i++) {
    let x = r() * w, y = r() * h, a = 0.5 + r() * 0.7
    const steps = 10 + r() * 40, tone = r() > 0.4 ? '122,120,126' : '172,168,168'
    for (let k = 0; k < steps; k++) {
      const nx = x + Math.cos(a) * 7, ny = y - Math.sin(a) * 9
      a += (r() - 0.5) * 0.9; a = Math.min(1.7, Math.max(0.1, a))
      c.strokeStyle = `rgba(${tone},${r() * 0.42})`; c.lineWidth = 0.4 + r() * r() * 3.4
      c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke(); x = nx; y = ny
    }
  }
}, [1, 1])

export const planks = () => paint(1024, 1024, (c, w, h) => {
  const r = rng(9), rows = 6, ph = h / rows
  for (let i = 0; i < rows; i++) {
    const off = r() * w
    for (let k = 0; k < 2; k++) {
      const x0 = off + (k * w) / 2, L = 46 + r() * 9
      for (const dx of [0, -w]) {
        c.save(); c.beginPath(); c.rect(x0 + dx, i * ph, w / 2, ph); c.clip()
        c.fillStyle = `hsl(${27 + r() * 4} 40% ${L}%)`; c.fillRect(x0 + dx, i * ph, w / 2, ph)
        const rr = rng(i * 10 + k)
        for (let g = 0; g < 34; g++) {
          const y = i * ph + rr() * ph, amp = 4 + rr() * 12, f = 60 + rr() * 90, p = rr() * 9
          c.strokeStyle = `rgba(${rr() > 0.3 ? '88,48,22' : '225,178,128'},${0.08 + rr() * 0.22})`; c.lineWidth = 1 + rr() * 3
          c.beginPath()
          for (let x = 0; x <= w / 2; x += 14) c.lineTo(x0 + dx + x, y + Math.sin(x / f + p) * amp)
          c.stroke()
        }
        c.strokeStyle = 'rgba(52,28,14,.6)'; c.lineWidth = 2.5; c.strokeRect(x0 + dx, i * ph, w / 2, ph)
        c.restore()
      }
    }
  }
}, [1, 1])

export const greyWood = () => paint(512, 512, (c, w, h) => {
  const r = rng(12)
  c.fillStyle = '#827a77'; c.fillRect(0, 0, w, h)
  for (let i = 0; i < 1500; i++) {
    const x = r() * w, y = r() * h, l = 30 + r() * 260
    c.strokeStyle = r() > 0.5 ? `rgba(58,50,50,${r() * 0.13})` : `rgba(196,186,178,${r() * 0.12})`
    c.lineWidth = 0.6 + r() * 2.6
    for (const o of [0, -h]) { c.beginPath(); c.moveTo(x, y + o); c.lineTo(x + r() * 4 - 2, y + o + l); c.stroke() }
  }
}, [1, 1])

export const drape = () => paint(512, 512, (c, w, h) => {
  const r = rng(21)
  c.fillStyle = '#a7a19c'; c.fillRect(0, 0, w, h); c.lineCap = 'round'
  for (let i = 0; i < 3600; i++) {
    c.strokeStyle = r() > 0.5 ? `rgba(78,72,78,${r() * 0.2})` : `rgba(232,224,212,${r() * 0.18})`
    c.lineWidth = 0.6 + r() * 2.4
    const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + r() * 6 - 3, y + 5 + r() * 30); c.stroke()
  }
}, [1, 1])

function daisy(c: C, x: number, y: number, R: number, petals: number, fill: string, heart: string, turn: number) {
  c.save(); c.translate(x, y); c.rotate(turn)
  c.fillStyle = fill
  for (let i = 0; i < petals; i++) {
    c.rotate((Math.PI * 2) / petals)
    c.beginPath(); c.ellipse(0, -R * 0.62, R * (petals > 8 ? 0.13 : 0.34), R * 0.42, 0, 0, 7); c.fill()
  }
  c.fillStyle = heart; c.beginPath(); c.arc(0, 0, R * 0.26, 0, 7); c.fill()
  c.fillStyle = 'rgba(25,30,60,.55)'
  for (let i = 0; i < 14; i++) { const a = i * 2.4, q = R * 0.055 * Math.sqrt(i); c.beginPath(); c.arc(Math.cos(a) * q, Math.sin(a) * q, R * 0.022, 0, 7); c.fill() }
  c.restore()
}

export const bedsheet = () => paint(1024, 1024, (c, w, h) => {
  const r = rng(33)
  c.fillStyle = '#6f88ad'; c.fillRect(0, 0, w, h)
  for (let i = 0; i < 700; i++) {
    c.strokeStyle = `rgba(${r() > 0.5 ? '150,172,204' : '74,96,136'},.3)`; c.lineWidth = 1.5
    const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + r() * 36 - 18, y + r() * 36 - 18); c.stroke()
  }
  const spots: [number, number, number, number][] = []
  for (let tries = 0; tries < 900 && spots.length < 24; tries++) {
    const x = 70 + r() * (w - 140), y = 70 + r() * (h - 140), R = [78, 56, 42, 32][Math.floor(r() * 4)]
    if (spots.every((s) => Math.hypot(s[0] - x, s[1] - y) > (s[2] + R) * 1.22)) spots.push([x, y, R, Math.floor(r() * 4)])
  }
  for (const [x, y, R] of spots) {
    const a = r() * 7
    c.strokeStyle = '#263c68'; c.fillStyle = '#263c68'; c.lineWidth = 4
    const ex = x + Math.cos(a) * R * 1.7, ey = y + Math.sin(a) * R * 1.7
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a + 0.5) * R, y + Math.sin(a + 0.5) * R, ex, ey); c.stroke()
    for (const s of [-0.7, 0.6]) { c.save(); c.translate(ex, ey); c.rotate(a + s); c.beginPath(); c.ellipse(R * 0.28, 0, R * 0.3, R * 0.11, 0, 0, 7); c.fill(); c.restore() }
  }
  for (const [x, y, R, k] of spots) {
    if (k === 0 || R > 80) daisy(c, x, y, R, 18, '#f3efe4', '#e9b33e', r() * 6)
    else if (k === 1) daisy(c, x, y, R, 16, '#22366a', '#e9b33e', r() * 6)
    else if (k === 2) daisy(c, x, y, R, 5, '#e6b04a', '#f7efdc', r() * 6)
    else daisy(c, x, y, R, 5, '#f3efe4', '#e9b33e', r() * 6)
  }
}, [1, 1])

export const leafPillow = () => paint(256, 256, (c, w, h) => {
  c.fillStyle = '#e9e2d0'; c.fillRect(0, 0, w, h)
  c.fillStyle = '#22366a'; c.fillRect(30, 30, w - 60, h - 60)
  for (let i = 0; i < 40; i++) {
    const s = Math.floor(i / 10), k = (i % 10) * 25 + 15
    const [x, y] = s === 0 ? [k, 15] : s === 1 ? [k, h - 15] : s === 2 ? [15, k] : [w - 15, k]
    c.strokeStyle = '#e9b33e'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.stroke()
  }
  const leaf = (x: number, y: number, s: number, a: number) => {
    c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#f3efe4'
    for (const k of [-1.25, -0.6, 0, 0.6, 1.25]) { c.save(); c.rotate(k); c.beginPath(); c.moveTo(-s * 0.16, 0); c.lineTo(0, -s * (1 - Math.abs(k) * 0.22)); c.lineTo(s * 0.16, 0); c.fill(); c.restore() }
    c.fillRect(-1.5, 0, 3, s * 0.5); c.restore()
  }
  leaf(82, 160, 50, -0.5); leaf(140, 110, 42, 0.5); leaf(118, 200, 34, 1.2); leaf(182, 80, 36, 0.1); leaf(66, 100, 30, -1)
})

/** Frosted wardrobe doors. The gold lines come back as a second map for metalness. */
export function wardrobe() {
  const lines = (c: C, w: number, h: number) => {
    const L = (x1: number, y1: number, x2: number, y2: number) => { c.beginPath(); c.moveTo(x1 * w, y1 * h); c.lineTo(x2 * w, y2 * h); c.stroke() }
    c.lineWidth = 15; c.lineJoin = 'miter'
    L(0, 0.12, 0.44, 0.7); L(0.04, 0, 0.5, 0.58); L(0.3, 0, 0.5, 0.24); L(0, 0.55, 0.32, 0); L(0.04, 0.72, 0.46, 0); L(0.2, 0.78, 0.98, 0)
    L(0.06, 0.98, 0.98, 0.16); L(0.2, 0.98, 0.5, 0.7); L(0.52, 0.22, 0.98, 0.6); L(0.6, 0.12, 0.96, 0.42); L(0.52, 0.62, 0.86, 0.06)
    L(0.14, 0.62, 0.14, 0.98); L(0.36, 0.7, 0.36, 1); L(0.68, 0.72, 0.68, 1); L(0.8, 0.6, 0.8, 1); L(0.8, 0.86, 1, 0.66); L(0.8, 1, 1, 0.8)
  }
  const map = paint(1024, 1024, (c, w, h) => { c.fillStyle = '#c9d8db'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d2ab62'; lines(c, w, h) })
  const mr = paint(512, 512, (c, w, h) => { c.fillStyle = 'rgb(0,110,0)'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgb(0,50,255)'; c.scale(0.5, 0.5); lines(c, w * 2, h * 2) })
  mr.colorSpace = ''
  return { map, mr }
}

/** One tile is 8 bays by 8 floors. Returns the wall and a matching map of lit windows. */
export function facade(wall: string, trim: string, rail: string, seed: number, lit = 0.42) {
  const N = 8, S = 64
  const win = (cb: (x: number, y: number, r: () => number) => void) => { const r = rng(seed); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) cb(x * S, y * S, r) }
  const map = paint(N * S, N * S, (c, w, h) => {
    c.fillStyle = wall; c.fillRect(0, 0, w, h)
    const s = rng(seed + 5)
    for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(70,64,60,${s() * 0.09})`; c.fillRect(s() * w, s() * h, 2 + s() * 8, 20 + s() * 60) }
    win((x, y, r) => {
      const deep = (x / S) % 3 === 1, a = r(); r()
      c.fillStyle = trim; c.fillRect(x, y + S - 5, S, 5)
      if (deep) {
        c.fillStyle = '#5d6670'; c.fillRect(x + 7, y + 10, S - 14, S - 15)
        c.fillStyle = '#39424d'; c.fillRect(x + 16, y + 16, S - 32, S - 21)
        c.fillStyle = rail; c.fillRect(x + 3, y + S - 25, S - 6, 20)
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; for (let k = 8; k < S - 6; k += 7) { c.beginPath(); c.moveTo(x + k, y + S - 25); c.lineTo(x + k, y + S - 6); c.stroke() }
        if (a > 0.5) ['#c8553d', '#e8e4da', '#3f7f93', '#e0a93b'].forEach((k, i) => { c.fillStyle = k; c.fillRect(x + 11 + i * 10, y + 28, 8, 13) })
      } else {
        c.fillStyle = '#f0ece2'; c.fillRect(x + 14, y + 13, 36, 31)
        c.fillStyle = '#48535f'; c.fillRect(x + 17, y + 16, 14, 25); c.fillRect(x + 33, y + 16, 14, 25)
        c.fillStyle = 'rgba(190,210,222,.4)'; c.fillRect(x + 17, y + 16, 14, 8)
        c.fillStyle = trim; c.fillRect(x + 11, y + 9, 42, 4)
        if (a > 0.66) { c.fillStyle = '#d6d6d2'; c.fillRect(x + 22, y + 47, 20, 11); c.fillStyle = '#8d8f90'; c.beginPath(); c.arc(x + 32, y + 52, 4, 0, 7); c.fill() }
      }
    })
  }, [1, 1])
  const glow = paint(N * S, N * S, (c, w, h) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h)
    win((x, y, r) => {
      r(); const a = r(); if (a > lit) return
      c.fillStyle = a < lit * 0.55 ? '#ffc56e' : a < lit * 0.8 ? '#ffe3b0' : '#cfe2ff'
      if ((x / S) % 3 === 1) c.fillRect(x + 9, y + 12, S - 18, S - 38)
      else { c.fillRect(x + 17, y + 16, 14, 25); c.fillRect(x + 33, y + 16, 14, 25) }
    })
  }, [1, 1])
  return { map, glow }
}

const F = (px: number, w = 700) => `${w} ${px}px Khand, "Arial Narrow", sans-serif`

/** The hoardings by the road. */
export const hoarding = (big: string, small: string, bg: string, fg: string) => paint(512, 384, (c, w, h) => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h)
  c.strokeStyle = fg; c.lineWidth = 6; c.strokeRect(16, 16, w - 32, h - 32)
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'
  c.font = big.charCodeAt(0) > 900 ? '800 190px "Kohinoor Devanagari", "Nirmala UI", "Noto Sans Devanagari", sans-serif' : F(230)
  c.fillText(big, w / 2, h * 0.43)
  c.font = F(56, 600); c.fillText(small, w / 2, h * 0.83)
})

// --- Screens. Illustrations of each project, not screenshots, so no made-up figures. ---
const SW = 1280, SH = 720
const round = (c: C, x: number, y: number, w: number, h: number, r: number, fill: string) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill() }

export const wallpaper = () => paint(SW, SH, (c, w, h) => {
  let g = c.createLinearGradient(0, 0, 0, h * 0.55); g.addColorStop(0, '#2f7fd0'); g.addColorStop(1, '#f6c9a0')
  c.fillStyle = g; c.fillRect(0, 0, w, h)
  c.fillStyle = '#8f7fa0'; c.beginPath(); c.moveTo(0, 390); [[160, 340], [330, 365], [470, 318], [640, 352], [820, 330], [1000, 380], [1280, 390]].forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(w, 410); c.lineTo(0, 410); c.fill()
  g = c.createLinearGradient(0, 390, 0, h); g.addColorStop(0, '#6fb4d6'); g.addColorStop(1, '#123f66'); c.fillStyle = g; c.fillRect(0, 392, w, h)
  const r = rng(3)
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(255,255,255,${r() * 0.3})`; const y = 396 + r() * r() * 320; c.fillRect(r() * w, y, 10 + (y - 390) * 0.3, 2) }
  c.strokeStyle = c.fillStyle = '#c5442c'
  for (const [x, top, tw] of [[960, 120, 22], [842, 262, 9]]) { c.fillRect(x, top, tw * 0.4, 400 - top); c.fillRect(x + tw * 1.5, top, tw * 0.4, 400 - top); for (let k = 0; k < 4; k++) c.fillRect(x, top + 8 + (k * (330 - top)) / 4, tw * 1.9, tw * 0.45) }
  c.lineWidth = 12; c.beginPath(); c.moveTo(815, 366); c.lineTo(w, 296); c.stroke()
  c.lineWidth = 4; c.beginPath(); c.moveTo(846, 266); c.quadraticCurveTo(905, 372, 968, 124); c.stroke(); c.beginPath(); c.moveTo(984, 124); c.quadraticCurveTo(1090, 330, w, 190); c.stroke()
  c.lineWidth = 1.5; for (let x = 1000; x < w; x += 20) { const u = (x - 984) / 296; c.beginPath(); c.moveTo(x, 124 + 206 * 2 * u * (1 - u) * 1.02 + 66 * u * u); c.lineTo(x, 366 - (x - 815) * 0.15); c.stroke() }
  c.fillStyle = '#2a2f3d'; for (const [x, y, s] of [[260, 560, 95], [180, 500, 55], [640, 480, 34], [990, 540, 40], [1080, 600, 60]]) { c.beginPath(); c.moveTo(x - s, y + s * 0.4); c.lineTo(x - s * 0.6, y - s * 0.3); c.lineTo(x, y - s * 0.6); c.lineTo(x + s * 0.7, y - s * 0.2); c.lineTo(x + s, y + s * 0.4); c.fill() }
})

export const credibila = () => paint(SW, SH, (c, w, h) => {
  c.fillStyle = '#0c1226'; c.fillRect(0, 0, w, h)
  c.fillStyle = '#f4efe6'; c.font = F(64); c.fillText('Credibila', 56, 92)
  c.font = F(32, 600); c.fillStyle = '#8f9cc8'; c.textAlign = 'right'; c.fillText('US public markets, coming soon', w - 56, 88); c.textAlign = 'left'
  round(c, 56, 130, 760, 534, 18, '#141c38')
  const r = rng(15); let y = 470
  const pts: [number, number][] = []
  for (let i = 0; i < 34; i++) {
    const o = y; y = Math.min(600, Math.max(210, y + (r() - 0.6) * 54)); const x = 92 + i * 20.6, up = y < o
    c.fillStyle = c.strokeStyle = up ? '#4fc99a' : '#e8705f'; c.lineWidth = 2
    c.beginPath(); c.moveTo(x + 6, Math.min(o, y) - 6 - r() * 18); c.lineTo(x + 6, Math.max(o, y) + 6 + r() * 18); c.stroke()
    c.fillRect(x, Math.min(o, y), 12, Math.max(4, Math.abs(o - y))); pts.push([x + 6, y])
  }
  c.strokeStyle = '#f2b632'; c.lineWidth = 5; c.beginPath(); pts.forEach((p, i) => { const q = pts.slice(Math.max(0, i - 5), i + 1); c.lineTo(p[0], q.reduce((s, v) => s + v[1], 0) / q.length) }); c.stroke()
  ;['Stocks', 'IPO subscription', 'Treasuries', 'Futures and options'].forEach((k, i) => {
    round(c, 846, 130 + i * 136, 378, 118, 18, i === 0 ? '#f2b632' : '#1b2548')
    c.fillStyle = i === 0 ? '#141c38' : '#f4efe6'; c.font = F(44, 600); c.fillText(k, 878, 204 + i * 136)
  })
})

export const talkingShop = () => paint(SW, SH, (c, w, h) => {
  c.fillStyle = '#e7efe6'; c.fillRect(0, 0, w, h)
  c.fillStyle = '#0f5a4a'; c.fillRect(0, 0, 640, 96); c.fillStyle = '#fff'; c.font = F(50, 600); c.fillText('Talking Shops', 44, 66)
  const say = (x: number, y: number, bw: number, t: string, mine = false) => { round(c, x, y, bw, 66, 16, mine ? '#c9efb8' : '#fff'); c.fillStyle = '#1d2b28'; c.font = F(33, 600); c.fillText(t, x + 22, y + 45) }
  say(214, 128, 386, 'Do you have this in blue?', true)
  say(40, 212, 330, 'Yes, two in stock.')
  round(c, 40, 296, 330, 214, 16, '#fff'); round(c, 56, 312, 120, 182, 10, '#2f6fb0')
  c.fillStyle = '#f4efe6'; c.beginPath(); c.moveTo(84, 352); c.lineTo(104, 338); c.lineTo(128, 338); c.lineTo(148, 352); c.lineTo(140, 378); c.lineTo(132, 374); c.lineTo(132, 460); c.lineTo(100, 460); c.lineTo(100, 374); c.lineTo(92, 378); c.fill()
  c.fillStyle = '#1d2b28'; c.font = F(34, 600); c.fillText('Blue shirt', 196, 352); round(c, 196, 430, 154, 56, 12, '#0f7a62'); c.fillStyle = '#fff'; c.fillText('Add to cart', 209, 469)
  say(296, 534, 304, 'Add it. Track it too?', true); say(40, 618, 440, 'Added. I will message you here.')
  c.fillStyle = '#12302a'; c.fillRect(640, 0, 640, h)
  const node = (x: number, y: number, bw: number, t: string, f: string, k: string) => { round(c, x - bw / 2, y - 36, bw, 72, 16, f); c.fillStyle = k; c.font = F(35, 600); c.textAlign = 'center'; c.fillText(t, x, y + 12); c.textAlign = 'left' }
  c.strokeStyle = '#5fae96'; c.lineWidth = 4
  const line = (a: number, b: number, d: number, e: number) => { c.beginPath(); c.moveTo(a, b); c.bezierCurveTo(a, (b + e) / 2, d, (b + e) / 2, d, e); c.stroke() }
  for (const x of [800, 1120]) line(x, 100, 960, 220)
  for (const x of [740, 887, 1034, 1181]) { line(960, 220, x, 400); line(x, 400, 960, 590) }
  node(800, 88, 210, 'WhatsApp', '#25b765', '#fff'); node(1120, 88, 210, 'Web widget', '#f4efe6', '#12302a'); node(960, 232, 300, 'Policy engine', '#f2b632', '#12302a')
  ;['Discover', 'FAQ', 'Orders', 'Leads'].forEach((k, i) => node(740 + i * 147, 400, 134, k, '#215247', '#f4efe6')); node(960, 590, 420, 'Shopify, SAP, sessions', '#f4efe6', '#12302a')
})

export const museum = () => paint(SW, SH, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f3b562'); g.addColorStop(1, '#f7dfb4'); c.fillStyle = g; c.fillRect(0, 0, w, h)
  c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(330, 250, 92, 0, 7); c.fill()
  const mesa = (x: number, y: number, a: number, b: number, k: string) => { c.fillStyle = k; c.beginPath(); c.moveTo(x, 560); c.lineTo(x + a * 0.2, y); c.lineTo(x + a * 0.8, y); c.lineTo(x + a, 560); c.fill(); c.fillStyle = 'rgba(80,26,18,.22)'; for (let i = 1; i < 4; i++) c.fillRect(x + a * 0.16, y + i * b, a * 0.68, 7) }
  mesa(20, 330, 330, 44, '#c9603c'); mesa(520, 280, 300, 52, '#b64f35'); mesa(300, 410, 280, 34, '#d87a4a')
  c.fillStyle = '#e0a263'; c.fillRect(0, 550, w, 170)
  c.fillStyle = '#3f7d58'; for (const [x, s] of [[120, 1], [770, 1.25]]) { c.beginPath(); c.roundRect(x, 600 - 170 * s, 34 * s, 170 * s, 17 * s); c.roundRect(x - 44 * s, 600 - 120 * s, 24 * s, 64 * s, 12 * s); c.roundRect(x - 40 * s, 600 - 76 * s, 50 * s, 22 * s, 10 * s); c.roundRect(x + 54 * s, 600 - 140 * s, 24 * s, 70 * s, 12 * s); c.roundRect(x + 24 * s, 600 - 92 * s, 50 * s, 22 * s, 10 * s); c.fill() }
  // a child's horse, half coloured in
  c.save(); c.translate(300, 440); c.strokeStyle = '#4a2418'; c.lineWidth = 9; c.lineJoin = c.lineCap = 'round'; c.fillStyle = '#8a4a2c'
  c.beginPath(); c.moveTo(20, 60); c.quadraticCurveTo(110, 30, 200, 56); c.lineTo(244, -18); c.lineTo(262, -40); c.lineTo(274, -20); c.lineTo(318, 14); c.lineTo(306, 34); c.lineTo(268, 26); c.lineTo(244, 100); c.lineTo(236, 210); c.lineTo(214, 210); c.lineTo(206, 124); c.lineTo(78, 126); c.lineTo(66, 210); c.lineTo(44, 210); c.lineTo(34, 116); c.closePath(); c.save(); c.clip(); c.fillRect(0, -60, 172, 300); c.restore(); c.stroke()
  c.beginPath(); c.moveTo(20, 62); c.quadraticCurveTo(-24, 80, -14, 150); c.stroke(); c.restore()
  round(c, 890, 40, 350, 640, 26, '#fff9ec'); c.fillStyle = '#5a2a1c'; c.font = F(52); c.fillText('Draw the horse', 924, 112)
  ;['#8a4a2c', '#d87a4a', '#f2b632', '#3f7d58', '#3d6fa5', '#25262e'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(960 + (i % 3) * 104, 190 + Math.floor(i / 3) * 104, 40, 0, 7); c.fill() })
  c.strokeStyle = '#5a2a1c'; c.lineWidth = 6; c.beginPath(); c.arc(960, 190, 49, 0, 7); c.stroke()
  c.setLineDash([14, 12]); c.lineWidth = 4; for (const x of [924, 1074]) { c.beginPath(); c.roundRect(x, 372, 134, 134, 16); c.stroke() } c.setLineDash([])
  c.fillStyle = '#c9603c'; c.beginPath(); c.moveTo(960, 400); c.lineTo(1022, 400); c.quadraticCurveTo(1048, 450, 1010, 484); c.lineTo(972, 484); c.quadraticCurveTo(934, 450, 960, 400); c.fill()
  round(c, 924, 566, 284, 78, 18, '#c9603c'); c.fillStyle = '#fff'; c.font = F(44, 600); c.fillText('Done', 1032, 620)
})
