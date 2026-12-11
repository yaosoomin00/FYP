// ============================================================
// MOTRIX - SPACE MISSION
// Cinematic Space Exploration
// ============================================================

import {
  X, W, H, M, S, G,
  near, add, burst, ring, glow,
  sfx, givePower
} from '../engine/engine'

// ============================================================
// GAME SETTINGS
// ============================================================

const STAR_POINTS = 5
const ASTEROID_POINTS = 10
const POWER_POINTS = 15
const COLLISION_PENALTY = 5

const SHIP_SIZE = 27
const TAU = Math.PI * 2

// ============================================================
// DRAWING HELPERS
// ============================================================

function gradient(x1, y1, x2, y2, colors) {
  const g = X.createLinearGradient(x1, y1, x2, y2)

  colors.forEach((color, i) => {
    g.addColorStop(i / (colors.length - 1), color)
  })

  return g
}

function ellipse(x, y, rx, ry, color) {
  X.beginPath()
  X.ellipse(x, y, rx, ry, 0, 0, TAU)
  X.fillStyle = color
  X.fill()
}

function path(color, draw) {
  X.beginPath()
  draw()
  X.closePath()
  X.fillStyle = color
  X.fill()
}

// ============================================================
// DEEP SPACE BACKGROUND
// ============================================================

const backgroundStars = Array.from(
  { length: 280 },
  () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    size: 0.3 + Math.random() * 1.6,
    speed: 5 + Math.random() * 35,
    phase: Math.random() * TAU,
    brightness: 0.2 + Math.random() * 0.8
  })
)

const nebulaClouds = Array.from(
  { length: 65 },
  (_, i) => ({
    x: W * 0.5 + (Math.random() - 0.5) * W,
    y: H * 0.5 + (Math.random() - 0.5) * H,
    r: 40 + Math.random() * 160,
    color: [
      '64,45,160',
      '110,35,150',
      '25,85,155',
      '170,65,130',
      '40,120,165'
    ][i % 5],
    alpha: 0.025 + Math.random() * 0.055
  })
)

function drawNebula(t) {
  for (const n of nebulaClouds) {
    glow(
      n.x + Math.sin(t * 0.08) * 15,
      n.y,
      n.r,
      n.color,
      n.alpha
    )
  }
}

// ============================================================
// REALISTIC RINGED PLANET
// ============================================================

function drawPlanet(x, y, r, t) {
  X.save()
  X.translate(x, y)

  // Atmospheric glow

  glow(0, 0, r * 1.4, '90,140,220', 0.12)

  // Back half of planetary rings

  X.save()
  X.rotate(-0.32)

  for (let i = 0; i < 15; i++) {
    X.strokeStyle = `rgba(195,177,155,${0.08 + i % 3 * 0.035})`
    X.lineWidth = 2

    X.beginPath()

    X.ellipse(
      0, 0,
      r * 1.3 + i * 3.2,
      r * 0.32 + i * 0.85,
      0,
      Math.PI,
      TAU
    )

    X.stroke()
  }

  X.restore()

  // Planet sphere

  const surface = X.createRadialGradient(
    -r * 0.45,
    -r * 0.5,
    r * 0.05,
    0, 0, r * 1.1
  )

  surface.addColorStop(0, '#E6D4B8')
  surface.addColorStop(0.35, '#B9A28A')
  surface.addColorStop(0.7, '#746C76')
  surface.addColorStop(1, '#182038')

  ellipse(0, 0, r, r, surface)

  // Atmospheric surface bands

  X.save()

  X.beginPath()
  X.arc(0, 0, r, 0, TAU)
  X.clip()

  X.rotate(-0.18)

  for (let i = 0; i < 22; i++) {
    const yy = -r + i * r / 11

    X.strokeStyle =
      i % 3 === 0
        ? 'rgba(236,214,179,0.15)'
        : 'rgba(72,53,61,0.13)'

    X.lineWidth = 2 + i % 4

    X.beginPath()
    X.moveTo(-r, yy)

    X.bezierCurveTo(
      -r * 0.3, yy + 8,
      r * 0.4, yy - 5,
      r, yy + 4
    )

    X.stroke()
  }

  // Dark side of planet

  const shadow = X.createLinearGradient(
    -r, -r, r, r
  )

  shadow.addColorStop(0, 'rgba(0,0,0,0)')
  shadow.addColorStop(0.5, 'rgba(0,0,0,0.05)')
  shadow.addColorStop(1, 'rgba(0,0,15,0.88)')

  X.fillStyle = shadow
  X.fillRect(-r, -r, r * 2, r * 2)

  X.restore()

  // Front half of rings

  X.save()
  X.rotate(-0.32)

  for (let i = 0; i < 15; i++) {
    X.strokeStyle =
      `rgba(205,190,165,${0.13 + i % 3 * 0.045})`

    X.lineWidth = 2

    X.beginPath()

    X.ellipse(
      0, 0,
      r * 1.3 + i * 3.2,
      r * 0.32 + i * 0.85,
      0,
      0,
      Math.PI
    )

    X.stroke()
  }

  X.restore()
  X.restore()
}

// ============================================================
// DISTANT GALAXY
// ============================================================

const galaxyDust = Array.from(
  { length: 180 },
  () => ({
    angle: Math.random() * TAU,
    radius: Math.random() * 120,
    size: 0.3 + Math.random() * 1.3,
    alpha: 0.1 + Math.random() * 0.5
  })
)

function drawGalaxy(x, y, t) {
  X.save()
  X.translate(x, y)
  X.rotate(-0.45)
  X.scale(1, 0.35)

  glow(0, 0, 130, '105,105,220', 0.1)
  glow(0, 0, 35, '220,210,255', 0.25)

  for (const p of galaxyDust) {
    const a = p.angle + p.radius * 0.035 + t * 0.008

    ellipse(
      Math.cos(a) * p.radius,
      Math.sin(a) * p.radius,
      p.size,
      p.size,
      `rgba(210,220,255,${p.alpha})`
    )
  }

  X.restore()
}

// ============================================================
// SPACECRAFT ENGINE FLAMES
// ============================================================

function drawExhaust(s, t) {
  const flameLength =
    s * (1.3 + Math.sin(t * 55) * 0.22)

  glow(
    0,
    s * 1.35,
    s * 1.5,
    '45,145,255',
    0.35
  )

  const outerFlame = gradient(
    0, s * 0.8,
    0, s * 0.8 + flameLength,
    [
      '#FFFFFF',
      '#8DE8FF',
      '#318BFF',
      '#5544FF66',
      '#5544FF00'
    ]
  )

  path(outerFlame, () => {
    X.moveTo(-s * 0.32, s * 0.8)

    X.bezierCurveTo(
      -s * 0.48, s * 1.4,
      -s * 0.13, s * 1.9,
      0, s * 0.8 + flameLength
    )

    X.bezierCurveTo(
      s * 0.13, s * 1.9,
      s * 0.48, s * 1.4,
      s * 0.32, s * 0.8
    )
  })

  path(
    gradient(
      0, s * 0.8,
      0, s * 1.8,
      ['#FFFFFF', '#C7F6FF', '#66C8FF00']
    ),
    () => {
      X.moveTo(-s * 0.15, s * 0.85)
      X.quadraticCurveTo(
        -s * 0.1, s * 1.4,
        0, s * 1.8
      )
      X.quadraticCurveTo(
        s * 0.1, s * 1.4,
        s * 0.15, s * 0.85
      )
    }
  )

  // Engine exhaust particles

  for (let i = 0; i < 12; i++) {
    const p = (t * 2.5 + i / 12) % 1

    ellipse(
      Math.sin(i * 4.5 + t * 8) * s * 0.18 * p,
      s + p * s * 2,
      1.6 * (1 - p),
      3.5 * (1 - p),
      `rgba(110,205,255,${1 - p})`
    )
  }
}

// ============================================================
// REALISTIC METALLIC SPACECRAFT
// ============================================================

function drawSpacecraft(x, y, s, t, tilt, hurt) {
  X.save()
  X.translate(x, y)
  X.rotate(tilt)

  if (hurt > 0) {
    X.globalAlpha =
      Math.sin(t * 25) > 0 ? 1 : 0.4
  }

  drawExhaust(s, t)

  // Main wings

  for (const d of [-1, 1]) {
    X.save()
    X.scale(d, 1)

    path(
      gradient(
        0, -s,
        s * 1.5, s,
        [
          '#DCE5EF',
          '#8493A8',
          '#39475C',
          '#152235'
        ]
      ),
      () => {
        X.moveTo(s * 0.22, -s * 0.55)
        X.lineTo(s * 1.45, s * 0.85)
        X.lineTo(s * 0.95, s * 1.05)
        X.lineTo(s * 0.25, s * 0.65)
      }
    )

    // Wing panel

    path('#26384B', () => {
      X.moveTo(s * 0.45, 0)
      X.lineTo(s * 1.18, s * 0.78)
      X.lineTo(s * 0.82, s * 0.8)
    })

    // Wing navigation lights

    glow(
      s * 1.25,
      s * 0.83,
      10,
      d === 1 ? '70,255,160' : '255,70,70',
      0.65
    )

    ellipse(
      s * 1.25,
      s * 0.83,
      2.2, 2.2,
      d === 1 ? '#8DFFD1' : '#FF7B7B'
    )

    // Side engines

    path(
      gradient(
        s * 0.5, 0,
        s, 0,
        ['#364559', '#B9C7D4', '#3B4B60']
      ),
      () => {
        X.moveTo(s * 0.58, s * 0.1)
        X.lineTo(s * 0.95, s * 0.4)
        X.lineTo(s * 0.95, s * 0.95)
        X.lineTo(s * 0.58, s * 0.95)
      }
    )

    ellipse(
      s * 0.76,
      s * 0.95,
      s * 0.18,
      s * 0.09,
      '#101B29'
    )

    glow(
      s * 0.76,
      s * 1.05,
      s * 0.32,
      '80,190,255',
      0.65
    )

    X.restore()
  }

  // Central metallic fuselage

  path(
    gradient(
      -s * 0.6, 0,
      s * 0.6, 0,
      [
        '#263347',
        '#8394A9',
        '#F1F5F9',
        '#C3CEDA',
        '#687B90',
        '#263347'
      ]
    ),
    () => {
      X.moveTo(0, -s * 1.65)

      X.bezierCurveTo(
        s * 0.5, -s * 1.05,
        s * 0.62, s * 0.1,
        s * 0.43, s * 0.88
      )

      X.lineTo(-s * 0.43, s * 0.88)

      X.bezierCurveTo(
        -s * 0.62, s * 0.1,
        -s * 0.5, -s * 1.05,
        0, -s * 1.65
      )
    }
  )

  // Dark aerodynamic nose

  path(
    gradient(
      -s * 0.3, -s,
      s * 0.3, -s,
      ['#152232', '#63788F', '#26374B']
    ),
    () => {
      X.moveTo(0, -s * 1.65)
      X.lineTo(s * 0.32, -s * 1.05)
      X.lineTo(0, -s * 0.9)
      X.lineTo(-s * 0.32, -s * 1.05)
    }
  )

  // Cockpit frame

  ellipse(
    0, -s * 0.42,
    s * 0.32,
    s * 0.47,
    '#1A2636'
  )

  // Reflective cockpit glass

  const glass = X.createRadialGradient(
    -s * 0.1,
    -s * 0.65,
    1,
    0,
    -s * 0.4,
    s * 0.48
  )

  glass.addColorStop(0, '#C6F1FF')
  glass.addColorStop(0.2, '#5DADDC')
  glass.addColorStop(0.6, '#234D78')
  glass.addColorStop(1, '#091626')

  ellipse(
    0, -s * 0.43,
    s * 0.25,
    s * 0.38,
    glass
  )

  ellipse(
    -s * 0.08,
    -s * 0.58,
    s * 0.07,
    s * 0.16,
    '#FFFFFF88'
  )

  // Metallic body panels

  X.strokeStyle = '#33485F88'
  X.lineWidth = 1.2

  for (let i = 0; i < 4; i++) {
    const yy = s * 0.08 + i * s * 0.17

    X.beginPath()
    X.moveTo(-s * 0.37, yy)
    X.lineTo(s * 0.37, yy)
    X.stroke()
  }

  // Cooling vents

  for (const d of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      X.fillStyle = '#17283C'

      X.fillRect(
        d * s * 0.25 - 3,
        s * 0.18 + i * 4,
        6,
        2
      )
    }
  }

  // Main engine nozzle

  ellipse(
    0, s * 0.9,
    s * 0.39,
    s * 0.15,
    '#192839'
  )

  ellipse(
    0, s * 0.94,
    s * 0.27,
    s * 0.09,
    '#A9ECFF'
  )

  // Super laser active

  if (G.power > 0) {
    glow(0, 0, s * 2, '50,190,255', 0.22)

    X.strokeStyle = '#77DEFF88'
    X.lineWidth = 1.5

    X.beginPath()
    X.ellipse(
      0, 0,
      s * 1.65,
      s * 1.85,
      0, 0, TAU
    )
    X.stroke()
  }

  X.restore()
}

// ============================================================
// REALISTIC ASTEROID GENERATION
// ============================================================

function createAsteroid(x, speed) {
  const r = 25 + Math.random() * 12

  return {
    type: 'asteroid',
    x,
    y: -60,
    r,
    vy: speed,
    vx: (Math.random() - 0.5) * 16,
    rot: Math.random() * TAU,
    spin: (Math.random() - 0.5) * 1.4,

    points: Array.from(
      { length: 15 },
      () => 0.77 + Math.random() * 0.3
    ),

    craters: Array.from(
      { length: 8 },
      () => ({
        x: (Math.random() - 0.5) * r * 1.3,
        y: (Math.random() - 0.5) * r * 1.3,
        r: r * (0.08 + Math.random() * 0.17)
      })
    ),

    texture: Array.from(
      { length: 65 },
      () => ({
        x: (Math.random() - 0.5) * r * 2,
        y: (Math.random() - 0.5) * r * 2,
        r: 0.6 + Math.random() * 2.5,
        light: Math.random() > 0.5
      })
    ),

    dead: false
  }
}

// ============================================================
// REALISTIC ROCKY ASTEROID
// ============================================================

function asteroidShape(o) {
  X.beginPath()

  o.points.forEach((p, i) => {
    const a = i / o.points.length * TAU
    const x = Math.cos(a) * o.r * p
    const y = Math.sin(a) * o.r * p

    if (i === 0) X.moveTo(x, y)
    else X.lineTo(x, y)
  })

  X.closePath()
}

function drawAsteroid(o) {
  X.save()
  X.translate(o.x, o.y)
  X.rotate(o.rot)

  const r = o.r

  const rock = X.createRadialGradient(
    -r * 0.4,
    -r * 0.5,
    2,
    r * 0.2,
    r * 0.2,
    r * 1.25
  )

  rock.addColorStop(0, '#C0B5A6')
  rock.addColorStop(0.3, '#8D8276')
  rock.addColorStop(0.6, '#5A514C')
  rock.addColorStop(1, '#201E25')

  asteroidShape(o)

  X.fillStyle = rock
  X.fill()

  X.strokeStyle = '#B6A79555'
  X.lineWidth = 1.2
  X.stroke()

  X.save()
  asteroidShape(o)
  X.clip()

  // Rock surface texture

  for (const p of o.texture) {
    ellipse(
      p.x,
      p.y,
      p.r,
      p.r * 0.7,
      p.light
        ? '#D6C9B22B'
        : '#15141C55'
    )
  }

  // Impact craters

  for (const c of o.craters) {
    ellipse(
      c.x,
      c.y,
      c.r * 1.1,
      c.r * 0.85,
      '#B5A49355'
    )

    const crater = X.createRadialGradient(
      c.x + c.r * 0.3,
      c.y + c.r * 0.2,
      1,
      c.x, c.y, c.r
    )

    crater.addColorStop(0, '#75685B')
    crater.addColorStop(0.65, '#302B2C')
    crater.addColorStop(1, '#544B46')

    ellipse(
      c.x,
      c.y,
      c.r * 0.88,
      c.r * 0.68,
      crater
    )
  }

  // Surface cracks

  X.strokeStyle = '#211D2377'
  X.lineWidth = 1.3

  X.beginPath()
  X.moveTo(-r * 0.8, -r * 0.25)
  X.lineTo(-r * 0.2, -r * 0.1)
  X.lineTo(r * 0.05, r * 0.25)
  X.lineTo(r * 0.7, r * 0.4)
  X.stroke()

  X.restore()
  X.restore()
}

// ============================================================
// STELLAR ENERGY CRYSTALS
// ============================================================

function drawEnergyCrystal(o, t) {
  const r = o.r
  const pulse = 1 + Math.sin(t * 4 + o.rot) * 0.08

  X.save()
  X.translate(o.x, o.y)
  X.scale(pulse, pulse)
  X.rotate(o.rot * 0.4)

  glow(0, 0, r * 2, '255,190,70', 0.25)

  // Three-dimensional crystal facets

  path('#FFF2C0', () => {
    X.moveTo(0, -r)
    X.lineTo(-r * 0.65, -r * 0.25)
    X.lineTo(0, r * 0.15)
  })

  path('#E9A93B', () => {
    X.moveTo(0, -r)
    X.lineTo(r * 0.65, -r * 0.25)
    X.lineTo(0, r * 0.15)
  })

  path('#FFCD65', () => {
    X.moveTo(-r * 0.65, -r * 0.25)
    X.lineTo(0, r * 0.15)
    X.lineTo(0, r)
  })

  path('#9E5A19', () => {
    X.moveTo(r * 0.65, -r * 0.25)
    X.lineTo(0, r * 0.15)
    X.lineTo(0, r)
  })

  X.strokeStyle = '#FFF3B9'
  X.lineWidth = 1.1

  X.beginPath()
  X.moveTo(0, -r)
  X.lineTo(0, r * 0.15)
  X.lineTo(-r * 0.65, -r * 0.25)
  X.stroke()

  glow(
    -r * 0.15,
    -r * 0.55,
    r * 0.4,
    '255,245,180',
    0.7
  )

  X.restore()
}

// ============================================================
// SUPER LASER ENERGY CELL
// ============================================================

function drawPowerCell(o, t) {
  const r = o.r

  X.save()
  X.translate(o.x, o.y)
  X.rotate(Math.sin(t * 2) * 0.18)

  glow(0, 0, r * 2, '50,190,255', 0.35)

  // Metallic energy capsule

  path(
    gradient(
      -r, 0, r, 0,
      ['#223A51', '#9AB9CC', '#E2F4FF', '#36546A']
    ),
    () => {
      X.moveTo(-r * 0.5, -r)
      X.lineTo(r * 0.5, -r)
      X.lineTo(r * 0.7, -r * 0.7)
      X.lineTo(r * 0.7, r * 0.7)
      X.lineTo(r * 0.5, r)
      X.lineTo(-r * 0.5, r)
      X.lineTo(-r * 0.7, r * 0.7)
      X.lineTo(-r * 0.7, -r * 0.7)
    }
  )

  // Transparent energy chamber

  X.fillStyle = '#102E49'

  X.fillRect(
    -r * 0.48,
    -r * 0.65,
    r * 0.96,
    r * 1.3
  )

  const energy = X.createRadialGradient(
    0, 0, 1,
    0, 0, r * 0.7
  )

  energy.addColorStop(0, '#FFFFFF')
  energy.addColorStop(0.3, '#9AF5FF')
  energy.addColorStop(0.7, '#159EFF')
  energy.addColorStop(1, '#004B9B')

  ellipse(
    0, 0,
    r * 0.38,
    r * 0.57,
    energy
  )

  // Energy pulse

  X.strokeStyle = '#B8F5FF'
  X.lineWidth = 2

  X.beginPath()

  for (let i = 0; i <= 20; i++) {
    const p = i / 20

    const x =
      -r * 0.32 + p * r * 0.64

    const y =
      Math.sin(p * 18 + t * 12) * r * 0.15

    if (i === 0) X.moveTo(x, y)
    else X.lineTo(x, y)
  }

  X.stroke()

  X.restore()
}

// ============================================================
// ASTEROID EXPLOSION
// ============================================================

function destroyAsteroid(o, game) {
  if (o.dead) return

  o.dead = true

  add(ASTEROID_POINTS, o.x, o.y)

  burst(o.x, o.y, '#FFB347', 28)
  burst(o.x, o.y, '#D8C6AF', 16)

  ring(o.x, o.y, 85, '#FFBD78')

  game.explosions.push({
    x: o.x,
    y: o.y,
    life: 0.65,
    maxLife: 0.65
  })

  // Flying rock fragments

  for (let i = 0; i < 12; i++) {
    const a = Math.random() * TAU
    const speed = 70 + Math.random() * 180

    game.debris.push({
      x: o.x,
      y: o.y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      r: 2 + Math.random() * 6,
      rot: Math.random() * TAU,
      spin: (Math.random() - 0.5) * 10,
      life: 0.7 + Math.random() * 0.5
    })
  }

  G.shake = Math.max(G.shake, 0.12)

  sfx(85, 0.3, 'sawtooth')
  sfx(160, 0.15, 'triangle')
}

// ============================================================
// EXPLOSION RENDERING
// ============================================================

function drawExplosion(e) {
  const p = 1 - e.life / e.maxLife
  const r = 12 + p * 85

  X.save()
  X.globalAlpha = 1 - p

  glow(e.x, e.y, r, '255,105,25', 0.7)
  glow(e.x, e.y, r * 0.6, '255,190,65', 0.8)
  glow(e.x, e.y, r * 0.25, '255,245,210', 0.9)

  X.strokeStyle = '#FFCA86'
  X.lineWidth = 2 * (1 - p)

  X.beginPath()
  X.arc(e.x, e.y, r, 0, TAU)
  X.stroke()

  X.restore()
}

// ============================================================
// CINEMATIC LASER BEAM
// ============================================================

function drawLaser(beam) {
  const alpha = beam.life / beam.maxLife
  const width = beam.power ? 42 : 9

  X.save()

  X.globalAlpha = alpha

  // Outer plasma glow

  const outer = gradient(
    beam.x - width,
    0,
    beam.x + width,
    0,
    [
      '#0088FF00',
      '#149EFF88',
      '#B9F5FF',
      '#149EFF88',
      '#0088FF00'
    ]
  )

  X.fillStyle = outer

  X.fillRect(
    beam.x - width,
    beam.endY,
    width * 2,
    Math.max(0, beam.y - beam.endY)
  )

  // Bright laser core

  X.shadowColor = '#65CFFF'
  X.shadowBlur = 18

  X.fillStyle = '#E7FAFF'

  const core = beam.power ? 7 : 2.5

  X.fillRect(
    beam.x - core,
    beam.endY,
    core * 2,
    Math.max(0, beam.y - beam.endY)
  )

  X.shadowBlur = 0

  // Muzzle flash

  glow(
    beam.x,
    beam.y,
    beam.power ? 45 : 22,
    '100,220,255',
    0.85
  )

  X.restore()
}

// ============================================================
// MAIN GAME
// ============================================================

export default {
  goal: 200,

  trail: '#65CFFF',

  pname: 'SUPER LASER',

  hint:
    'Collect energy crystals, avoid asteroids and click to fire lasers!',

  // ==========================================================
  // BACKGROUND
  // ==========================================================

  bg(t) {
    const space = gradient(
      0, 0, W, H,
      [
        '#02040D',
        '#080D24',
        '#10132D',
        '#050713'
      ]
    )

    X.fillStyle = space
    X.fillRect(0, 0, W, H)

    drawNebula(t)

    drawGalaxy(W * 0.3, H * 0.28, t)

    drawPlanet(
      W * 0.82 + Math.sin(t * 0.05) * 12,
      H * 0.28,
      82,
      t
    )

    // Parallax starfield

    for (const s of backgroundStars) {
      const y = (s.y + t * s.speed) % H

      const a =
        s.brightness *
        (0.75 + Math.sin(t * 2 + s.phase) * 0.25)

      ellipse(
        s.x,
        y,
        s.size,
        s.size,
        `rgba(220,235,255,${a})`
      )

      if (s.size > 1.6) {
        glow(
          s.x,
          y,
          s.size * 4,
          '180,210,255',
          0.15
        )
      }
    }

    // Dark edges for cinematic depth

    const vignette = X.createRadialGradient(
      W / 2, H / 2, H * 0.2,
      W / 2, H / 2, W * 0.7
    )

    vignette.addColorStop(0, '#00000000')
    vignette.addColorStop(1, '#00000088')

    X.fillStyle = vignette
    X.fillRect(0, 0, W, H)
  },

  // ==========================================================
  // INITIALIZATION
  // ==========================================================

  init() {
    this.objects = []
    this.explosions = []
    this.debris = []
    this.beams = []

    this.cd = 0
    this.cool = 0
    this.t = 0

    this.hurt = 0
    this.tilt = 0
    this.lastX = M.sx

    this.message = ''
    this.messageTimer = 0
  },

  // ==========================================================
  // UPDATE
  // ==========================================================

  update(dt) {
    const hard = G.diff === 'fast'
    const easy = G.diff === 'slow'

    const sp =
      S[G.diff].sp * (hard ? 1.15 : 1)

    this.t += dt
    this.cd -= dt

    this.cool = Math.max(0, this.cool - dt)
    this.hurt = Math.max(0, this.hurt - dt)

    this.messageTimer = Math.max(
      0,
      this.messageTimer - dt
    )

    // Smooth spacecraft banking

    const movement = M.sx - this.lastX

    const targetTilt = Math.max(
      -0.28,
      Math.min(0.28, movement * 0.018)
    )

    this.tilt +=
      (targetTilt - this.tilt) *
      Math.min(1, dt * 9)

    this.lastX = M.sx

    // ========================================================
    // SPAWN OBJECTS
    // ========================================================

    if (this.cd <= 0) {
      this.cd =
        (hard ? 0.42 : easy ? 0.85 : 0.62) / sp

      const k = Math.random()

      const starChance =
        easy ? 0.65 : hard ? 0.40 : 0.53

      const powerChance =
        easy ? 0.10 : hard ? 0.05 : 0.07

      const x = 45 + Math.random() * (W - 90)

      const speed =
        (85 + Math.random() * 65) * sp

      if (k < starChance) {
        this.objects.push({
          type: 'energy',
          x,
          y: -40,
          r: 21,
          vy: speed,
          vx: 0,
          rot: Math.random() * TAU,
          spin: 1,
          dead: false
        })
      }

      else if (k > 1 - powerChance) {
        this.objects.push({
          type: 'power',
          x,
          y: -40,
          r: 23,
          vy: speed * 0.85,
          vx: 0,
          rot: 0,
          spin: 0.5,
          dead: false
        })
      }

      else {
        this.objects.push(
          createAsteroid(x, speed)
        )
      }
    }

    // ========================================================
    // OBJECT MOVEMENT AND COLLISION
    // ========================================================

    const player = {
      x: M.sx,
      y: M.sy
    }

    for (const o of this.objects) {
      if (o.dead) continue

      o.y += o.vy * dt
      o.x += o.vx * dt
      o.rot += o.spin * dt

      const distance =
        o.type === 'asteroid'
          ? o.r * 0.85 + SHIP_SIZE * 0.85
          : o.r + SHIP_SIZE

      if (!near(o, player, distance)) {
        continue
      }

      // Collect stellar energy

      if (o.type === 'energy') {
        o.dead = true

        add(STAR_POINTS, o.x, o.y)

        burst(o.x, o.y, '#FFD477', 12)

        sfx(
          600 + Math.min(G.combo, 15) * 35,
          0.12,
          'sine'
        )
      }

      // Collect super laser power

      else if (o.type === 'power') {
        o.dead = true

        add(POWER_POINTS, o.x, o.y)

        givePower(8)

        burst(o.x, o.y, '#83E6FF', 25)

        this.message = 'SUPER LASER ACTIVATED'
        this.messageTimer = 1.8
      }

      // Asteroid collision

      else if (
        o.type === 'asteroid' &&
        this.hurt <= 0
      ) {
        o.dead = true

        add(
          -COLLISION_PENALTY,
          o.x,
          o.y
        )

        this.hurt = 1.3

        G.shake = 0.3

        burst(
          M.sx,
          M.sy,
          '#FF795E',
          18
        )

        ring(
          M.sx,
          M.sy,
          65,
          '#FF5757'
        )

        this.message = 'ASTEROID IMPACT! -5 POINTS'
        this.messageTimer = 1.5

        sfx(100, 0.3, 'sawtooth')
      }
    }

    this.objects = this.objects.filter(
      o => !o.dead && o.y < H + 90
    )

    // ========================================================
    // UPDATE EXPLOSIONS
    // ========================================================

    for (const e of this.explosions) {
      e.life -= dt
    }

    this.explosions = this.explosions.filter(
      e => e.life > 0
    )

    // ========================================================
    // UPDATE ROCK DEBRIS
    // ========================================================

    for (const d of this.debris) {
      d.x += d.vx * dt
      d.y += d.vy * dt
      d.rot += d.spin * dt
      d.life -= dt
    }

    this.debris = this.debris.filter(
      d => d.life > 0
    )

    // ========================================================
    // UPDATE LASERS
    // ========================================================

    for (const b of this.beams) {
      b.life -= dt
    }

    this.beams = this.beams.filter(
      b => b.life > 0
    )
  },

  // ==========================================================
  // CLICK TO FIRE LASER
  // ==========================================================

  click(x, y) {
    if (this.cool > 0) return

    const power = G.power > 0

    const width = power ? 80 : 28

    this.cool = power ? 0.08 : 0.2

    let hit = false
    let best = null
    let endY = 0

    for (const o of this.objects) {
      if (
        o.dead ||
        o.type !== 'asteroid' ||
        o.y >= y ||
        Math.abs(o.x - x) >= o.r + width
      ) {
        continue
      }

      if (power) {
        destroyAsteroid(o, this)
        hit = true
      }

      else if (!best || o.y > best.y) {
        best = o
      }
    }

    if (best) {
      destroyAsteroid(best, this)

      endY = best.y
      hit = true
    }

    this.beams.push({
      x,
      y: Math.max(0, y - SHIP_SIZE * 1.3),
      endY,
      power,
      life: 0.18,
      maxLife: 0.18
    })

    // Laser sound

    sfx(
      power ? 950 : 700,
      0.08,
      'triangle'
    )

    if (hit) {
      G.hits++
    }
  },

  // ==========================================================
  // RENDER GAME
  // ==========================================================

  draw() {
    // Draw collectible objects and hazards

    for (const o of this.objects) {
      if (o.dead) continue

      if (o.type === 'energy') {
        drawEnergyCrystal(o, this.t)
      }

      else if (o.type === 'power') {
        drawPowerCell(o, this.t)
      }

      else {
        drawAsteroid(o)
      }
    }

    // Draw laser beams

    for (const beam of this.beams) {
      drawLaser(beam)
    }

    // Draw asteroid explosions

    for (const e of this.explosions) {
      drawExplosion(e)
    }

    // Draw flying rock fragments

    for (const d of this.debris) {
      X.save()

      X.translate(d.x, d.y)
      X.rotate(d.rot)

      X.globalAlpha = Math.min(1, d.life * 2)

      path('#8D8177', () => {
        X.moveTo(-d.r, -d.r * 0.4)
        X.lineTo(d.r * 0.2, -d.r)
        X.lineTo(d.r, d.r * 0.3)
        X.lineTo(-d.r * 0.4, d.r)
      })

      X.restore()
    }

    // Player spacecraft

    drawSpacecraft(
      M.sx,
      M.sy,
      SHIP_SIZE,
      this.t,
      this.tilt,
      this.hurt
    )

    // ========================================================
    // SUPER LASER STATUS
    // ========================================================

    if (G.power > 0) {
      X.save()

      const barW = 180
      const barX = 24
      const barY = H - 46

      X.fillStyle = '#09192DDD'
      X.fillRect(barX, barY, barW, 28)

      X.font = 'bold 11px Arial'
      X.textAlign = 'left'
      X.textBaseline = 'middle'
      X.fillStyle = '#A8E9FF'

      X.fillText(
        `SUPER LASER  ${Math.ceil(G.power)}s`,
        barX + 8,
        barY + 9
      )

      X.fillStyle = '#193B58'

      X.fillRect(
        barX + 8,
        barY + 18,
        barW - 16,
        4
      )

      X.fillStyle = '#68DCFF'

      X.fillRect(
        barX + 8,
        barY + 18,
        (barW - 16) * Math.min(1, G.power / 8),
        4
      )

      X.restore()
    }

    // ========================================================
    // WARNING MESSAGE - BOTTOM CENTRE
    // Prevent overlap with top instructions
    // ========================================================

    if (this.messageTimer > 0) {
      const danger =
        this.message.includes('IMPACT')

      const width = 320
      const height = 34
      const x = (W - width) / 2
      const y = H - 65

      X.save()

      X.globalAlpha = Math.min(
        1,
        this.messageTimer * 2
      )

      X.fillStyle =
        danger ? '#641E30EE' : '#103C58EE'

      X.beginPath()
      X.roundRect(x, y, width, height, 8)
      X.fill()

      X.strokeStyle =
        danger ? '#FF657788' : '#65CFFF88'

      X.lineWidth = 1
      X.stroke()

      X.font = 'bold 13px Arial'
      X.textAlign = 'center'
      X.textBaseline = 'middle'
      X.fillStyle = '#FFFFFF'

      X.fillText(
        this.message,
        W / 2,
        y + height / 2
      )

      X.restore()
    }
  }
}