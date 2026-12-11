import {
  X, W, H, M, G,
  add, burst, confetti, ring, sfx, finishGame
} from '../engine/engine'

// ======================================================
// MOTRIX - CANDY BOWLING
// SWEET STRIKE ADVENTURE
// ======================================================

const TAU = Math.PI * 2

const NEXT_ROUND_DELAY = 2
const SECOND_ROLL_DELAY = 1.5
const CELEBRATION_DELAY = 2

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
  ['#FFD2E7', '#E88DB7', '#963B73'],
  ['#D9C9FF', '#A98ADC', '#604297'],
  ['#D1F2FF', '#86C7E6', '#367CA5'],
  ['#DDF7D8', '#9DD5B2', '#467C65']
]

const PIN_COLORS = [
  '#C74352',
  '#C74352',
  '#C74352',
  '#C74352',
  '#C74352'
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
// REALISTIC BOWLING AUDIO
// ======================================================

let audioContext = null
let noiseBuffer = null
let rollingSoundTimer = 0
let lastPinSound = -10
let soundQueue = []
let soundEnabled = true

function getAudioContext() {
  try {
    const AudioContextClass =
      window.AudioContext ||
      window.webkitAudioContext

    if (!AudioContextClass) return null

    if (!audioContext) {
      audioContext = new AudioContextClass()
    }

    return audioContext
  } catch {
    return null
  }
}

function unlockAudio() {
  const ctx = getAudioContext()

  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }
}

function getNoiseBuffer(ctx) {
  if (noiseBuffer) return noiseBuffer

  const length = ctx.sampleRate * 2

  noiseBuffer = ctx.createBuffer(
    1,
    length,
    ctx.sampleRate
  )

  const data = noiseBuffer.getChannelData(0)

  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1
  }

  return noiseBuffer
}

function playNoise({
  duration = .15,
  volume = .2,
  frequency = 500,
  lowpass = 2500,
  resonance = .8,
  delay = 0
} = {}) {
  if (!soundEnabled) return

  const ctx = getAudioContext()

  if (!ctx || ctx.state !== 'running') return

  const now = ctx.currentTime + delay

  const source = ctx.createBufferSource()
  source.buffer = getNoiseBuffer(ctx)

  const band = ctx.createBiquadFilter()

  band.type = 'bandpass'
  band.frequency.value = frequency
  band.Q.value = resonance

  const filter = ctx.createBiquadFilter()

  filter.type = 'lowpass'
  filter.frequency.value = lowpass

  const gain = ctx.createGain()

  gain.gain.setValueAtTime(.0001, now)

  gain.gain.exponentialRampToValueAtTime(
    Math.max(.0002, volume),
    now + .008
  )

  gain.gain.exponentialRampToValueAtTime(
    .0001,
    now + duration
  )

  source.connect(band)
  band.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)

  source.start(now)
  source.stop(now + duration + .02)
}

function playThud(
  frequency = 75,
  duration = .2,
  volume = .15,
  delay = 0
) {
  if (!soundEnabled) return

  const ctx = getAudioContext()

  if (!ctx || ctx.state !== 'running') return

  const now = ctx.currentTime + delay

  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()

  oscillator.type = 'sine'

  oscillator.frequency.setValueAtTime(
    frequency,
    now
  )

  oscillator.frequency.exponentialRampToValueAtTime(
    Math.max(25, frequency * .45),
    now + duration
  )

  gain.gain.setValueAtTime(volume, now)

  gain.gain.exponentialRampToValueAtTime(
    .0001,
    now + duration
  )

  oscillator.connect(gain)
  gain.connect(ctx.destination)

  oscillator.start(now)
  oscillator.stop(now + duration + .02)
}

function queueSound(delay, type, strength = 1) {
  soundQueue.push({
    time: clock + delay,
    type,
    strength
  })
}

function updateSoundQueue() {
  const pending = []

  for (const sound of soundQueue) {
    if (clock >= sound.time) {
      playBowlingSound(
        sound.type,
        sound.strength
      )
    } else {
      pending.push(sound)
    }
  }

  soundQueue = pending
}

function playBowlingSound(type, strength = 1) {
  if (!soundEnabled) return

  switch (type) {

    // Heavy bowling ball touching the lane.

    case 'release':

      playThud(85, .22, .18)

      playNoise({
        duration: .15,
        volume: .15,
        frequency: 190,
        lowpass: 800
      })

      break

    // Low-frequency rolling rumble.

    case 'rolling':

      playNoise({
        duration: .18,
        volume: .055 * strength,
        frequency: 110,
        lowpass: 420,
        resonance: .55
      })

      break

    // Heavy ball-to-pin impact.

    case 'impact':

      playThud(
        95,
        .25,
        .23 * Math.min(1, strength)
      )

      playNoise({
        duration: .24,
        volume: .30,
        frequency: 850,
        lowpass: 4500,
        resonance: .7
      })

      playNoise({
        duration: .16,
        volume: .16,
        frequency: 1700,
        lowpass: 5500,
        delay: .025
      })

      break

    // Hollow wooden/plastic pin collision.

    case 'pin':

      if (clock - lastPinSound < .025) {
        return
      }

      lastPinSound = clock

      playNoise({
        duration: .13,
        volume: .16 * Math.min(1, strength),
        frequency: 650 + Math.random() * 1000,
        lowpass: 4800,
        resonance: 1.3
      })

      playThud(
        130 + Math.random() * 100,
        .10,
        .07
      )

      break

    // Pin hitting the wooden floor.

    case 'bounce':

      playNoise({
        duration: .12,
        volume: .12,
        frequency: 420 + Math.random() * 300,
        lowpass: 2300
      })

      playThud(110, .12, .09)

      break

    // Pins sliding and settling.

    case 'settle':

      playNoise({
        duration: .20,
        volume: .045,
        frequency: 260,
        lowpass: 900
      })

      break

    case 'strike':

      sfx(523.25, .15, 'sine')

      queueSound(.15, 'celebrate1')
      queueSound(.30, 'celebrate2')

      break

    case 'spare':

      sfx(659.25, .15, 'sine')

      queueSound(.18, 'celebrate2')

      break

    case 'celebrate1':

      sfx(783.99, .18, 'sine')

      break

    case 'celebrate2':

      sfx(1046.50, .30, 'sine')

      break

    case 'miss':

      playThud(65, .20, .06)

      break

    case 'ready':

      sfx(660, .08, 'sine')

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
    playBowlingSound(
      'rolling',
      Math.max(.3, ball.energy)
    )

    rollingSoundTimer = .12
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
  const g = X.createLinearGradient(
    x, y, x2, y2
  )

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
    x,
    y,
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
    x,
    y,
    Math.max(0, rx),
    Math.max(0, ry),
    0,
    0,
    TAU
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
  value,
  x,
  y,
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
    x, y + 3,
    w, h, 10,
    '#D9CBE6'
  )

  round(
    x, y,
    w, h, 10,
    hover ? '#F0E5FF' : color
  )

  text(
    label,
    x + w / 2,
    y + h / 2,
    12
  )

  buttons.push(b)
}

// ======================================================
// DECORATIVE ELEMENTS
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

  for (let i = 0; i < 15; i++) {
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
// REALISTIC PERSPECTIVE BOWLING LANE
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

  // Bowling gutters.

  poly([
    [cx - 137, 185],
    [cx + 137, 185],
    [cx + 300, 542],
    [cx - 300, 542]
  ], gradient(
    cx - 300, 0,
    cx + 300, 0,
    ['#655573', '#B49DC9', '#655573']
  ))

  // Polished wooden lane.

  poly([
    [cx - 115, 185],
    [cx + 115, 185],
    [cx + 285, 542],
    [cx - 285, 542]
  ], gradient(
    cx, 185,
    cx, 542,
    ['#CFA97F', '#F6DDB8', '#E7BD8B']
  ))

  // Individual wooden boards.

  for (let i = 0; i < 24; i++) {
    const u = -1 + i / 12
    const next = u + 1 / 12

    if (i % 2 === 0) {
      poly([
        [laneX(u, 185), 185],
        [laneX(next, 185), 185],
        [laneX(next, 542), 542],
        [laneX(u, 542), 542]
      ], '#FFFFFF12')
    }

    line(
      laneX(u, 185),
      185,
      laneX(u, 542),
      542,
      '#956F4C38',
      .9
    )
  }

  // Light reflections.

  poly([
    [laneX(-.65, 185), 185],
    [laneX(-.40, 185), 185],
    [laneX(-.40, 542), 542],
    [laneX(-.65, 542), 542]
  ], '#FFFFFF18')

  // Bowling lane arrows.

  for (let i = 0; i < 7; i++) {
    const u = (i - 3) * .19
    const px = laneX(u, 405)

    poly([
      [px, 397],
      [px - 5, 409],
      [px + 5, 409]
    ], '#98704F99')
  }

  // Foul line.

  line(
    laneX(-1, 480),
    480,
    laneX(1, 480),
    480,
    '#916A4CBB',
    3
  )

  // Pin deck.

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

    const color =
      phase === 'roundEnd' &&
      bannerTime > 0
        ? '#FFE9A3'
        : '#E8D8FA'

    circle(px, 155, 5, color)
    circle(px - 1, 153, 1.8, C.white)
  }
}

// ======================================================
// REALISTIC BOWLING PIN DRAWING
// ======================================================

function drawPin(pin) {
  const pos = project(pin.u, pin.z)

  const scale = lerp(
    1.35,
    .72,
    clamp(pin.z, 0, 1)
  )

  const falling =
    pin.state === 'falling' ||
    pin.state === 'fallen'

  const tilt = falling
    ? Math.abs(Math.sin(pin.angle))
    : 0

  // Ground contact shadow.

  oval(
    pos.x + Math.sin(pin.angle) * 18,
    pos.y + 3,
    11 + tilt * 17,
    4 + tilt * 3,
    '#473A3A44'
  )

  X.save()

  X.translate(
    pos.x,
    pos.y - (pin.lift || 0)
  )

  if (falling) {
    X.rotate(pin.angle)

    X.scale(
      scale,
      scale * (1 - tilt * .12)
    )
  } else {
    X.rotate(pin.wobble || 0)
    X.scale(scale, scale)
  }

  // Real bowling pin silhouette.

  const body = gradient(
    -17, 0, 17, 0,
    [
      '#B9B8BC',
      '#E7E7EA',
      '#FFFFFF',
      '#F7F7F8',
      '#A8A7AD'
    ]
  )

  X.beginPath()

  X.moveTo(-10, 0)

  X.bezierCurveTo(
    -19, -8,
    -18, -22,
    -11, -32
  )

  X.bezierCurveTo(
    -7, -39,
    -5, -43,
    -7, -51
  )

  X.bezierCurveTo(
    -11, -62,
    -8, -70,
    0, -72
  )

  X.bezierCurveTo(
    8, -70,
    11, -62,
    7, -51
  )

  X.bezierCurveTo(
    5, -43,
    7, -39,
    11, -32
  )

  X.bezierCurveTo(
    18, -22,
    19, -8,
    10, 0
  )

  X.closePath()

  X.fillStyle = body
  X.fill()

  X.strokeStyle = '#AAA8AF'
  X.lineWidth = .8
  X.stroke()

  // Traditional red neck stripes.

  round(
    -7.5, -49,
    15, 5, 1.5,
    gradient(
      -8, 0, 8, 0,
      ['#982C38', '#E34E59', '#A62C3A']
    )
  )

  round(
    -7, -41,
    14, 4, 1.5,
    '#C74352'
  )

  // Subtle highlights.

  oval(
    -3, -62,
    2.5, 5,
    '#FFFFFFCC'
  )

  oval(
    -8, -20,
    2.5, 9,
    '#FFFFFF88'
  )

  // Flat pin base.

  oval(
    0, -.8,
    10, 2,
    '#AAA8AD'
  )

  X.restore()
}

// ======================================================
// REALISTIC BOWLING BALL DRAWING
// ======================================================

function drawBall(x, y, radius, rotation) {
  X.save()

  X.translate(x, y)

  // Ground shadow.

  oval(
    0,
    radius * .88,
    radius * .90,
    radius * .25,
    '#40304544'
  )

  const colors = BALL_COLORS[ballColor]

  const g = X.createRadialGradient(
    -radius * .38,
    -radius * .45,
    radius * .04,
    0, 0,
    radius
  )

  g.addColorStop(0, colors[0])
  g.addColorStop(.42, colors[1])
  g.addColorStop(1, colors[2])

  circle(0, 0, radius, g)

  X.save()

  X.beginPath()
  X.arc(0, 0, radius - 1, 0, TAU)
  X.clip()

  X.rotate(rotation)

  // Subtle marble pattern.

  for (let i = 0; i < 3; i++) {
    X.beginPath()

    X.moveTo(
      -radius,
      radius * (.2 + i * .25)
    )

    X.bezierCurveTo(
      -radius * .3,
      -radius * .8,
      radius * .4,
      radius * .8,
      radius,
      -radius * .2
    )

    X.strokeStyle = '#FFFFFF20'
    X.lineWidth = radius * .12

    X.stroke()
  }

  // Three recessed finger holes.

  const holes = [
    [-.24, -.25],
    [.21, -.25],
    [0, .14]
  ]

  for (const [hx, hy] of holes) {
    const px = radius * hx
    const py = radius * hy

    circle(
      px,
      py,
      radius * .115,
      '#302A3E'
    )

    oval(
      px,
      py + radius * .04,
      radius * .075,
      radius * .045,
      '#FFFFFF20'
    )
  }

  X.restore()

  // Glossy surface reflection.

  oval(
    -radius * .30,
    -radius * .55,
    radius * .29,
    radius * .10,
    '#FFFFFFBB'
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

        angularVelocity: 0,

        wobble: 0,
        wobbleTime: 0,

        fallTime: 0,
        force: 0,

        lift: 0,
        liftVelocity: 0,

        bounced: false,
        state: 'standing',

        color: PIN_COLORS[index % PIN_COLORS.length],

        contacts: new Set()
      })

      index++
    }
  }
}

// ======================================================
// ROUND INITIALIZATION
// ======================================================

function createBall(u = 0) {
  return {
    u,
    z: 0,

    vx: 0,
    vz: settings.speed,

    rotation: 0,
    energy: 1,

    hit: false,
    gutter: false,

    contacts: new Set()
  }
}

function startRound() {
  createPins()

  attempt = 1
  knockedThisRound = 0

  phase = 'aim'
  phaseTime = 0

  aim = 0
  ball = createBall()

  banner = ''
  bannerTime = 0

  notify(
    'Move your cursor to aim, then click to bowl!'
  )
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
// CELEBRATION PARTICLES
// ======================================================

function candyBurst(x, y, count = 25) {
  const colors = [
    C.pink,
    C.purple,
    C.mint,
    C.yellow,
    C.blue
  ]

  for (let i = 0; i < count; i++) {
    particles.push({
      x,
      y,

      vx: (Math.random() - .5) * 260,
      vy: -60 - Math.random() * 180,

      life: 1 + Math.random() * .6,

      size: 3 + Math.random() * 5,

      color: colors[i % colors.length],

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

    X.globalAlpha = Math.min(1, p.life)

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
// REALISTIC PIN IMPACT PHYSICS
// ======================================================

function knockPin(pin, dx, dz, force) {
  if (pin.state !== 'standing') {
    return false
  }

  // Weak impact only causes wobbling.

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

  // Momentum transferred from ball or another pin.

  pin.vx = nx * force * .72
  pin.vz = nz * force * .42

  const direction =
    Math.abs(nx) > .05
      ? Math.sign(nx)
      : Math.random() < .5
        ? -1
        : 1

  pin.angle = pin.wobble || 0

  pin.targetAngle =
    direction *
    (Math.PI / 2 + Math.random() * .18)

  pin.angularVelocity =
    direction * (2.5 + force * 2.8)

  pin.lift = 0
  pin.liftVelocity = 0

  pin.wobble = 0
  pin.wobbleTime = 0

  knockedThisRound++
  totalPins++

  const pos = project(pin.u, pin.z)

  // Keep original scoring.

  add(10, pos.x, pos.y - 15)

  // No cartoon explosions during normal collisions.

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
      0,
      1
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

      // Heavy first collision.

      if (!ball.hit) {
        playBowlingSound('impact', force)
      }

      ball.hit = true

      // Ball loses momentum after collision.

      ball.energy = Math.max(
        .18,
        ball.energy - force * .18
      )

      ball.vz *= .89

      // Ball deflects naturally.

      ball.vx -=
        Math.sign(directionX) *
        force * .065

    } else {

      ball.energy *= .94
      ball.vz *= .96

      ball.vx -=
        Math.sign(directionX) * .025

      playBowlingSound('pin', .35)
    }
  }
}

// ======================================================
// PIN-TO-PIN CHAIN COLLISION
// ======================================================

function checkPinCollision(pin) {
  if (pin.force < .10) return

  for (const other of pins) {

    if (other === pin) continue

    if (other.state !== 'standing') continue

    if (pin.contacts.has(other.id)) continue

    const dx = other.u - pin.u
    const dz = (other.z - pin.z) * 3

    const distance = Math.hypot(dx, dz)

    const tilt =
      Math.abs(Math.sin(pin.angle))

    // Falling pins occupy more horizontal space.

    const reach =
      settings.pinRadius * 2 +
      tilt * .16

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
          ? .76
          : settings.name === 'Normal'
            ? .65
            : .55
      )

    const knocked = knockPin(
      other,
      dx,
      dz,
      transfer
    )

    if (knocked) {
      playBowlingSound(
        'pin',
        transfer
      )
    }

    // Energy lost through pin collision.

    pin.force *= .65
    pin.vx *= .68
    pin.vz *= .68
  }
}

// ======================================================
// REALISTIC FALLING, SLIDING AND BOUNCING
// ======================================================

function updatePins(dt) {
  const steps = 4
  const subDt = dt / steps

  for (let step = 0; step < steps; step++) {

    for (const pin of pins) {

      if (pin.state === 'standing') {

        if (pin.wobbleTime > 0) {

          pin.wobbleTime = Math.max(
            0,
            pin.wobbleTime - subDt
          )

          pin.wobble =
            Math.sin(pin.wobbleTime * 22) *
            pin.wobbleTime * .20

        } else {
          pin.wobble = 0
        }

        continue
      }

      if (pin.state !== 'falling') continue

      pin.fallTime += subDt

      // Horizontal movement.

      pin.u += pin.vx * subDt
      pin.z += pin.vz * subDt

      // Friction on polished wooden lane.

      pin.vx *= Math.exp(-2.5 * subDt)
      pin.vz *= Math.exp(-2.3 * subDt)

      pin.force *= Math.exp(-1.05 * subDt)

      // Collision with side walls.

      if (Math.abs(pin.u) > 1.03) {

        pin.u = clamp(
          pin.u,
          -1.03,
          1.03
        )

        pin.vx *= -.25

        playBowlingSound('pin', .25)
      }

      // Collision with rear pin deck.

      if (pin.z > 1.05) {
        pin.z = 1.05
        pin.vz *= -.20
      }

      if (pin.z < .45) {
        pin.z = .45
        pin.vz *= -.15
      }

      // Gravity-assisted falling rotation.

      if (!pin.bounced) {

        const direction =
          Math.sign(pin.targetAngle) || 1

        pin.angularVelocity +=
          direction * 4.5 * subDt

        pin.angle +=
          pin.angularVelocity * subDt

        if (
          Math.abs(pin.angle) >=
          Math.abs(pin.targetAngle)
        ) {

          pin.angle = pin.targetAngle

          pin.bounced = true

          pin.angularVelocity *= -.18

          pin.liftVelocity =
            22 + pin.force * 25

          playBowlingSound('bounce')
        }

      } else {

        // Small physical rebound after floor impact.

        const difference =
          pin.targetAngle - pin.angle

        pin.angularVelocity +=
          difference * 55 * subDt

        pin.angularVelocity *=
          Math.exp(-8 * subDt)

        pin.angle +=
          pin.angularVelocity * subDt
      }

      // Vertical bounce.

      if (
        pin.lift > 0 ||
        pin.liftVelocity > 0
      ) {

        pin.liftVelocity -= 240 * subDt

        pin.lift +=
          pin.liftVelocity * subDt

        if (pin.lift <= 0) {

          pin.lift = 0

          if (
            Math.abs(pin.liftVelocity) > 18
          ) {

            pin.liftVelocity *= -.18

            playBowlingSound('settle')

          } else {

            pin.liftVelocity = 0
          }
        }
      }

      // Chain reaction between pins.

      if (pin.fallTime < 1.05) {
        checkPinCollision(pin)
      }

      const speed = Math.hypot(
        pin.vx,
        pin.vz
      )

      // Pins gradually stop moving.

      if (
        (
          pin.fallTime >= .85 &&
          pin.bounced &&
          speed < .045 &&
          pin.lift === 0
        ) ||
        pin.fallTime >= 1.4
      ) {

        pin.state = 'fallen'

        pin.angle = pin.targetAngle

        pin.vx = 0
        pin.vz = 0

        pin.force = 0

        pin.lift = 0
        pin.liftVelocity = 0

        pin.angularVelocity = 0

        playBowlingSound('settle')
      }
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

  ball = createBall(aim)

  phase = 'rolling'
  phaseTime = 0

  rollingSoundTimer = 0

  notify('Here comes your bowling ball!')

  playBowlingSound('release')
}

function updateBall(dt) {
  const steps = 10
  const subDt = dt / steps

  for (let i = 0; i < steps; i++) {

    ball.u += ball.vx * subDt
    ball.z += ball.vz * subDt

    ball.rotation +=
      subDt * ball.vz * 10

    // Ball rolling friction.

    ball.vx *= Math.exp(-.65 * subDt)
    ball.vz *= Math.exp(-.12 * subDt)

    ball.vz = Math.max(.24, ball.vz)

    // Gutter detection.

    if (
      Math.abs(ball.u) >
      1 - settings.physicalRadius * .35
    ) {

      if (!ball.gutter) {
        playThud(65, .15, .10)
      }

      ball.gutter = true

      ball.u = clamp(
        ball.u,
        -1.06,
        1.06
      )
    }

    // Detect pin collision.

    if (ball.z > .56) {
      checkBallCollision()
    }

    // Ball reaches the end of the lane.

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
  bannerTime = CELEBRATION_DELAY

  add(bonus, W / 2, 270)

  confetti(
    W / 2,
    260,
    65
  )

  candyBurst(
    W / 2,
    270,
    45
  )

  ring(
    W / 2,
    270,
    65,
    '#F4CF83'
  )

  if (title === 'SWEET STRIKE!') {
    playBowlingSound('strike')
  } else {
    playBowlingSound('spare')
  }
}

function finishAttempt() {

  // Preserve accuracy calculation.

  if (ball.hit) {

    G.hits++

  } else {

    G.combo = 0

    playBowlingSound('miss')
  }

  const remaining = standingPins().length

  // Strike or spare.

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

  // Automatically prepare second ball.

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

  // End current round.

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
    `${settings.name} Mode / Round ${roundNumber} of ${settings.rounds}`,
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

    const g = X.createRadialGradient(
      x - 4,
      y - 5,
      1,
      x,
      y,
      14
    )

    g.addColorStop(
      0,
      BALL_COLORS[i][0]
    )

    g.addColorStop(
      .5,
      BALL_COLORS[i][1]
    )

    g.addColorStop(
      1,
      BALL_COLORS[i][2]
    )

    circle(x, y, 14, g)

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
// SOUND CONTROL
// ======================================================

function drawSoundButton() {
  button(
    'sound',
    soundEnabled
      ? 'SOUND ON'
      : 'SOUND OFF',
    W - 177,
    460,
    155,
    32,
    '#E8DCF7'
  )
}

// ======================================================
// AIMING GUIDE
// ======================================================

function drawAim() {
  const pos = project(aim, 0)

  // Easy mode aiming assistance.

  if (settings.guidance) {

    X.save()

    X.setLineDash([7, 8])

    const target = project(aim, .78)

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
    1 + Math.sin(clock * 5) * .025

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
// AUTOMATIC SECOND BALL INDICATOR
// ======================================================

function drawSecondRollIndicator() {
  if (phase !== 'betweenRolls') return

  panel(
    W - 177,
    392,
    155,
    55,
    12
  )

  text(
    'PREPARING BALL 2',
    W - 99,
    407,
    11,
    C.ink
  )

  round(
    W - 163,
    427,
    127,
    7,
    4,
    '#EEE7F5'
  )

  round(
    W - 163,
    427,
    127 * clamp(
      phaseTime / SECOND_ROLL_DELAY,
      0,
      1
    ),
    7,
    4,
    '#B59BDF'
  )
}

// ======================================================
// AUTOMATIC NEXT ROUND - 2 SECONDS
// ======================================================

function drawNextRoundIndicator() {
  if (phase !== 'roundEnd') return

  const remaining = Math.max(
    0,
    NEXT_ROUND_DELAY - phaseTime
  )

  const finalRound =
    roundNumber >= settings.rounds

  panel(
    W - 177,
    392,
    155,
    55,
    12
  )

  text(
    finalRound
      ? 'SHOWING RESULTS'
      : 'NEXT ROUND',
    W - 99,
    405,
    11,
    C.ink
  )

  text(
    `${Math.ceil(remaining)}s`,
    W - 99,
    420,
    12,
    C.green
  )

  round(
    W - 163,
    434,
    127,
    6,
    3,
    '#E8F0E9'
  )

  round(
    W - 163,
    434,
    127 * clamp(
      phaseTime / NEXT_ROUND_DELAY,
      0,
      1
    ),
    6,
    3,
    '#91C8A6'
  )
}

// ======================================================
// GAME FEEDBACK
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
    W / 2,
    584,
    12,
    messageColor,
    600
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

  // ====================================================
  // INITIALIZE GAME
  // ====================================================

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

    rollingSoundTimer = 0

    soundQueue = []

    lastPinSound = -10

    soundEnabled = true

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

  // ====================================================
  // UPDATE GAME
  // ====================================================

  update(dt) {

    if (finished) return

    dt = Math.min(dt, .05)

    clock += dt
    phaseTime += dt

    bannerTime = Math.max(
      0,
      bannerTime - dt
    )

    updateSoundQueue()
    updateRollingSound(dt)

    updateParticles(dt)

    // Mouse-controlled aiming.

    if (phase === 'aim') {

      aim = clamp(
        (M.sx - W / 2) / 285,
        -.98,
        .98
      )
    }

    // Update rolling ball.

    if (phase === 'rolling') {
      updateBall(dt)
    }

    // Update realistic pin physics.

    updatePins(dt)

    // Wait for all falling pins to settle.

    if (phase === 'settling') {

      const stillFalling =
        pins.some(
          pin => pin.state === 'falling'
        )

      if (
        phaseTime >= .65 &&
        !stillFalling
      ) {
        finishAttempt()
      }
    }

    // ================================================
    // AUTOMATIC SECOND BALL
    // ================================================

    if (phase === 'betweenRolls') {

      if (phaseTime >= SECOND_ROLL_DELAY) {

        pins = pins.filter(
          pin => pin.state === 'standing'
        )

        ball = createBall(aim)

        phase = 'aim'
        phaseTime = 0

        notify(
          'Aim at the remaining pins and roll!'
        )

        playBowlingSound('ready')
      }
    }

    // ================================================
    // AUTOMATIC NEXT ROUND AFTER 2 SECONDS
    // ================================================

    if (phase === 'roundEnd') {

      if (phaseTime >= NEXT_ROUND_DELAY) {

        // Automatically display final results.

        if (roundNumber >= settings.rounds) {

          finished = true

          soundQueue = []

          finishGame()

          return
        }

        // Start next round automatically.

        roundNumber++

        startRound()

        playBowlingSound('ready')
      }
    }
  },

  // ====================================================
  // MOUSE CLICK CONTROL
  // ====================================================

  click(x, y) {

    if (finished) return

    unlockAudio()

    const target = buttons.find(
      b => inside(x, y, b)
    )

    // Interface clicks do not affect accuracy.

    if (target) {

      G.clicks = Math.max(
        0,
        G.clicks - 1
      )

      // Toggle sound effects.

      if (target.id === 'sound') {

        soundEnabled = !soundEnabled

        if (!soundEnabled) {
          soundQueue = []
        }

        return
      }

      // Select ball colour.

      if (target.id.startsWith('ball-')) {

        if (phase === 'aim') {

          ballColor = Number(
            target.id.split('-')[1]
          )

          if (soundEnabled) {
            sfx(650, .12, 'sine')
          }
        }

        return
      }
    }

    // Prevent accidental clicking during animation.

    if (phase !== 'aim') {

      G.clicks = Math.max(
        0,
        G.clicks - 1
      )

      return
    }

    // Only clicks within bowling lane roll the ball.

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
      -.98,
      .98
    )

    rollBall()
  },

  // ====================================================
  // DRAW BACKGROUND
  // ====================================================

  bg(t) {
    drawBackground(t)
  },

  // ====================================================
  // DRAW GAME
  // ====================================================

  draw() {

    X.save()

    buttons = []

    drawLane()

    // Draw objects according to perspective depth.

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

    // Display aiming ball.

    if (phase === 'aim') {
      drawAim()
    }

    // Game interface.

    drawHeader()
    drawScoreboard()
    drawRoundPanel()
    drawBallSelector()
    drawSoundButton()

    // Automatic progression indicators.

    drawSecondRollIndicator()
    drawNextRoundIndicator()

    // Celebration effects.

    drawParticles()
    drawBanner()
    drawFeedback()

    X.restore()
  }
}

export default dragon