
import {
  X, W, H, M, G,
  add, burst, confetti, glow, sfx
} from '../engine/engine'

// ==========================================
// DRAGON QUEST - ENCHANTED SKY KINGDOM
// ==========================================

const TAU = Math.PI * 2

// ==========================================
// DIFFICULTY SETTINGS
// ==========================================

const DIFFICULTY = {
  slow: {
    speed: 0.75,
    spawn: 1.25,
    gemChance: 0.70,
    bonusChance: 0.20,
    wave: 10,
    penalty: 5,
    protection: 2
  },

  medium: {
    speed: 1.35,
    spawn: 0.80,
    gemChance: 0.52,
    bonusChance: 0.13,
    wave: 40,
    penalty: 8,
    protection: 1.5
  },

  fast: {
    speed: 1.95,
    spawn: 0.48,
    gemChance: 0.35,
    bonusChance: 0.10,
    wave: 85,
    penalty: 12,
    protection: 1
  }
}

const dragon = {
  x: 480,
  y: 300,
  face: 1,
  invincible: 0
}

let objects = []
let fireballs = []
let particles = []

let time = 0
let spawnTimer = 0
let gems = 0
let monsters = 0
let lives = 3
let message = ''
let messageTime = 0

// ==========================================
// DRAWING UTILITIES
// ==========================================

function random(n) {
  const v =
    Math.sin(n * 127.1 + 311.7) *
    43758.5453

  return v - Math.floor(v)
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

function circle(x, y, r, color) {
  X.beginPath()
  X.arc(x, y, Math.max(0, r), 0, TAU)
  X.fillStyle = color
  X.fill()
}

function ellipse(x, y, rx, ry, color) {
  X.beginPath()
  X.ellipse(x, y, rx, ry, 0, 0, TAU)
  X.fillStyle = color
  X.fill()
}

function rounded(x, y, w, h, r, color, border) {
  X.beginPath()
  X.roundRect(x, y, w, h, r)
  X.fillStyle = color
  X.fill()

  if (border) {
    X.strokeStyle = border
    X.lineWidth = 1.3
    X.stroke()
  }
}

function polygon(points, color, border) {
  X.beginPath()

  points.forEach(([x, y], i) => {
    if (i === 0) X.moveTo(x, y)
    else X.lineTo(x, y)
  })

  X.closePath()
  X.fillStyle = color
  X.fill()

  if (border) {
    X.strokeStyle = border
    X.lineWidth = 1.5
    X.stroke()
  }
}

function text(
  value, x, y,
  size = 16,
  color = '#ffffff',
  weight = 700
) {
  X.save()

  X.font =
    `${weight} ${size}px "Trebuchet MS", sans-serif`

  X.textAlign = 'center'
  X.textBaseline = 'middle'
  X.fillStyle = color
  X.fillText(value, x, y)

  X.restore()
}

function sparkle(x, y, r, color) {
  polygon([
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

function starShape(x, y, r, color) {
  const points = []

  for (let i = 0; i < 10; i++) {
    const a =
      -Math.PI / 2 + i * Math.PI / 5

    const d =
      i % 2 ? r * .45 : r

    points.push([
      x + Math.cos(a) * d,
      y + Math.sin(a) * d
    ])
  }

  polygon(points, color, '#fff3c1')
}

function panel(x, y, w, h) {
  rounded(
    x, y, w, h, 13,
    'rgba(30,30,65,.84)',
    'rgba(255,255,255,.22)'
  )
}

// ==========================================
// SOFT CLOUDS
// ==========================================

function cloud(x, y, scale, alpha = .4) {
  X.save()

  X.translate(x, y)
  X.scale(scale, scale)
  X.globalAlpha *= alpha

  const color = gradient(
    0, -40, 0, 30,
    ['#ffffff', '#c7c4ec']
  )

  ellipse(-60, 10, 65, 22, color)
  ellipse(-25, -8, 50, 35, color)
  ellipse(20, -20, 55, 43, color)
  ellipse(65, 0, 45, 29, color)
  ellipse(10, 18, 100, 22, color)

  X.restore()
}

// ==========================================
// FANTASY MOUNTAINS
// ==========================================

function mountains(base, height, color, seed) {
  const points = [[0, H]]

  for (let x = 0; x <= W + 40; x += 40) {
    points.push([
      x,
      base -
      random(x + seed) * height -
      Math.sin(x * .009 + seed) * 35
    ])
  }

  points.push([W, H])

  polygon(points, color)
}

// ==========================================
// ROYAL CASTLE
// ==========================================

function tower(x, y, w, h) {
  const stone = gradient(
    x, y, x + w, y,
    ['#d7c9e6', '#f7e6df', '#b4a1d1']
  )

  rounded(
    x, y - h,
    w, h, 2,
    stone
  )

  polygon([
    [x - 6, y - h],
    [x + w / 2, y - h - 34],
    [x + w + 6, y - h]
  ], gradient(
    x, y - h - 34,
    x + w, y - h,
    ['#8c7bb9', '#554f91']
  ))

  rounded(
    x + w / 2 - 5,
    y - h + 15,
    10, 19, 5,
    '#65598d'
  )

  rounded(
    x + w / 2 - 3,
    y - h + 18,
    6, 13, 3,
    '#fce0a1'
  )

  circle(
    x + w / 2,
    y - h - 34,
    3,
    '#f7d58a'
  )
}

function castle(x, y, scale) {
  X.save()

  X.translate(x, y)
  X.scale(scale, scale)

  rounded(
    -48, -65,
    96, 65, 3,
    gradient(
      -48, -65, 48, 0,
      ['#eee1eb', '#c4b2d9']
    )
  )

  tower(-67, 0, 31, 105)
  tower(36, 0, 31, 105)
  tower(-18, -40, 36, 105)

  rounded(
    -13, -38,
    26, 38, 13,
    '#75618f'
  )

  for (let i = -30; i <= 30; i += 30) {
    rounded(
      i - 5, -59,
      10, 16, 5,
      '#f7dca2'
    )
  }

  X.restore()
}

// ==========================================
// FLOATING ISLANDS
// ==========================================

function island(x, y, scale, t, hasCastle) {
  X.save()

  X.translate(
    x,
    y + Math.sin(t * .35 + x) * 5
  )

  X.scale(scale, scale)

  polygon([
    [-120, 0],
    [-83, 47],
    [-40, 82],
    [-5, 142],
    [40, 95],
    [85, 44],
    [120, 0]
  ], gradient(
    -100, 0, 70, 140,
    ['#a29acb', '#777cae', '#535d8c']
  ))

  polygon([
    [-120, 0],
    [-40, 82],
    [-5, 142],
    [-38, 0]
  ], '#b5a9d244')

  polygon([
    [35, 0],
    [-5, 142],
    [85, 44],
    [120, 0]
  ], '#464f8055')

  // Waterfall

  X.save()

  X.globalAlpha *= .6
  X.strokeStyle = '#b8edff'
  X.lineWidth = 9
  X.lineCap = 'round'

  X.beginPath()
  X.moveTo(65, 0)

  X.bezierCurveTo(
    70, 38,
    45, 90,
    58, 148
  )

  X.stroke()

  X.strokeStyle = '#e3faff'
  X.lineWidth = 3
  X.stroke()

  X.restore()

  // Island surface

  ellipse(
    0, 0,
    120, 25,
    gradient(
      0, -25, 0, 25,
      ['#b4dcb8', '#75b6a5', '#518d91']
    )
  )

  ellipse(
    0, -7,
    106, 16,
    '#b9ddbd'
  )

  // Trees

  for (let i = 0; i < 5; i++) {
    const tx = -95 + i * 45

    rounded(
      tx - 2, -27,
      4, 25, 2,
      '#917c8a'
    )

    ellipse(
      tx, -31,
      12, 18,
      '#78b5a0'
    )

    ellipse(
      tx - 3, -37,
      8, 12,
      '#a7d6b4'
    )
  }

  if (hasCastle) {
    castle(0, -12, .78)
  }

  X.restore()
}

// ==========================================
// ENCHANTED SKY BACKGROUND
// ==========================================

function background(t) {
  X.save()

  X.fillStyle = gradient(
    0, 0, 0, H,
    [
      '#263656',
      '#596b9e',
      '#a89bc9',
      '#e6b6bc',
      '#f5d3b1'
    ]
  )

  X.fillRect(0, 0, W, H)

  // Warm sunset lighting

  const sunlight = X.createRadialGradient(
    W * .78, H * .47, 10,
    W * .78, H * .47, 260
  )

  sunlight.addColorStop(0, '#fff0c477')
  sunlight.addColorStop(.5, '#ffd7b533')
  sunlight.addColorStop(1, '#ffd7b500')

  X.fillStyle = sunlight
  X.fillRect(0, 0, W, H)

  // Distant moon

  circle(
    W * .79,
    H * .27,
    43,
    '#fff0d3bb'
  )

  circle(
    W * .79,
    H * .27,
    37,
    '#fff4dc'
  )

  // Mountain layers

  mountains(
    H - 100, 140,
    '#8589b555', 20
  )

  mountains(
    H - 50, 110,
    '#777fa755', 60
  )

  mountains(
    H + 15, 90,
    '#696e9855', 90
  )

  // Moving clouds

  for (let i = 0; i < 7; i++) {
    const x =
      ((i * 190 - t * 4) % (W + 260)
      + W + 260) % (W + 260) - 130

    cloud(
      x,
      190 + i % 3 * 100,
      .55 + i % 3 * .15,
      .15
    )
  }

  // Distant floating kingdoms

  X.save()
  X.globalAlpha = .46

  island(120, 445, .72, t, true)
  island(480, 485, .48, t, false)
  island(W - 105, 420, .85, t, true)

  X.restore()

  cloud(70, H - 12, 1.3, .35)
  cloud(W - 80, H + 5, 1.4, .35)

  // Subtle ambient particles

  for (let i = 0; i < 24; i++) {
    const x =
      (random(i + 100) * W + t * 3) % W

    const y =
      random(i + 300) * H

    circle(
      x, y,
      1 + random(i) * .8,
      `rgba(255,245,230,${.12 + .1 * Math.sin(t + i)})`
    )
  }

  X.restore()
}

// ==========================================
// DRAGON WINGS
// ==========================================

function drawWing(t, far = false) {
  X.save()

  X.translate(-12, -8)
  X.rotate(Math.sin(t * 8) * .22)

  if (far) {
    X.globalAlpha *= .65
    X.scale(.83, .83)
  }

  const wing = gradient(
    -70, -65, 10, 0,
    ['#e6c7ff', '#b18be9', '#805bb8']
  )

  X.beginPath()
  X.moveTo(8, 8)

  X.bezierCurveTo(
    -15, -30,
    -45, -66,
    -74, -62
  )

  X.quadraticCurveTo(
    -65, -36,
    -47, -19
  )

  X.quadraticCurveTo(
    -40, -30,
    -26, -8
  )

  X.quadraticCurveTo(
    -12, -17,
    8, 8
  )

  X.closePath()
  X.fillStyle = wing
  X.fill()

  X.strokeStyle = '#7651a8'
  X.lineWidth = 2
  X.stroke()

  // Wing membranes

  X.strokeStyle = '#805bb8aa'
  X.lineWidth = 2

  for (const [wx, wy] of [
    [-74, -62],
    [-47, -19],
    [-26, -8]
  ]) {
    X.beginPath()
    X.moveTo(8, 8)
    X.quadraticCurveTo(-18, -15, wx, wy)
    X.stroke()
  }

  X.restore()
}

// ==========================================
// PLAYER DRAGON
// ==========================================

function drawDragon(x, y, face, t) {
  X.save()

  X.translate(x, y)
  X.scale(face, 1)

  if (dragon.invincible > 0) {
    X.globalAlpha =
      .65 + Math.sin(t * 22) * .25
  }

  glow(
    0, 0,
    58,
    '200,170,255',
    .25
  )

  drawWing(t + .3, true)

  // Curved tail

  X.beginPath()
  X.moveTo(-20, 10)

  X.bezierCurveTo(
    -45, 25,
    -66, 28,
    -79, 8 + Math.sin(t * 6) * 5
  )

  X.strokeStyle = gradient(
    -80, 0, -20, 20,
    ['#aa85d9', '#7955b5']
  )

  X.lineWidth = 13
  X.lineCap = 'round'
  X.stroke()

  polygon([
    [-91, -4],
    [-72, 7],
    [-88, 19]
  ], '#f7d58c')

  // Body

  ellipse(
    -8, 8,
    32, 25,
    gradient(
      -30, -20, 25, 30,
      ['#d2b0f6', '#a17ad8', '#7754b1']
    )
  )

  // Golden belly

  ellipse(
    1, 17,
    19, 17,
    gradient(
      0, 0, 0, 35,
      ['#fff0bc', '#e8b775']
    )
  )

  X.strokeStyle = '#d2a46b88'
  X.lineWidth = 1.5

  for (let i = 0; i < 3; i++) {
    X.beginPath()

    X.moveTo(
      -12,
      10 + i * 7
    )

    X.quadraticCurveTo(
      0, 16 + i * 7,
      13, 10 + i * 7
    )

    X.stroke()
  }

  // Feet

  ellipse(-20, 30, 10, 7, '#7755ad')
  ellipse(9, 30, 10, 7, '#8c66c4')

  drawWing(t)

  // Back spikes

  for (let i = 0; i < 4; i++) {
    const sx = -27 + i * 12

    polygon([
      [sx - 6, -13],
      [sx, -27 - i * 2],
      [sx + 6, -13]
    ], '#f4ce80')
  }

  // Head

  ellipse(
    22, -10,
    26, 25,
    gradient(
      10, -35, 40, 15,
      ['#d9bdf8', '#a77cdb', '#8a63c5']
    )
  )

  // Horns

  polygon([
    [5, -27],
    [4, -46],
    [18, -32]
  ], '#f8dda0')

  polygon([
    [23, -32],
    [29, -48],
    [35, -27]
  ], '#f8dda0')

  // Muzzle

  ellipse(
    40, 1,
    20, 15,
    gradient(
      25, -10, 50, 15,
      ['#fff0c1', '#eac080']
    )
  )

  // Eye

  ellipse(29, -17, 10, 12, '#ffffff')
  ellipse(33, -16, 5, 7, '#352a50')
  circle(35, -20, 2.4, '#ffffff')

  // Nose and cheek

  circle(51, -2, 2.6, '#a17b64')
  ellipse(23, 1, 6, 3, '#eea3bb99')

  // Smile

  X.beginPath()
  X.moveTo(35, 8)
  X.quadraticCurveTo(44, 14, 50, 7)
  X.strokeStyle = '#a47765'
  X.lineWidth = 1.8
  X.stroke()

  X.restore()
}

// ==========================================
// GREEN COLLECTIBLE GEM
// ==========================================

function drawGem(x, y, t) {
  X.save()

  X.translate(x, y)
  X.rotate(Math.sin(t * 2) * .12)

  glow(
    0, 0,
    43,
    '70,255,190',
    .35
  )

  polygon([
    [-22, -7],
    [-12, -20],
    [12, -20],
    [22, -7],
    [0, 24]
  ], gradient(
    -20, -20, 20, 24,
    ['#d5fff0', '#53e3bc', '#178a91']
  ), '#c0ffec')

  polygon([
    [-22, -7],
    [0, -7],
    [0, 24]
  ], '#25b89e')

  polygon([
    [0, -7],
    [22, -7],
    [0, 24]
  ], '#178a91')

  polygon([
    [-12, -20],
    [0, -7],
    [12, -20]
  ], '#d5fff0')

  sparkle(
    -11, -15,
    5,
    '#ffffff'
  )

  X.restore()
}

// ==========================================
// GOLDEN BONUS STAR
// ==========================================

function drawBonus(x, y, t) {
  X.save()

  X.translate(x, y)
  X.rotate(Math.sin(t * 2) * .2)

  glow(
    0, 0,
    45,
    '255,215,100',
    .4
  )

  starShape(
    0, 0, 23,
    gradient(
      -20, -20, 20, 20,
      ['#fff4c6', '#ffd36a', '#e5a33c']
    )
  )

  sparkle(-6, -8, 5, '#ffffff')

  X.restore()
}

// ==========================================
// SHADOW MONSTERS
// ==========================================

function drawMonster(x, y, t) {
  X.save()

  X.translate(x, y)
  X.scale(0.70, 0.70)

  // Red warning aura

  glow(
    0, 0,
    50,
    '255,65,100',
    .28
  )

  X.beginPath()
  X.arc(0, 0, 34, 0, TAU)

  X.strokeStyle = '#ff788baa'
  X.lineWidth = 1.5
  X.setLineDash([5, 5])
  X.stroke()
  X.setLineDash([])

  const flap =
    Math.sin(t * 8) * 8

  // Wings

  polygon([
    [-12, -6],
    [-48, -27 + flap],
    [-42, 13],
    [-29, 5],
    [-17, 22]
  ], '#65365d', '#df6584')

  polygon([
    [12, -6],
    [48, -27 + flap],
    [42, 13],
    [29, 5],
    [17, 22]
  ], '#65365d', '#df6584')

  // Horns

  polygon([
    [-17, -14],
    [-23, -31],
    [-4, -20]
  ], '#49304e')

  polygon([
    [17, -14],
    [23, -31],
    [4, -20]
  ], '#49304e')

  // Body

  ellipse(
    0, 0,
    23, 25,
    gradient(
      -20, -25, 20, 25,
      ['#694260', '#39213f', '#251d38']
    )
  )

  // Red angry eyes

  polygon([
    [-15, -10],
    [-3, -4],
    [-13, 1]
  ], '#ff697d')

  polygon([
    [15, -10],
    [3, -4],
    [13, 1]
  ], '#ff697d')

  // Fangs

  polygon([
    [-8, 9],
    [-2, 9],
    [-5, 16]
  ], '#f5d9df')

  polygon([
    [8, 9],
    [2, 9],
    [5, 16]
  ], '#f5d9df')

  // Danger indicator

  circle(
    0, -43,
    9,
    '#a9415e'
  )

  text(
    '!',
    0, -43,
    13,
    '#ffffff'
  )

  X.restore()
}

// ==========================================
// MAGIC FIREBALL
// ==========================================

function drawFireball(ball) {
  X.save()

  X.translate(ball.x, ball.y)
  X.scale(ball.face, 1)

  const flame = gradient(
    -35, 0, 10, 0,
    ['#ffb56b00', '#ffb56b', '#fff4c6']
  )

  X.beginPath()
  X.moveTo(-38, 0)
  X.quadraticCurveTo(-10, -18, 8, -9)
  X.quadraticCurveTo(24, 0, 8, 9)
  X.quadraticCurveTo(-10, 18, -38, 0)

  X.fillStyle = flame
  X.fill()

  glow(
    5, 0,
    25,
    '255,190,90',
    .45
  )

  circle(
    5, 0,
    8,
    '#fff5ce'
  )

  X.restore()
}

// ==========================================
// HEART ICON
// ==========================================

function heart(x, y, active) {
  X.save()

  X.translate(x, y)

  X.beginPath()
  X.moveTo(0, 9)

  X.bezierCurveTo(
    -22, -5,
    -9, -17,
    0, -8
  )

  X.bezierCurveTo(
    9, -17,
    22, -5,
    0, 9
  )

  X.fillStyle =
    active
      ? '#ff8da6'
      : '#625b80'

  X.fill()

  X.restore()
}

// ==========================================
// CLEAN HUD
// ==========================================

function drawHUD() {
  // Gems

  panel(20, 110, 145, 39)

  text(
    'GEMS',
    62, 130,
    11,
    '#a5e8d5'
  )

  text(
    String(gems),
    133, 130,
    20,
    '#ffffff'
  )

  // Lives

  panel(W - 190, 110, 170, 39)

  text(
    'LIVES',
    W - 155, 130,
    11,
    '#e6d8ec'
  )

  for (let i = 0; i < 3; i++) {
    heart(
      W - 116 + i * 32,
      130,
      i < lives
    )
  }

  // Defeated monsters

  panel(20, 157, 145, 32)

  text(
    `MONSTERS: ${monsters}`,
    92, 173,
    11,
    '#e6d8ec'
  )
}

// ==========================================
// VISUAL GAME INSTRUCTIONS
// ==========================================

function drawLegend() {
  const y = H - 24

  panel(
    W / 2 - 315,
    y - 19,
    630, 38
  )

  // Green gem

  polygon([
    [W / 2 - 290, y - 5],
    [W / 2 - 283, y - 11],
    [W / 2 - 276, y - 5],
    [W / 2 - 283, y + 10]
  ], '#53e3bc')

  text(
    'COLLECT GEMS',
    W / 2 - 208, y,
    12,
    '#b5ffe2'
  )

  // Golden star

  starShape(
    W / 2 - 105,
    y, 10,
    '#ffd36a'
  )

  text(
    'BONUS STARS',
    W / 2 - 30, y,
    12,
    '#ffe3a0'
  )

  // Monster warning

  circle(
    W / 2 + 77,
    y, 10,
    '#a9415e'
  )

  text(
    '!',
    W / 2 + 77, y,
    13,
    '#ffffff'
  )

  text(
    'AVOID MONSTERS',
    W / 2 + 186, y,
    12,
    '#ffb0bf'
  )
}

// ==========================================
// DIFFICULTY-BASED OBJECT SPAWNING
// ==========================================

function spawnObject(settings) {
  const roll = Math.random()

  const type =
    roll < settings.gemChance
      ? 'gem'
      : roll <
        settings.gemChance +
        settings.bonusChance
          ? 'bonus'
          : 'monster'

  const isMonster =
    type === 'monster'

  const y =
    200 + Math.random() * (H - 300)

  objects.push({
    type,

    x: W + 55,

    y,

    baseY: y,

    r: isMonster ? 27 : 23,

    vx:
      -(80 + Math.random() * 55) *
      settings.speed *
      (isMonster ? 1.15 : 1),

    phase:
      Math.random() * TAU,

    wave:
      isMonster
        ? settings.wave
        : 10,

    frequency:
      G.diff === 'fast'
        ? 3 + Math.random() * 2
        : G.diff === 'medium'
          ? 2.5
          : 1.5,

    dead: false
  })
}

function notify(value, duration = 1.3) {
  message = value
  messageTime = duration
}

// ==========================================
// MAIN DRAGON QUEST GAME
// ==========================================

export default {
  goal: 60,

  trail: '#d5b7ff',

  pname: 'DRAGON QUEST',

  hint:
    'Collect green gems and golden stars. Avoid red monsters!',

  // ========================================
  // INITIALIZATION
  // ========================================

  init() {
    dragon.x = W / 2
    dragon.y = H / 2
    dragon.face = 1
    dragon.invincible = 0

    objects = []
    fireballs = []
    particles = []

    time = 0
    spawnTimer = 0

    gems = 0
    monsters = 0
    lives = 3

    message =
      'COLLECT GEMS & AVOID MONSTERS!'

    messageTime = 3
  },

  // ========================================
  // GAME UPDATE
  // ========================================

  update(dt) {
    const settings =
      DIFFICULTY[G.diff] ||
      DIFFICULTY.medium

    time += dt
    spawnTimer -= dt

    messageTime = Math.max(
      0,
      messageTime - dt
    )

    dragon.invincible = Math.max(
      0,
      dragon.invincible - dt
    )

    // ======================================
    // MOTRIX MOVEMENT
    // ======================================

    const targetX = Math.max(
      65,
      Math.min(W - 65, M.sx)
    )

    const targetY = Math.max(
      165,
      Math.min(H - 90, M.sy)
    )

    const dx =
      targetX - dragon.x

    if (Math.abs(dx) > 2) {
      dragon.face =
        dx > 0 ? 1 : -1
    }

    dragon.x +=
      (targetX - dragon.x) *
      Math.min(1, dt * 14)

    dragon.y +=
      (targetY - dragon.y) *
      Math.min(1, dt * 14)

    // ======================================
    // MAGICAL FLYING TRAIL
    // ======================================

    if (Math.random() < dt * 25) {
      particles.push({
        x:
          dragon.x -
          dragon.face * 50,

        y:
          dragon.y + 10,

        life: .7,

        size:
          2 + Math.random() * 3
      })
    }

    for (const p of particles) {
      p.life -= dt
      p.y += 12 * dt
    }

    particles = particles.filter(
      p => p.life > 0
    )

    // ======================================
    // DIFFICULTY-BASED SPAWNING
    // ======================================

    if (spawnTimer <= 0) {
      spawnTimer =
        settings.spawn +
        Math.random() * .25

      spawnObject(settings)
    }

    // ======================================
    // UPDATE OBJECTS
    // ======================================

    for (const o of objects) {
      if (o.dead) continue

      o.phase += dt * o.frequency
      o.x += o.vx * dt

      // ====================================
      // CHALLENGING MONSTER MOVEMENT
      // ====================================

      if (o.type === 'monster') {
        const wave =
          Math.sin(o.phase) * o.wave

        const extraWave =
          G.diff === 'fast'
            ? Math.cos(o.phase * 1.7) * 25
            : 0

        o.y =
          o.baseY +
          wave +
          extraWave
      }

      else {
        // Collectibles remain easier to track

        o.y =
          o.baseY +
          Math.sin(o.phase) * 10
      }

      // Keep objects in the playable area

      o.y = Math.max(
        200,
        Math.min(H - 100, o.y)
      )

      // Collision detection

      const distance = Math.hypot(
        o.x - dragon.x,
        o.y - dragon.y
      )

      if (distance < 30 + o.r) {

        // ==================================
        // COLLECT GREEN GEMS
        // ==================================

        if (o.type === 'gem') {
          o.dead = true

          gems++
          G.hits++

          add(
            5,
            o.x,
            o.y
          )

          burst(
            o.x,
            o.y,
            '#53e3bc',
            20
          )

          sfx(
            650 + Math.min(G.combo, 10) * 35,
            .12,
            'triangle'
          )

          notify(
            '+5  MAGICAL GEM!'
          )
        }

        // ==================================
        // COLLECT GOLDEN BONUS STARS
        // ==================================

        else if (o.type === 'bonus') {
          o.dead = true

          G.hits++

          add(
            10,
            o.x,
            o.y
          )

          confetti(
            o.x,
            o.y,
            30
          )

          burst(
            o.x,
            o.y,
            '#ffd36a',
            20
          )

          sfx(
            1100,
            .25,
            'triangle'
          )

          notify(
            '+10  ROYAL BONUS!'
          )
        }

        // ==================================
        // MONSTER COLLISION
        // ==================================

        else if (
          o.type === 'monster' &&
          dragon.invincible <= 0
        ) {
          o.dead = true

          lives = Math.max(
            0,
            lives - 1
          )

          // Shorter protection on harder levels

          dragon.invincible =
            settings.protection

          G.shake = .22

          // Higher penalty on harder levels

          add(
            -settings.penalty,
            o.x,
            o.y
          )

          burst(
            o.x,
            o.y,
            '#ff788b',
            20
          )

          sfx(
            150,
            .2,
            'sawtooth'
          )

          notify(
            lives > 0
              ? `-${settings.penalty} WATCH OUT! AVOID MONSTERS!`
              : 'KEEP GOING! YOU CAN DO IT!',
            2
          )
        }
      }
    }

    // ======================================
    // UPDATE MAGIC FIREBALLS
    // ======================================

    for (const ball of fireballs) {
      if (ball.dead) continue

      ball.x +=
        ball.face * 570 * dt

      ball.life -= dt

      for (const o of objects) {
        if (
          o.dead ||
          o.type !== 'monster'
        ) {
          continue
        }

        const distance = Math.hypot(
          ball.x - o.x,
          ball.y - o.y
        )

        if (distance < 32) {
          o.dead = true
          ball.dead = true

          monsters++
          G.hits++

          add(
            8,
            o.x,
            o.y
          )

          burst(
            o.x,
            o.y,
            '#e6b7ff',
            24
          )

          confetti(
            o.x,
            o.y,
            12
          )

          sfx(
            850,
            .18,
            'triangle'
          )

          notify(
            '+8  MONSTER DEFEATED!'
          )

          break
        }
      }
    }

    // ======================================
    // REMOVE EXPIRED OBJECTS
    // ======================================

    objects = objects.filter(
      o =>
        !o.dead &&
        o.x > -80
    )

    fireballs = fireballs.filter(
      b =>
        !b.dead &&
        b.life > 0 &&
        b.x > -50 &&
        b.x < W + 50
    )
  },

  // ========================================
  // CLICK TO SHOOT MAGIC FIREBALL
  // ========================================

  click() {
    fireballs.push({
      x:
        dragon.x +
        dragon.face * 48,

      y:
        dragon.y,

      face:
        dragon.face,

      life: 2,

      dead: false
    })

    burst(
      dragon.x + dragon.face * 45,
      dragon.y,
      '#ffdca0',
      8
    )

    sfx(
      520,
      .13,
      'triangle'
    )
  },

  // ========================================
  // BACKGROUND
  // ========================================

  bg(t) {
    background(t)
  },

  // ========================================
  // DRAW GAME
  // ========================================

  draw() {
    X.save()

    // ======================================
    // DRAGON TRAIL
    // ======================================

    for (const p of particles) {
      X.save()

      X.globalAlpha = Math.min(
        1,
        p.life / .7
      )

      sparkle(
        p.x,
        p.y,
        p.size,
        '#e9d5ff'
      )

      X.restore()
    }

    // ======================================
    // DRAW GAME OBJECTS
    // ======================================

    for (const o of objects) {
      if (o.dead) continue

      if (o.type === 'gem') {
        drawGem(
          o.x,
          o.y,
          time + o.phase
        )
      }

      else if (o.type === 'bonus') {
        drawBonus(
          o.x,
          o.y,
          time + o.phase
        )
      }

      else {
        drawMonster(
          o.x,
          o.y,
          time + o.phase
        )
      }
    }

    // ======================================
    // DRAW FIREBALLS
    // ======================================

    for (const ball of fireballs) {
      drawFireball(ball)
    }

    // ======================================
    // DRAW PLAYER DRAGON
    // ======================================

    drawDragon(
      dragon.x,
      dragon.y,
      dragon.face,
      time
    )

    // ======================================
    // DRAW HUD
    // ======================================

    drawHUD()

    // ======================================
    // PLAYER FEEDBACK
    // ======================================

    if (messageTime > 0) {
      X.save()

      X.globalAlpha = Math.min(
        1,
        messageTime * 2
      )

      panel(
        W / 2 - 210,
        158,
        420,
        34
      )

      text(
        message,
        W / 2,
        175,
        13,
        '#fff1d5'
      )

      X.restore()
    }

    // ======================================
    // PERSISTENT INSTRUCTIONS
    // ======================================

    drawLegend()

    X.restore()
  }
}
