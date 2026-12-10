
import {
  X, W, H, M, G,
  add, burst, confetti, ring, sfx, finishGame
} from '../engine/engine'

// ======================================================
// MOTRIX - CANDY BOWLING
// Sweet Strike Adventure
// ======================================================

const TAU = Math.PI * 2

const C = {
  ink: '#59476F',
  muted: '#9785A7',
  pink: '#EFA4C3',
  purple: '#B59BDF',
  blue: '#A5D9EF',
  mint: '#B8DFC8',
  yellow: '#F8D994',
  cream: '#FFF8ED',
  white: '#FFFFFF',
  green: '#6FA98B',
  red: '#CB788D'
}

const BALL_COLORS = [
  ['#FFD2E7', '#E88DB7', '#B95D96'],
  ['#D9C9FF', '#A98ADC', '#7655B1'],
  ['#D1F2FF', '#86C7E6', '#5395C1'],
  ['#DDF7D8', '#9DD5B2', '#609D86']
]

const PIN_COLORS = [
  '#F2A0BC',
  '#AC92DD',
  '#8ACCE5',
  '#F1C66F',
  '#8BC9A5'
]

// ======================================================
// GAME STATE
// ======================================================

let settings
let roundNumber
let attempt
let pins
let particles
let phase
let clock
let aim
let ball
let ballColor
let knockedThisRound
let totalPins
let strikes
let spares
let streak
let message
let messageColor
let banner
let bannerTime
let phaseTime
let buttons
let finished

// ======================================================
// BACKGROUND MUSIC
// ======================================================

const MELODY = [
  523.25, 659.25, 783.99, 659.25,
  587.33, 698.46, 880.00, 698.46,
  659.25, 783.99, 987.77, 783.99,
  698.46, 880.00, 783.99, 659.25,

  523.25, 587.33, 659.25, 783.99,
  880.00, 783.99, 659.25, 587.33,
  698.46, 659.25, 587.33, 523.25,
  587.33, 659.25, 523.25, 0
]

let musicEnabled = true
let musicTimer = 0
let musicIndex = 0

function updateMusic(dt) {
  if (!musicEnabled || finished) return

  musicTimer -= dt

  if (musicTimer <= 0) {
    musicTimer += .34

    const note =
      MELODY[musicIndex % MELODY.length]

    musicIndex++

    if (note > 0) {
      sfx(note, .16, 'sine')
    }
  }
}

// ======================================================
// ENHANCED BOWLING SOUND EFFECTS
// ======================================================

let rollingSoundTimer = 0
let soundQueue = []
let lastPinSound = -10
let lastSettleSound = -10

function queueSound(delay, frequency, duration, wave) {
  soundQueue.push({
    time: clock + delay,
    frequency,
    duration,
    wave
  })
}

function updateSoundQueue() {
  soundQueue = soundQueue.filter(sound => {
    if (clock >= sound.time) {
      sfx(
        sound.frequency,
        sound.duration,
        sound.wave
      )

      return false
    }

    return true
  })
}

function playBowlingSound(type, strength = 1) {
  switch (type) {
    case 'release':
      sfx(130, .15, 'sine')
      sfx(85, .20, 'triangle')
      break

    case 'rolling':
      sfx(
        45 + Math.random() * 25,
        .10,
        'triangle'
      )
      break

    case 'impact':
      sfx(65, .22, 'triangle')
      sfx(110, .10, 'square')

      queueSound(
        .035,
        240 + strength * 90,
        .09,
        'triangle'
      )

      queueSound(
        .075,
        95,
        .12,
        'triangle'
      )
      break

    case 'pin':
      // Avoid excessive overlapping sounds.
      if (clock - lastPinSound < .035) break

      lastPinSound = clock

      sfx(
        180 + Math.random() * 220,
        .08,
        'triangle'
      )

      queueSound(
        .035,
        90 + Math.random() * 70,
        .09,
        'square'
      )
      break

    case 'bounce':
      sfx(
        110 + Math.random() * 90,
        .08,
        'triangle'
      )
      break

    case 'settle':
      if (clock - lastSettleSound < .08) break

      lastSettleSound = clock

      sfx(75, .08, 'triangle')
      break

    case 'strike':
      sfx(523.25, .18, 'sine')

      queueSound(.12, 659.25, .18, 'triangle')
      queueSound(.24, 783.99, .20, 'sine')
      queueSound(.36, 1046.50, .45, 'triangle')
      queueSound(.48, 1318.51, .30, 'sine')
      break

    case 'spare':
      sfx(659.25, .18, 'sine')

      queueSound(.13, 783.99, .20, 'triangle')
      queueSound(.26, 1046.50, .35, 'sine')
      break

    case 'miss':
      sfx(140, .22, 'sine')

      queueSound(
        .15, 95, .25, 'triangle'
      )
      break

    case 'ready':
      sfx(660, .10, 'sine')

      queueSound(
        .10, 880, .13, 'triangle'
      )
      break
  }
}

function updateRollingSound(dt) {
  if (phase !== 'rolling') {
    rollingSoundTimer = 0
    return
  }

  rollingSoundTimer -= dt

  if (rollingSoundTimer <= 0) {
    playBowlingSound('rolling')

    rollingSoundTimer =
      .09 + (1 - ball.energy) * .07
  }
}

// ======================================================
// DIFFICULTY SETTINGS
// ======================================================

function difficulty() {
  if (G.diff === 'slow' || G.diff === 'easy') {
    return {
      name: 'Easy',
      rounds: 3,
      rows: 3,
      ballRadius: 32,
      physicalRadius: .145,
      pinRadius: .065,
      guidance: true,
      speed: 1.05,
      impact: 1.15,
      spacing: .28,
      fallThreshold: .25
    }
  }

  if (G.diff === 'fast' || G.diff === 'hard') {
    return {
      name: 'Hard',
      rounds: 7,
      rows: 4,
      ballRadius: 23,
      physicalRadius: .095,
      pinRadius: .060,
      guidance: false,
      speed: 1.15,
      impact: .85,
      spacing: .31,
      fallThreshold: .38
    }
  }

  return {
    name: 'Normal',
    rounds: 5,
    rows: 4,
    ballRadius: 27,
    physicalRadius: .12,
    pinRadius: .063,
    guidance: false,
    speed: 1.10,
    impact: 1,
    spacing: .29,
    fallThreshold: .32
  }
}

// ======================================================
// DRAWING UTILITIES
// ======================================================

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

function gradient(x, y, x2, y2, colors) {
  const g = X.createLinearGradient(x, y, x2, y2)

  colors.forEach((color, i) => {
    g.addColorStop(
      i / (colors.length - 1),
      color
    )
  })

  return g
}

function round(x, y, w, h, r, fill, stroke) {
  X.beginPath()

  X.roundRect(
    x, y,
    Math.max(0, w),
    Math.max(0, h),
    r
  )

  X.fillStyle = fill
  X.fill()

  if (stroke) {
    X.strokeStyle = stroke
    X.lineWidth = 1.2
    X.stroke()
  }
}

function oval(x, y, rx, ry, color) {
  X.beginPath()

  X.ellipse(
    x, y,
    Math.max(0, rx),
    Math.max(0, ry),
    0, 0, TAU
  )

  X.fillStyle = color
  X.fill()
}

function circle(x, y, r, color) {
  oval(x, y, r, r, color)
}

function poly(points, color) {
  X.beginPath()

  points.forEach(([x, y], i) => {
    if (i === 0) X.moveTo(x, y)
    else X.lineTo(x, y)
  })

  X.closePath()
  X.fillStyle = color
  X.fill()
}

function line(x1, y1, x2, y2, color, width = 2) {
  X.beginPath()
  X.moveTo(x1, y1)
  X.lineTo(x2, y2)

  X.strokeStyle = color
  X.lineWidth = width
  X.lineCap = 'round'

  X.stroke()
}

function text(
  value, x, y,
  size = 16,
  color = C.ink,
  weight = 700,
  align = 'center'
) {
  X.save()

  X.font =
    `${weight} ${size}px "Trebuchet MS", sans-serif`

  X.textAlign = align
  X.textBaseline = 'middle'
  X.fillStyle = color

  X.fillText(String(value), x, y)

  X.restore()
}

function panel(x, y, w, h, r = 16) {
  X.save()

  X.shadowColor = '#79639420'
  X.shadowBlur = 14
  X.shadowOffsetY = 4

  round(x, y, w, h, r, C.white)

  X.restore()

  round(
    x, y, w, h, r,
    C.white,
    '#E9DFF0'
  )
}

function inside(x, y, b) {
  return (
    x >= b.x &&
    x <= b.x + b.w &&
    y >= b.y &&
    y <= b.y + b.h
  )
}

function button(id, label, x, y, w, h, color) {
  const b = { id, x, y, w, h }
  const hover = inside(M.sx, M.sy, b)

  round(
    x, y + 4,
    w, h, 12,
    '#D9CBE6'
  )

  round(
    x, y,
    w, h, 12,
    hover ? '#F0E5FF' : color
  )

  text(
    label,
    x + w / 2,
    y + h / 2,
    13
  )

  buttons.push(b)
}

// ======================================================
// DECORATIVE STARS
// ======================================================

function star(x, y, r, color, rotation = 0) {
  const points = []

  for (let i = 0; i < 10; i++) {
    const a =
      -Math.PI / 2 +
      i * Math.PI / 5 +
      rotation

    const d = i % 2 ? r * .43 : r

    points.push([
      x + Math.cos(a) * d,
      y + Math.sin(a) * d
    ])
  }

  poly(points, color)
}

function sparkle(x, y, r, color) {
  poly([
    [x, y - r],
    [x + r * .2, y - r * .2],
    [x + r, y],
    [x + r * .2, y + r * .2],
    [x, y + r],
    [x - r * .2, y + r * .2],
    [x - r, y],
    [x - r * .2, y - r * .2]
  ], color)
}

// ======================================================
// CANDY ENVIRONMENT
// ======================================================

function cloud(x, y, s) {
  X.save()

  X.translate(x, y)
  X.scale(s, s)

  oval(0, 10, 65, 19, '#FFFFFFAA')
  circle(-28, 0, 24, '#FFFFFFDD')
  circle(4, -12, 31, '#FFFFFFEE')
  circle(35, 0, 24, '#FFFFFFDD')

  X.restore()
}

function lollipop(x, y, r, color, rotation) {
  X.save()

  X.translate(x, y)

  round(
    -5, 0,
    10, 120, 4,
    '#FFF8E9'
  )

  circle(0, 0, r + 3, C.white)
  circle(0, 0, r, color)

  X.save()
  X.rotate(rotation)

  X.strokeStyle = '#FFFFFFAA'
  X.lineWidth = r * .20
  X.lineCap = 'round'

  X.beginPath()

  for (let i = 0; i <= 100; i++) {
    const a = i * .14
    const d = i / 100 * r * .88

    const px = Math.cos(a) * d
    const py = Math.sin(a) * d

    if (i === 0) X.moveTo(px, py)
    else X.lineTo(px, py)
  }

  X.stroke()
  X.restore()

  oval(
    -r * .30,
    -r * .45,
    r * .22,
    r * .09,
    '#FFFFFFAA'
  )

  X.restore()
}

function wrappedCandy(x, y, s, color, angle) {
  X.save()

  X.translate(x, y)
  X.rotate(angle)
  X.scale(s, s)

  poly([
    [-16, -7],
    [-35, -17],
    [-35, 17],
    [-16, 7]
  ], color)

  poly([
    [16, -7],
    [35, -17],
    [35, 17],
    [16, 7]
  ], color)

  oval(0, 0, 23, 17, color)
  oval(-5, -7, 12, 5, '#FFFFFF66')

  X.restore()
}

function candyMountain(x, y, w, h, color) {
  X.beginPath()

  X.moveTo(x - w / 2, y)

  X.bezierCurveTo(
    x - w * .25, y - h * .25,
    x - w * .20, y - h,
    x, y - h
  )

  X.bezierCurveTo(
    x + w * .20, y - h,
    x + w * .25, y - h * .25,
    x + w / 2, y
  )

  X.closePath()
  X.fillStyle = color
  X.fill()
}

function drawBackground(t) {
  X.fillStyle = gradient(
    0, 0, 0, H,
    ['#D9D4F5', '#F8DCEB', '#FFF0D7']
  )

  X.fillRect(0, 0, W, H)

  circle(795, 112, 54, '#FFF4BD88')
  circle(795, 112, 42, '#FFF8D7')

  cloud(
    120 + Math.sin(t * .25) * 18,
    115, .85
  )

  cloud(
    430 + Math.sin(t * .18) * 20,
    90, .65
  )

  cloud(850, 165, .75)

  candyMountain(
    80, 330, 300, 180,
    '#D4BDEB'
  )

  candyMountain(
    300, 330, 350, 140,
    '#EBC1D9'
  )

  candyMountain(
    720, 330, 340, 170,
    '#C6DDF2'
  )

  candyMountain(
    930, 330, 290, 210,
    '#D9C4ED'
  )

  X.fillStyle = gradient(
    0, 280, 0, H,
    ['#F9E6EE', '#E5D7F1']
  )

  X.fillRect(0, 280, W, H - 280)

  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 12; col++) {
      round(
        col * 80 + 2,
        300 + row * 65,
        76, 61, 10,
        (row + col) % 2
          ? '#FFFFFF20'
          : '#DCC8EB25'
      )
    }
  }

  lollipop(
    55, 340, 31,
    '#EFA2C4', t * .12
  )

  lollipop(
    120, 290, 24,
    '#BCA0E4', -t * .1
  )

  lollipop(
    905, 345, 31,
    '#9DD5E9', -t * .12
  )

  lollipop(
    840, 285, 23,
    '#F3C779', t * .1
  )

  wrappedCandy(
    83, 490, .9,
    '#ECA9C6', -.25
  )

  wrappedCandy(
    875, 480, .9,
    '#B69DE0', .35
  )

  for (let i = 0; i < 20; i++) {
    const px = (i * 137 + 31) % W
    const py = 100 + (i * 73) % 420

    sparkle(
      px,
      py + Math.sin(t + i) * 5,
      2 + Math.sin(t * 2 + i) * 1.2,
      '#FFFFFF88'
    )
  }
}

// ======================================================
// PERSPECTIVE LANE
// ======================================================

const LANE_TOP = 185
const LANE_BOTTOM = 542

function laneHalf(y) {
  const p = clamp(
    (y - LANE_TOP) /
    (LANE_BOTTOM - LANE_TOP),
    0, 1
  )

  return lerp(115, 285, p)
}

function laneX(u, y) {
  return W / 2 + u * laneHalf(y)
}

function project(u, z) {
  const y = lerp(510, 180, z)

  return {
    x: laneX(u, y),
    y
  }
}

function drawLane() {
  const cx = W / 2

  poly([
    [cx - 145, 178],
    [cx + 145, 178],
    [cx + 320, 557],
    [cx - 320, 557]
  ], '#8B6DAF30')

  poly([
    [cx - 145, 178],
    [cx + 145, 178],
    [cx + 307, 550],
    [cx - 307, 550]
  ], '#B69CD8')

  poly([
    [cx - 137, 185],
    [cx + 137, 185],
    [cx + 300, 542],
    [cx - 300, 542]
  ], '#9276BB')

  poly([
    [cx - 115, 185],
    [cx + 115, 185],
    [cx + 285, 542],
    [cx - 285, 542]
  ], gradient(
    cx, 185, cx, 542,
    ['#EFCBA4', '#FFF0D0', '#F6D8B3']
  ))

  for (let i = 0; i <= 16; i++) {
    const u = -1 + i / 8

    line(
      laneX(u, LANE_TOP),
      LANE_TOP,
      laneX(u, LANE_BOTTOM),
      LANE_BOTTOM,
      '#CB9D762B',
      1.2
    )
  }

  poly([
    [laneX(-.65, 185), 185],
    [laneX(-.42, 185), 185],
    [laneX(-.42, 542), 542],
    [laneX(-.65, 542), 542]
  ], '#FFFFFF18')

  for (let i = 0; i < 7; i++) {
    const u = (i - 3) * .19
    const px = laneX(u, 405)

    poly([
      [px, 397],
      [px - 5, 409],
      [px + 5, 409]
    ], '#C79E8266')
  }

  line(
    laneX(-1, 480), 480,
    laneX(1, 480), 480,
    '#BA9479AA', 3
  )

  round(
    cx - 132, 160,
    264, 40, 12,
    '#A88BCF'
  )

  round(
    cx - 121, 167,
    242, 26, 9,
    '#FFF2DF'
  )

  text(
    'SWEET STRIKE',
    cx, 180, 14,
    '#9471B7'
  )

  for (let i = 0; i < 9; i++) {
    const px = cx - 112 + i * 28

    const glowColor =
      phase === 'roundEnd' && bannerTime > 0
        ? '#FFE9A3'
        : PIN_COLORS[i % 5]

    circle(px, 155, 5, glowColor)
    circle(px - 1, 153, 1.8, C.white)
  }
}

// ======================================================
// BOWLING PIN DRAWING
// ======================================================

function drawPin(pin) {
  const pos = project(pin.u, pin.z)

  const scale =
    lerp(1.35, .72, clamp(pin.z, 0, 1))

  const fallen =
    pin.state === 'fallen' ||
    pin.state === 'falling'

  oval(
    pos.x,
    pos.y + 3,
    fallen ? 22 : 11,
    fallen ? 6 : 4,
    '#8B6B7133'
  )

  X.save()
  X.translate(pos.x, pos.y)

  if (fallen) {
    X.rotate(pin.angle)

    const flatten =
      1 - Math.min(1, pin.fallTime / .55) * .20

    X.scale(scale, scale * flatten)
  } else {
    X.rotate(pin.wobble || 0)
    X.scale(scale, scale)
  }

  const body = gradient(
    -15, 0, 15, 0,
    ['#DDD4E5', '#FFFFFF', '#F9EAF1']
  )

  X.beginPath()
  X.moveTo(-10, 0)

  X.bezierCurveTo(
    -20, -12,
    -13, -27,
    -7, -36
  )

  X.bezierCurveTo(
    -3, -43,
    -7, -48,
    -8, -54
  )

  X.bezierCurveTo(
    -13, -73,
    13, -73,
    8, -54
  )

  X.bezierCurveTo(
    7, -48,
    3, -43,
    7, -36
  )

  X.bezierCurveTo(
    13, -27,
    20, -12,
    10, 0
  )

  X.closePath()

  X.fillStyle = body
  X.fill()

  X.strokeStyle = '#D6C5DD'
  X.lineWidth = .9
  X.stroke()

  round(
    -7, -48,
    14, 5, 2,
    pin.color
  )

  round(
    -7, -40,
    14, 4, 2,
    pin.color
  )

  oval(-5, -60, 3, 5, '#FFFFFF')
  oval(-7, -18, 3, 8, '#FFFFFFBB')

  star(0, -17, 6, pin.color)

  X.restore()
}

// ======================================================
// BOWLING BALL DRAWING
// ======================================================

function drawBall(x, y, radius, rotation) {
  X.save()

  X.translate(x, y)

  oval(
    0, radius * .85,
    radius * .85,
    radius * .25,
    '#6C547C30'
  )

  const colors = BALL_COLORS[ballColor]

  const g = X.createRadialGradient(
    -radius * .35,
    -radius * .45,
    radius * .08,
    0, 0, radius
  )

  g.addColorStop(0, colors[0])
  g.addColorStop(.55, colors[1])
  g.addColorStop(1, colors[2])

  circle(0, 0, radius, g)

  X.save()

  X.beginPath()
  X.arc(0, 0, radius - 1, 0, TAU)
  X.clip()

  X.rotate(rotation)

  X.beginPath()
  X.moveTo(-radius, radius * .4)

  X.bezierCurveTo(
    -radius * .2, -radius * .8,
    radius * .4, radius * .9,
    radius, -radius * .2
  )

  X.strokeStyle = '#FFFFFF35'
  X.lineWidth = radius * .3
  X.stroke()

  circle(
    -radius * .22,
    -radius * .25,
    radius * .11,
    colors[2]
  )

  circle(
    radius * .20,
    -radius * .25,
    radius * .11,
    colors[2]
  )

  circle(
    0,
    radius * .12,
    radius * .13,
    colors[2]
  )

  X.restore()

  oval(
    -radius * .30,
    -radius * .55,
    radius * .30,
    radius * .12,
    '#FFFFFFBB'
  )

  sparkle(
    radius * .55,
    -radius * .50,
    radius * .14,
    '#FFFFFF'
  )

  X.restore()
}

// ======================================================
// CREATE BOWLING PINS
// ======================================================

function createPins() {
  pins = []

  const rows = settings.rows

  const shift =
    settings.name === 'Hard'
      ? Math.sin(roundNumber * 1.8) * .10
      : 0

  let index = 0

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col <= row; col++) {
      const u =
        (col - row / 2) *
        settings.spacing +
        shift

      const z = .69 + row * .085

      pins.push({
        id: index,

        u,
        z,

        vx: 0,
        vz: 0,

        angle: 0,
        targetAngle: 0,

        wobble: 0,
        wobbleTime: 0,

        fallTime: 0,
        force: 0,

        bounced: false,

        state: 'standing',

        color:
          PIN_COLORS[
            index % PIN_COLORS.length
          ],

        contacts: new Set()
      })

      index++
    }
  }
}

// ======================================================
// ROUND INITIALIZATION
// ======================================================

function startRound() {
  createPins()

  attempt = 1
  knockedThisRound = 0

  phase = 'aim'
  phaseTime = 0
  aim = 0

  ball = {
    u: 0,
    z: 0,

    vx: 0,
    vz: settings.speed,

    rotation: 0,
    energy: 1,

    hit: false,
    gutter: false,

    contacts: new Set()
  }

  banner = ''
  bannerTime = 0

  message =
    'Move your cursor to aim, then click to bowl!'

  messageColor = C.ink
}

function standingPins() {
  return pins.filter(
    p => p.state === 'standing'
  )
}

function notify(value, color = C.ink) {
  message = value
  messageColor = color
}

// ======================================================
// CANDY PARTICLES
// ======================================================

function candyBurst(x, y, count = 25) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x,
      y,

      vx: (Math.random() - .5) * 260,
      vy: -60 - Math.random() * 180,

      life: 1 + Math.random() * .6,

      size: 3 + Math.random() * 5,

      color: PIN_COLORS[i % 5],

      rotation: Math.random() * TAU
    })
  }
}

function updateParticles(dt) {
  for (const p of particles) {
    p.x += p.vx * dt
    p.y += p.vy * dt

    p.vy += 180 * dt

    p.rotation += dt * 4
    p.life -= dt
  }

  particles = particles.filter(
    p => p.life > 0
  )
}

function drawParticles() {
  for (const p of particles) {
    X.save()

    X.globalAlpha =
      Math.min(1, p.life)

    star(
      p.x,
      p.y,
      p.size,
      p.color,
      p.rotation
    )

    X.restore()
  }
}

// ======================================================
// REALISTIC ARCADE PIN PHYSICS
// ======================================================

function knockPin(pin, dx, dz, force) {
  if (pin.state !== 'standing') {
    return false
  }

  // Weak impacts cause wobbling only.

  if (force < settings.fallThreshold) {
    pin.wobbleTime = .65

    pin.wobble =
      (dx < 0 ? -1 : 1) *
      Math.min(.20, force * .5)

    return false
  }

  const length = Math.hypot(dx, dz) || 1

  const nx = dx / length
  const nz = dz / length

  pin.state = 'falling'
  pin.fallTime = 0
  pin.force = force
  pin.bounced = false

  pin.vx = nx * force * .65
  pin.vz = nz * force * .40

  const direction =
    Math.abs(nx) > .05
      ? Math.sign(nx)
      : Math.random() < .5 ? -1 : 1

  pin.angle = pin.wobble || 0

  pin.targetAngle =
    direction *
    (Math.PI / 2 + Math.random() * .15)

  pin.wobble = 0
  pin.wobbleTime = 0

  knockedThisRound++
  totalPins++

  const pos = project(pin.u, pin.z)

  add(10, pos.x, pos.y - 15)

  burst(
    pos.x,
    pos.y - 10,
    pin.color,
    5
  )

  // New clattering sound.

  playBowlingSound('pin', force)

  return true
}

// ======================================================
// BALL-TO-PIN COLLISION
// ======================================================

function checkBallCollision() {
  if (ball.gutter) return

  for (const pin of pins) {
    if (pin.state !== 'standing') continue

    if (ball.contacts.has(pin.id)) continue

    const dx = pin.u - ball.u
    const dz = (pin.z - ball.z) * 3

    const distance = Math.hypot(dx, dz)

    const contactRadius =
      settings.physicalRadius +
      settings.pinRadius

    if (distance > contactRadius) continue

    ball.contacts.add(pin.id)

    const precision = clamp(
      1 - Math.abs(dx) / contactRadius,
      0, 1
    )

    const force =
      (.22 + precision * .90) *
      settings.impact *
      ball.energy

    const directionX =
      Math.abs(dx) < .015
        ? (Math.random() - .5) * .20
        : dx

    const knocked = knockPin(
      pin,
      directionX,
      Math.max(.06, dz),
      force
    )

    if (knocked) {
      // Powerful first impact sound.

      if (!ball.hit) {
        playBowlingSound('impact', force)
      }

      ball.hit = true

      ball.energy = Math.max(
        .18,
        ball.energy - force * .18
      )

      ball.vz *= .89

      ball.vx -=
        Math.sign(directionX) *
        force * .065

      const pos = project(pin.u, pin.z)

      ring(
        pos.x,
        pos.y - 8,
        18,
        '#FFFFFF'
      )
    } else {
      ball.energy *= .94
      ball.vz *= .96

      ball.vx -=
        Math.sign(directionX) * .025

      sfx(190, .07, 'sine')
    }
  }
}

// ======================================================
// PIN-TO-PIN COLLISION
// ======================================================

function checkPinCollision(pin) {
  if (pin.force < .12) return

  for (const other of pins) {
    if (other === pin) continue
    if (other.state !== 'standing') continue
    if (pin.contacts.has(other.id)) continue

    const dx = other.u - pin.u
    const dz = (other.z - pin.z) * 3

    const distance = Math.hypot(dx, dz)

    const tilt =
      Math.abs(Math.sin(pin.angle))

    const reach =
      settings.pinRadius * 2 +
      tilt * .10

    if (distance > reach) continue

    const approach =
      pin.vx * dx +
      pin.vz * dz * 3

    if (approach <= 0) continue

    pin.contacts.add(other.id)

    const transfer =
      pin.force *
      (
        settings.name === 'Easy'
          ? .72
          : settings.name === 'Normal'
            ? .60
            : .50
      )

    knockPin(
      other,
      dx,
      dz,
      transfer
    )

    pin.force *= .60
    pin.vx *= .65
    pin.vz *= .65
  }
}

// ======================================================
// UPDATE FALLING PINS
// ======================================================

function updatePins(dt) {
  for (const pin of pins) {
    if (pin.state === 'standing') {
      if (pin.wobbleTime > 0) {
        pin.wobbleTime -= dt

        pin.wobble =
          Math.sin(pin.wobbleTime * 22) *
          pin.wobbleTime * .20
      } else {
        pin.wobble = 0
      }

      continue
    }

    if (pin.state !== 'falling') continue

    pin.fallTime += dt

    pin.u += pin.vx * dt
    pin.z += pin.vz * dt

    // Friction.

    pin.vx *= Math.exp(-2.7 * dt)
    pin.vz *= Math.exp(-2.5 * dt)

    pin.force *= Math.exp(-1.1 * dt)

    if (Math.abs(pin.u) > 1.02) {
      pin.u = clamp(
        pin.u, -1.02, 1.02
      )

      pin.vx *= -.22
    }

    if (pin.z > 1.03) {
      pin.z = 1.03
      pin.vz *= -.18
    }

    const fallProgress = clamp(
      pin.fallTime / .55,
      0, 1
    )

    const ease =
      1 - Math.pow(1 - fallProgress, 3)

    pin.angle =
      pin.targetAngle * ease

    // Sound when the pin lands.

    if (
      pin.fallTime >= .55 &&
      !pin.bounced
    ) {
      pin.bounced = true

      playBowlingSound('bounce')
    }

    // Small physical bounce.

    if (
      pin.fallTime > .55 &&
      pin.fallTime < .90
    ) {
      const bounceTime =
        pin.fallTime - .55

      pin.angle +=
        Math.sin(bounceTime * 22) *
        Math.exp(-bounceTime * 8) *
        .10
    }

    if (pin.fallTime < .95) {
      checkPinCollision(pin)
    }

    // Keep fallen pins visible.

    if (pin.fallTime >= 1.20) {
      playBowlingSound('settle')

      pin.state = 'fallen'
      pin.angle = pin.targetAngle

      pin.vx = 0
      pin.vz = 0
      pin.force = 0
    }
  }
}

// ======================================================
// ROLLING BALL
// ======================================================

function ballPosition() {
  const pos = project(ball.u, ball.z)

  const radius = lerp(
    settings.ballRadius,
    settings.ballRadius * .38,
    clamp(ball.z, 0, 1)
  )

  return {
    x: pos.x,
    y: pos.y,
    radius
  }
}

function rollBall() {
  if (phase !== 'aim') return

  pins = pins.filter(
    pin => pin.state === 'standing'
  )

  ball = {
    u: aim,
    z: 0,

    vx: 0,
    vz: settings.speed,

    rotation: 0,
    energy: 1,

    hit: false,
    gutter: false,

    contacts: new Set()
  }

  phase = 'rolling'
  phaseTime = 0

  rollingSoundTimer = 0

  notify('Here comes your candy ball!')

  playBowlingSound('release')
}

function updateBall(dt) {
  const steps = 8
  const subDt = dt / steps

  for (let i = 0; i < steps; i++) {
    ball.u += ball.vx * subDt
    ball.z += ball.vz * subDt

    ball.rotation +=
      subDt * ball.vz * 9

    ball.vx *= Math.exp(-.65 * subDt)
    ball.vz *= Math.exp(-.12 * subDt)

    ball.vz = Math.max(.24, ball.vz)

    // Gutter detection.

    if (
      Math.abs(ball.u) >
      1 - settings.physicalRadius * .35
    ) {
      ball.gutter = true

      ball.u = clamp(
        ball.u, -1.06, 1.06
      )
    }

    if (ball.z > .56) {
      checkBallCollision()
    }

    if (ball.z >= 1.08) {
      phase = 'settling'
      phaseTime = 0

      break
    }
  }
}

// ======================================================
// STRIKE AND SPARE REWARDS
// ======================================================

function celebrate(title, bonus) {
  banner = title
  bannerTime = 2.6

  add(bonus, W / 2, 270)

  confetti(
    W / 2, 260, 65
  )

  candyBurst(
    W / 2, 270, 45
  )

  ring(
    W / 2, 270, 65,
    '#F4CF83'
  )

  if (title === 'SWEET STRIKE!') {
    playBowlingSound('strike')
  } else {
    playBowlingSound('spare')
  }
}

function finishAttempt() {
  if (ball.hit) {
    G.hits++
  } else {
    G.combo = 0

    playBowlingSound('miss')
  }

  const remaining =
    standingPins().length

  if (remaining === 0) {
    streak++

    if (attempt === 1) {
      strikes++

      celebrate(
        'SWEET STRIKE!',
        50
      )

      notify(
        'Amazing! All pins knocked down in one roll!',
        C.green
      )
    } else {
      spares++

      celebrate(
        'SUPER SPARE!',
        25
      )

      notify(
        'Wonderful! You cleared every pin!',
        C.green
      )
    }

    phase = 'roundEnd'
    phaseTime = 0

    return
  }

  // Automatic second roll.

  if (attempt === 1) {
    attempt = 2

    phase = 'betweenRolls'
    phaseTime = 0

    notify(
      ball.hit
        ? `${remaining} pins left. Preparing your second roll...`
        : 'Almost! Preparing your second roll...'
    )

    return
  }

  streak = 0

  phase = 'roundEnd'
  phaseTime = 0

  notify(
    knockedThisRound > 0
      ? `Nice work! You knocked down ${knockedThisRound} pins!`
      : 'Keep practising! You can do it!'
  )
}

// ======================================================
// TOP GAME INFORMATION
// ======================================================

function drawHeader() {
  panel(
    32, 72,
    W - 64, 66, 17
  )

  text(
    'SWEET STRIKE ADVENTURE',
    52, 93, 18,
    C.ink, 800, 'left'
  )

  text(
    `${settings.name} Mode  /  Round ${roundNumber} of ${settings.rounds}`,
    52, 117, 12,
    C.muted, 600, 'left'
  )

  const start = 520
  const gap = 32

  for (let i = 0; i < settings.rounds; i++) {
    const active =
      i === roundNumber - 1

    const done =
      i < roundNumber - 1

    circle(
      start + i * gap,
      103,
      12,
      done
        ? C.mint
        : active
          ? C.purple
          : '#F0EAF5'
    )

    text(
      done ? '✓' : i + 1,
      start + i * gap,
      103, 11,
      done || active
        ? C.white
        : C.muted
    )
  }

  round(
    32, 144,
    W - 64, 7, 4,
    '#FFFFFF88'
  )

  round(
    32, 144,
    (W - 64) *
    roundNumber / settings.rounds,
    7, 4,
    '#B49ADB'
  )
}

// ======================================================
// LEFT SCOREBOARD
// ======================================================

function drawScoreboard() {
  panel(
    22, 195,
    155, 220
  )

  text(
    'BOWLING STATS',
    99, 218, 12
  )

  const stats = [
    ['PINS', totalPins, C.pink],
    ['STRIKES', strikes, C.yellow],
    ['SPARES', spares, C.mint],
    ['STREAK', streak, C.purple]
  ]

  stats.forEach(
    ([label, value, color], i) => {
      const y = 238 + i * 40

      round(
        34, y,
        131, 33, 9,
        '#FAF7FD'
      )

      circle(
        47, y + 16,
        5, color
      )

      text(
        label,
        59, y + 16,
        10, C.muted,
        700, 'left'
      )

      text(
        value,
        146, y + 16,
        18, C.ink
      )
    }
  )
}

// ======================================================
// RIGHT ROUND PANEL
// ======================================================

function drawRoundPanel() {
  panel(
    W - 177, 195,
    155, 180
  )

  text(
    'YOUR TURN',
    W - 99, 217, 13
  )

  for (let i = 0; i < 2; i++) {
    const x =
      W - 127 + i * 56

    circle(
      x, 254, 22,
      i + 1 === attempt
        ? '#E8DCF7'
        : '#F5F0F7'
    )

    text(
      i + 1,
      x, 254, 18,
      i + 1 === attempt
        ? '#8869B6'
        : '#C0B2CC'
    )
  }

  text(
    `Roll ${attempt} of 2`,
    W - 99, 291, 13
  )

  line(
    W - 158, 310,
    W - 40, 310,
    '#E9E0EF', 1
  )

  text(
    standingPins().length,
    W - 99, 335,
    25, '#9B7DC6'
  )

  text(
    'PINS REMAINING',
    W - 99, 357,
    10, C.muted
  )
}

// ======================================================
// BALL COLOUR SELECTOR
// ======================================================

function drawBallSelector() {
  panel(
    22, 429,
    155, 89
  )

  text(
    'CHOOSE YOUR BALL',
    99, 447, 10
  )

  for (let i = 0; i < 4; i++) {
    const x = 44 + i * 36
    const y = 482

    if (ballColor === i) {
      circle(
        x, y, 17,
        '#B69BDE'
      )
    }

    circle(
      x, y, 14,
      BALL_COLORS[i][1]
    )

    oval(
      x - 4,
      y - 5,
      5, 3,
      '#FFFFFF99'
    )

    buttons.push({
      id: `ball-${i}`,
      x: x - 17,
      y: y - 17,
      w: 34,
      h: 34
    })
  }
}

// ======================================================
// AIMING GUIDE
// ======================================================

function drawAim() {
  const pos = project(aim, 0)

  // Only Easy mode has an aiming guideline.

  if (settings.guidance) {
    X.save()

    X.setLineDash([7, 8])

    const target =
      project(aim, .78)

    line(
      pos.x,
      pos.y - 30,
      target.x,
      target.y,
      '#9A70C6AA',
      3
    )

    X.setLineDash([])

    circle(
      target.x,
      target.y,
      7,
      '#FFFFFFAA'
    )

    X.restore()
  }

  poly([
    [pos.x, 451],
    [pos.x - 9, 466],
    [pos.x + 9, 466]
  ], '#A385CA')

  drawBall(
    pos.x,
    pos.y,
    settings.ballRadius,
    0
  )

  round(
    pos.x - 42,
    546,
    84, 20, 8,
    '#FFFFFFCC'
  )

  text(
    'CLICK TO ROLL',
    pos.x, 556, 10
  )
}

// ======================================================
// CELEBRATION BANNER
// ======================================================

function drawBanner() {
  if (bannerTime <= 0 || !banner) {
    return
  }

  X.save()

  const scale =
    1 + Math.sin(clock * 5) * .035

  X.translate(W / 2, 365)
  X.scale(scale, scale)

  X.shadowColor = '#A480C955'
  X.shadowBlur = 22

  round(
    -190, -49,
    380, 98, 24,
    gradient(
      -190, 0, 190, 0,
      [
        '#F9D5E6',
        '#F0E1FF',
        '#FCE8B8'
      ]
    )
  )

  X.shadowBlur = 0

  star(
    -145, -2,
    19, '#E5B859'
  )

  star(
    145, -2,
    19, '#E5B859'
  )

  text(
    banner,
    0, -8, 29,
    '#8964B2', 900
  )

  text(
    banner === 'SWEET STRIKE!'
      ? '+50 BONUS POINTS'
      : '+25 BONUS POINTS',
    0, 25, 14,
    '#A47B50'
  )

  X.restore()
}

// ======================================================
// AUTOMATIC SECOND ROLL INDICATOR
// ======================================================

function drawSecondRollIndicator() {
  if (phase !== 'betweenRolls') return

  panel(
    W - 177, 392,
    155, 50, 12
  )

  text(
    'SECOND ROLL',
    W - 99, 406,
    11, C.ink
  )

  round(
    W - 163, 421,
    127, 7, 4,
    '#EEE7F5'
  )

  round(
    W - 163, 421,
    127 * clamp(phaseTime / 1.5, 0, 1),
    7, 4,
    '#B59BDF'
  )
}

// ======================================================
// FEEDBACK
// ======================================================

function drawFeedback() {
  const w = 570
  const x = (W - w) / 2

  round(
    x, 572,
    w, 24, 10,
    '#FFFFFFEE'
  )

  text(
    message,
    W / 2, 584,
    12, messageColor,
    600
  )
}

// ======================================================
// NEXT ROUND BUTTON
// ======================================================

function drawNextButton() {
  if (phase !== 'roundEnd') return
  if (phaseTime < .8) return

  button(
    'next',
    roundNumber >= settings.rounds
      ? 'VIEW RESULTS'
      : 'NEXT ROUND',
    W - 177, 392,
    155, 38,
    '#CFE8D8'
  )
}

// ======================================================
// MAIN GAME
// ======================================================

const dragon = {
  untimed: true,

  goal: 180,

  trail: '#D9B9EF',

  pname: 'CANDY BOWLING',

  hint:
    'Move your cursor to aim and click to roll the ball!',

  init() {
    settings = difficulty()

    roundNumber = 1
    attempt = 1

    clock = 0
    phaseTime = 0

    totalPins = 0
    strikes = 0
    spares = 0
    streak = 0

    ballColor = 0

    particles = []
    buttons = []

    musicEnabled = true
    musicTimer = .5
    musicIndex = 0

    rollingSoundTimer = 0
    soundQueue = []

    lastPinSound = -10
    lastSettleSound = -10

    finished = false

    const pinCount =
      settings.rows *
      (settings.rows + 1) / 2

    this.goal = Math.round(
      settings.rounds *
      (pinCount * 10 + 50) *
      .60
    )

    startRound()
  },

  update(dt) {
    if (finished) return

    clock += dt
    phaseTime += dt

    bannerTime = Math.max(
      0,
      bannerTime - dt
    )

    // Music and enhanced sound effects.

    updateSoundQueue()
    updateRollingSound(dt)

    updateParticles(dt)

    // Mouse-controlled aiming.

    if (phase === 'aim') {
      aim = clamp(
        (M.sx - W / 2) / 285,
        -.98, .98
      )
    }

    if (phase === 'rolling') {
      updateBall(dt)
    }

    updatePins(dt)

    // Wait until all falling pins settle.

    if (phase === 'settling') {
      const stillFalling =
        pins.some(
          pin => pin.state === 'falling'
        )

      if (
        phaseTime >= 1.2 &&
        !stillFalling
      ) {
        finishAttempt()
      }
    }

    // Automatically prepare the second roll.
    // No additional button click required.

    if (phase === 'betweenRolls') {
      if (phaseTime >= 1.5) {
        pins = pins.filter(
          pin => pin.state === 'standing'
        )

        phase = 'aim'
        phaseTime = 0

        notify(
          'Aim at the remaining pins!'
        )

        playBowlingSound('ready')
      }
    }
  },

  click(x, y) {
    if (finished) return

    const target = buttons.find(
      b => inside(x, y, b)
    )

    // Interface buttons do not count
    // towards bowling accuracy.

    if (target) {
      G.clicks = Math.max(
        0,
        G.clicks - 1
      )

      // Background music toggle.

      if (target.id === 'music') {
        musicEnabled = !musicEnabled
        return
      }

      // Ball colour selection.

      if (target.id.startsWith('ball-')) {
        if (phase === 'aim') {
          ballColor = Number(
            target.id.split('-')[1]
          )

          sfx(650, .12, 'sine')
        }

        return
      }

      // Next round / final results.

      if (target.id === 'next') {
        if (phase !== 'roundEnd') return

        if (
          roundNumber >= settings.rounds
        ) {
          finished = true
          soundQueue = []

          finishGame()

          return
        }

        roundNumber++

        startRound()

        playBowlingSound('ready')

        return
      }
    }

    // Prevent extra clicks while the
    // ball or pins are moving.

    if (phase !== 'aim') {
      G.clicks = Math.max(
        0,
        G.clicks - 1
      )

      return
    }

    // Only clicks inside the bowling area
    // trigger a roll.

    if (
      x < W / 2 - 300 ||
      x > W / 2 + 300 ||
      y < 155 ||
      y > 565
    ) {
      G.clicks = Math.max(
        0,
        G.clicks - 1
      )

      return
    }

    aim = clamp(
      (x - W / 2) / 285,
      -.98, .98
    )

    rollBall()
  },

  bg(t) {
    drawBackground(t)
  },

  draw() {
    X.save()

    buttons = []

    drawLane()

    // Draw standing pins, fallen pins
    // and moving ball in depth order.

    const objects = pins.map(pin => ({
      type: 'pin',
      z: pin.z,
      pin
    }))

    if (phase === 'rolling') {
      objects.push({
        type: 'ball',
        z: ball.z
      })
    }

    objects.sort(
      (a, b) => b.z - a.z
    )

    for (const object of objects) {
      if (object.type === 'pin') {
        drawPin(object.pin)
      } else {
        const pos = ballPosition()

        drawBall(
          pos.x,
          pos.y,
          pos.radius,
          ball.rotation
        )
      }
    }

    if (phase === 'aim') {
      drawAim()
    }

    drawHeader()
    drawScoreboard()
    drawRoundPanel()
    drawBallSelector()

    drawSecondRollIndicator()
    drawNextButton()

    drawParticles()
    drawBanner()
    drawFeedback()

    X.restore()
  }
}

export default dragon
