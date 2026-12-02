
import {
  X, W, H, M, S, G,
  add, burst, confetti, ring,
  glow, sfx, givePower
} from '../engine/engine'

// ==========================================
// TREASURE CATCHER
// THE LOST CRYSTAL KINGDOM
// ==========================================

const ITEMS = [
  { type: 'gem', points: 5, color: '#65eaff' },
  { type: 'coin', points: 2, color: '#ffd34e' },
  { type: 'star', points: 10, color: '#fff078' },
  { type: 'magnet', points: 0, color: '#ff75bd' },
  { type: 'bomb', points: -5, color: '#ff536b' }
]

const TAU = Math.PI * 2

// ==========================================
// DRAWING UTILITIES
// ==========================================

const rand = n => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}

function grad(x, y, a, b, colors) {
  const g = X.createLinearGradient(x, y, a, b)

  colors.forEach((c, i) =>
    g.addColorStop(i / (colors.length - 1), c)
  )

  return g
}

function poly(points, fill, stroke, width = 1) {
  X.beginPath()

  points.forEach(([x, y], i) =>
    i ? X.lineTo(x, y) : X.moveTo(x, y)
  )

  X.closePath()
  X.fillStyle = fill
  X.fill()

  if (stroke) {
    X.strokeStyle = stroke
    X.lineWidth = width
    X.stroke()
  }
}

function rect(x, y, w, h, r, fill, stroke) {
  X.beginPath()
  X.roundRect(x, y, w, h, r)
  X.fillStyle = fill
  X.fill()

  if (stroke) {
    X.strokeStyle = stroke
    X.lineWidth = 1.5
    X.stroke()
  }
}

function oval(x, y, rx, ry, fill) {
  X.beginPath()
  X.ellipse(x, y, rx, ry, 0, 0, TAU)
  X.fillStyle = fill
  X.fill()
}

function text(
  s, x, y,
  size = 16,
  color = '#fff',
  weight = 700
) {
  X.save()

  X.font = `${weight} ${size}px "Trebuchet MS", sans-serif`
  X.textAlign = 'center'
  X.textBaseline = 'middle'
  X.fillStyle = color
  X.fillText(s, x, y)

  X.restore()
}

function line(points, color, width = 1) {
  X.beginPath()

  points.forEach(([x, y], i) =>
    i ? X.lineTo(x, y) : X.moveTo(x, y)
  )

  X.strokeStyle = color
  X.lineWidth = width
  X.lineCap = 'round'
  X.stroke()
}

function spark(x, y, r, color) {
  poly([
    [x, y - r],
    [x + r * .22, y - r * .22],
    [x + r, y],
    [x + r * .22, y + r * .22],
    [x, y + r],
    [x - r * .22, y + r * .22],
    [x - r, y],
    [x - r * .22, y - r * .22]
  ], color)
}

// ==========================================
// MAGICAL CRYSTALS
// ==========================================

function crystal(x, y, h, w, angle, palette) {
  X.save()

  X.translate(x, y)
  X.rotate(angle)

  poly([
    [-w, 0],
    [-w, -h * .68],
    [0, -h],
    [w, -h * .68],
    [w, 0]
  ], palette[1])

  poly([
    [-w, 0],
    [-w, -h * .68],
    [0, -h],
    [0, 0]
  ], palette[0])

  poly([
    [0, -h],
    [w, -h * .68],
    [w, 0],
    [0, 0]
  ], palette[2])

  line([
    [0, -h],
    [0, 0]
  ], '#ffffff44')

  X.restore()
}

// ==========================================
// ANCIENT ROYAL ARCHWAYS
// ==========================================

function arch(x, y, s) {
  X.save()

  X.translate(x, y)
  X.scale(s, s)
  X.globalAlpha = .45

  const stone = grad(
    -80, 0, 80, 0,
    ['#55466f', '#9b82a6', '#3e385f']
  )

  // Stone pillars

  rect(-90, -180, 30, 180, 4, stone)
  rect(60, -180, 30, 180, 4, stone)

  // Curved archway

  X.beginPath()
  X.arc(0, -180, 75, Math.PI, TAU)
  X.strokeStyle = stone
  X.lineWidth = 30
  X.stroke()

  // Golden decorative border

  X.beginPath()
  X.arc(0, -180, 89, Math.PI, TAU)
  X.strokeStyle = '#c4a87a'
  X.lineWidth = 3
  X.stroke()

  for (const a of [-75, 75]) {
    rect(
      a - 21, -184,
      42, 12, 3,
      '#b49b87'
    )

    rect(
      a - 23, -12,
      46, 12, 3,
      '#b49b87'
    )

    line([
      [a - 5, -165],
      [a - 5, -20]
    ], '#e2c9a144', 3)
  }

  spark(0, -269, 9, '#e4c994')

  X.restore()
}

// ==========================================
// LOST CRYSTAL KINGDOM BACKGROUND
// ==========================================

function background(t) {
  X.save()

  // Deep fantasy cavern gradient

  X.fillStyle = grad(
    0, 0, W, H,
    [
      '#17152f',
      '#34315e',
      '#194b59',
      '#17182f'
    ]
  )

  X.fillRect(0, 0, W, H)

  // Magical ambient lighting

  const halo = X.createRadialGradient(
    W * .52,
    H * .35,
    10,
    W * .52,
    H * .35,
    W * .57
  )

  halo.addColorStop(0, '#6d83ad66')
  halo.addColorStop(1, '#15132d00')

  X.fillStyle = halo
  X.fillRect(0, 0, W, H)

  // Layered cavern mountains

  for (let layer = 0; layer < 3; layer++) {
    const p = [[0, H]]

    for (let x = 0; x <= W + 20; x += 40) {
      p.push([
        x,
        H - 95 -
        layer * 45 +
        Math.sin(x * .012 + layer) * 30 -
        rand(x + layer * 17) * 45
      ])
    }

    p.push([W, H])

    poly(
      p,
      [
        '#302c50',
        '#292743',
        '#22243e'
      ][layer]
    )
  }

  // Ancient kingdom architecture

  arch(W * .5, H - 65, 1.35)
  arch(W * .18, H - 48, .78)
  arch(W * .82, H - 48, .78)

  // Cave ceiling formations

  const roof = [
    [0, 0],
    [W, 0]
  ]

  for (let x = W; x >= 0; x -= 32) {
    roof.push([
      x,
      18 +
      rand(x + 8) * 32 +
      (
        Math.abs(x - W / 2) > W * .32
          ? rand(x) * 65
          : 0
      )
    ])
  }

  poly(roof, '#17162e')

  // Animated magical light rays

  for (let i = 0; i < 7; i++) {
    const x =
      i * 170 - 25 +
      Math.sin(t * .2 + i) * 12

    poly([
      [x, 0],
      [x + 24, 0],
      [x + 145, H],
      [x + 55, H]
    ], '#a5e6ef08')
  }

  // Crystal colour palettes

  const palettes = [
    [
      '#9fe4e4',
      '#469da8',
      '#28647d'
    ],
    [
      '#c6a4ee',
      '#8964bc',
      '#594b94'
    ],
    [
      '#e5b9d9',
      '#a977ad',
      '#694c85'
    ]
  ]

  // Crystal garden positions

  const gardens = [
    [30, H - 16, 1.1, 0],
    [110, H - 12, .65, 1],
    [W - 30, H - 16, 1.1, 1],
    [W - 115, H - 12, .7, 0],
    [245, H - 10, .4, 2],
    [W - 245, H - 10, .4, 2]
  ]

  for (const [x, y, s, k] of gardens) {
    X.save()

    X.globalAlpha = .65

    oval(
      x, y,
      42 * s,
      9 * s,
      '#11162e'
    )

    crystal(
      x - 18 * s,
      y,
      75 * s,
      13 * s,
      -.32,
      palettes[k]
    )

    crystal(
      x + 18 * s,
      y,
      88 * s,
      15 * s,
      .3,
      palettes[k]
    )

    crystal(
      x,
      y,
      118 * s,
      19 * s,
      0,
      palettes[k]
    )

    X.restore()
  }

  // Elegant cavern floor

  rect(
    0,
    H - 15,
    W,
    15,
    0,
    grad(
      0, H - 15,
      0, H,
      ['#4d4964', '#24243c']
    )
  )

  line([
    [0, H - 15],
    [W, H - 15]
  ], '#b29b7b66', 2)

  // Floating magical particles

  for (let i = 0; i < 38; i++) {
    const x =
      (rand(i + 80) * W +
      t * (2 + i % 3)) % W

    const y = rand(i + 200) * H

    const alpha =
      .08 +
      .15 * (1 + Math.sin(t + i)) / 2

    oval(
      x,
      y,
      1 + rand(i) * 1.4,
      1 + rand(i) * 1.4,
      `rgba(216,231,255,${alpha})`
    )
  }

  // Small magical sparkles

  for (let i = 0; i < 8; i++) {
    spark(
      rand(i + 700) * W,
      80 + rand(i + 900) * (H - 160),
      2 + Math.sin(t + i),
      '#c8d9ed44'
    )
  }

  X.restore()
}

// ==========================================
// CUSTOM GOLDEN STAR SHAPE
// ==========================================

function starShape(r) {
  return Array.from(
    { length: 10 },
    (_, i) => {
      const a =
        -Math.PI / 2 +
        i * Math.PI / 5

      const d =
        i % 2 ? r * .46 : r

      return [
        Math.cos(a) * d,
        Math.sin(a) * d
      ]
    }
  )
}

// ==========================================
// PREMIUM TREASURE COLLECTIBLES
// ==========================================

function itemArt(item) {
  X.save()

  X.translate(
    item.x,
    item.y + Math.sin(item.phase) * 4
  )

  X.rotate(item.rotation * .15)

  const r = item.r

  glow(
    0,
    0,
    r * 2,
    item.type === 'bomb'
      ? '255,70,90'
      : item.type === 'magnet'
        ? '255,117,189'
        : '100,210,255',
    .35
  )

  // ========================================
  // REALISTIC FACETED DIAMOND
  // ========================================

  if (item.type === 'gem') {
    poly([
      [-22, -7],
      [-12, -19],
      [12, -19],
      [22, -7],
      [0, 22]
    ],
      grad(
        -20, -20,
        20, 20,
        [
          '#d6ffff',
          '#45d8f4',
          '#3864cb'
        ]
      ),
      '#c7ffff',
      1.5
    )

    poly([
      [-22, -7],
      [0, -7],
      [0, 22]
    ], '#4d9de4')

    poly([
      [0, -7],
      [22, -7],
      [0, 22]
    ], '#216fb8')

    poly([
      [-12, -19],
      [0, -7],
      [12, -19]
    ], '#e0ffff')

    line([
      [-22, -7],
      [22, -7]
    ], '#eaffff')

    spark(-10, -12, 5, '#fff')
  }

  // ========================================
  // SHINY GOLD COIN
  // ========================================

  else if (item.type === 'coin') {
    oval(
      2, 2,
      20, 22,
      '#a76a24'
    )

    oval(
      0, 0,
      19, 21,
      grad(
        -18, -20,
        18, 20,
        [
          '#fff3ae',
          '#f5bd43',
          '#d88a26'
        ]
      )
    )

    X.beginPath()
    X.ellipse(0, 0, 14, 16, 0, 0, TAU)
    X.strokeStyle = '#fff0a0'
    X.lineWidth = 2
    X.stroke()

    text(
      '$',
      0, 1,
      25,
      '#a36a22'
    )

    spark(
      -10, -13,
      4,
      '#fff8cf'
    )
  }

  // ========================================
  // MAGICAL GOLDEN STAR
  // ========================================

  else if (item.type === 'star') {
    poly(
      starShape(23),
      grad(
        -20, -22,
        18, 23,
        [
          '#fffbd1',
          '#ffd85e',
          '#ed9b27'
        ]
      ),
      '#fff3a3',
      2
    )

    poly([
      [0, -23],
      [0, 0],
      [-22, -7],
      [-10, -4]
    ], '#fff8c5')

    spark(-5, -8, 4, '#fff')
  }

  // ========================================
  // MAGNET POWER-UP
  // ========================================

  else if (item.type === 'magnet') {
    X.beginPath()
    X.arc(0, 0, 13, 0, Math.PI)
    X.strokeStyle = '#ed659e'
    X.lineWidth = 12
    X.stroke()

    rect(
      -19, -19,
      12, 20,
      3,
      '#ed659e'
    )

    rect(
      7, -19,
      12, 20,
      3,
      '#ed659e'
    )

    rect(
      -19, -19,
      12, 8,
      2,
      '#e9f5ff'
    )

    rect(
      7, -19,
      12, 8,
      2,
      '#e9f5ff'
    )

    line([
      [-15, -7],
      [-15, 0]
    ], '#ffb9d5', 2)

    spark(0, -19, 5, '#fff')
  }

  // ========================================
  // DANGEROUS BOMB
  // ========================================

  else {
    oval(
      0, 3,
      20, 20,
      grad(
        -15, -17,
        18, 20,
        [
          '#737b9b',
          '#34364c',
          '#17182b'
        ]
      )
    )

    // Glossy highlight

    oval(
      -7, -4,
      6, 4,
      '#aeb5ce88'
    )

    // Fuse connector

    rect(
      -6, -21,
      12, 8,
      2,
      '#a68b75'
    )

    // Burning fuse

    line([
      [0, -21],
      [3, -27],
      [12, -29]
    ], '#e3b478', 3)

    spark(
      13, -29,
      6,
      '#ffb84d'
    )

    // Warning outline

    X.beginPath()
    X.arc(0, 3, 22, 0, TAU)
    X.strokeStyle = '#ff647b'
    X.lineWidth = 1.5
    X.stroke()

    text(
      '!',
      0, 4,
      22,
      '#ff8b97'
    )
  }

  X.restore()
}

// ==========================================
// LUXURIOUS ROYAL TREASURE CHEST
// ==========================================

function chest(x, y, t) {
  X.save()

  X.translate(x, y)

  // Ground shadow

  oval(
    0, 34,
    51, 9,
    '#11142788'
  )

  // Open chest rim

  oval(
    0, -14,
    48, 13,
    '#9c6b35'
  )

  // Dark chest interior

  oval(
    0, -15,
    41, 8,
    '#201b35'
  )

  // Main chest body

  poly([
    [-43, -14],
    [43, -14],
    [35, 27],
    [26, 33],
    [-26, 33],
    [-35, 27]
  ],
    grad(
      0, -14,
      0, 33,
      [
        '#9b5279',
        '#683a63',
        '#3d284b'
      ]
    ),
    '#d6a34f',
    2
  )

  // Golden metal straps

  for (const a of [-30, 30]) {
    poly([
      [a - 5, -13],
      [a + 5, -13],
      [a + 4, 30],
      [a - 4, 30]
    ],
      grad(
        a - 5, 0,
        a + 5, 0,
        [
          '#9c632d',
          '#ffe09a',
          '#c58b39'
        ]
      )
    )
  }

  // Golden top border

  rect(
    -48, -18,
    96, 8,
    4,
    grad(
      0, -18,
      0, -10,
      [
        '#fff0b2',
        '#d6a34f'
      ]
    )
  )

  // Royal golden lock

  rect(
    -11, -3,
    22, 22,
    5,
    grad(
      -11, -3,
      11, 19,
      [
        '#fff0ae',
        '#b77a32'
      ]
    )
  )

  // Decorative turquoise gemstone

  poly([
    [0, 1],
    [6, 7],
    [0, 14],
    [-6, 7]
  ],
    '#78dce4',
    '#d9ffff'
  )

  // Animated golden sparkle

  spark(
    -38,
    -16,
    3 + Math.sin(t * 3),
    '#fff1c4'
  )

  X.restore()
}

// ==========================================
// CUSTOM HEART ICONS
// ==========================================

function heart(x, y, active) {
  X.save()

  X.translate(x, y)

  X.beginPath()
  X.moveTo(0, 9)

  X.bezierCurveTo(
    -23, -5,
    -9, -17,
    0, -8
  )

  X.bezierCurveTo(
    9, -17,
    23, -5,
    0, 9
  )

  X.fillStyle =
    active
      ? '#ff829e'
      : '#55516d'

  X.fill()

  X.restore()
}

// ==========================================
// MODERN GAME HUD
// ==========================================

function hud(game) {
  X.save()

  // Compact lives panel
  rect(
    22, 110,
    170, 42,
    12,
    '#18172edb',
    '#b5a3d34d'
  )

  text(
    'LIVES',
    55, 131,
    11,
    '#c6c1df'
  )

  for (let i = 0; i < 3; i++) {
    heart(
      92 + i * 32,
      131,
      i < game.lives
    )
  }

  // Power-up indicators
  let y = 162

  const powers = [
    ['MAGNET', game.magnetTime, 7, '#f59acb'],
    ['SHIELD', game.shieldTime, 2.5, '#8cf5ff']
  ]

  for (const [name, value, max, color] of powers) {
    if (value <= 0) continue

    rect(
      22, y,
      170, 28,
      9,
      '#17172ddd'
    )

    text(name, 60, y + 14, 11, color)

    rect(
      100, y + 11,
      55, 6,
      3,
      '#ffffff22'
    )

    rect(
      100, y + 11,
      55 * Math.min(1, value / max),
      6,
      3,
      color
    )

    text(
      Math.ceil(value) + 's',
      175, y + 14,
      10,
      color
    )

    y += 36
  }

  X.restore()
}

// ==========================================
// MAIN TREASURE CATCHER GAME
// ==========================================

export default {
  goal: 60,

  trail: '#ffd34e',

  pname: '💎 TREASURE CATCHER',

  hint: 'Move your basket to catch treasure. Avoid bombs!',

  // ========================================
  // INITIALIZATION
  // ========================================

  init() {
    this.items = []
    this.spawnTimer = 0
    this.time = 0
    this.lives = 3

    this.basketX = W / 2
    this.basketY = H - 72

    this.magnetTime = 0
    this.shieldTime = 0
    this.flash = 0

    this.message = 'CATCH THE TREASURE!'
    this.messageTime = 2

    this.caught = 0
  },

  // ========================================
  // GAME UPDATE
  // ========================================

  update(dt) {
    const speed = S[G.diff].sp

    this.time += dt
    this.spawnTimer -= dt

    this.magnetTime = Math.max(
      0,
      this.magnetTime - dt
    )

    this.shieldTime = Math.max(
      0,
      this.shieldTime - dt
    )

    this.flash = Math.max(
      0,
      this.flash - dt
    )

    this.messageTime = Math.max(
      0,
      this.messageTime - dt
    )

    // Follow MOTRIX horizontal movement

    this.basketX +=
      (M.sx - this.basketX) *
      Math.min(1, dt * 12)

    this.basketX = Math.max(
      55,
      Math.min(
        W - 55,
        this.basketX
      )
    )

    // ======================================
    // SPAWN FALLING TREASURE
    // ======================================

    if (this.spawnTimer <= 0) {
      this.spawnTimer =
        (.8 + Math.random() * .45) / speed

      const roll = Math.random()

      const item = ITEMS[
        roll < .48 ? 0 :
        roll < .76 ? 1 :
        roll < .87 ? 2 :
        roll < .93 ? 3 : 4
      ]

      this.items.push({
        ...item,

        x:
          35 +
          Math.random() * (W - 70),

        y: -35,

        r:
          item.type === 'bomb'
            ? 23
            : 21,

        vy:
          (145 + Math.random() * 100) *
          speed,

        rotation:
          Math.random() * 6,

        phase:
          Math.random() * 6,

        dead: false
      })
    }

    // ======================================
    // UPDATE FALLING OBJECTS
    // ======================================

    for (const item of this.items) {
      item.phase += dt * 4
      item.rotation += dt * 1.5

      // Magnet attracts valuable treasure

      if (
        this.magnetTime > 0 &&
        item.type !== 'bomb' &&
        Math.hypot(
          item.x - this.basketX,
          item.y - this.basketY
        ) < 270
      ) {
        const dx =
          this.basketX - item.x

        const dy =
          this.basketY - item.y

        const distance =
          Math.hypot(dx, dy) || 1

        item.x +=
          dx / distance * 330 * dt

        item.y +=
          dy / distance * 330 * dt
      }

      else {
        item.y += item.vy * dt

        item.x +=
          Math.sin(item.phase) * 22 * dt
      }

      // Collision detection

      const closeX =
        Math.abs(
          item.x - this.basketX
        ) < 48

      const closeY =
        Math.abs(
          item.y - this.basketY
        ) < 35

      if (
        closeX &&
        closeY &&
        !item.dead
      ) {
        item.dead = true

        // ==================================
        // BOMB COLLISION
        // ==================================

        if (item.type === 'bomb') {
          if (this.shieldTime > 0) {
            burst(
              item.x,
              item.y,
              '#6cf5ff',
              25
            )

            sfx(
              900,
              .15,
              'triangle'
            )

            this.message =
              'SHIELD SAVED YOU!'
          }

          else {
            this.lives--

            G.shake = .35
            this.flash = .25

            burst(
              item.x,
              item.y,
              '#ff536b',
              22
            )

            add(
              -5,
              item.x,
              item.y
            )

            sfx(
              120,
              .3,
              'sawtooth'
            )

            this.message =
              this.lives > 0
                ? 'OH NO! WATCH OUT!'
                : 'OOPS! KEEP GOING!'
          }

          this.messageTime = 1.2
        }

        // ==================================
        // MAGNET POWER-UP
        // ==================================

        else if (item.type === 'magnet') {
          this.magnetTime = 7

          this.caught++
          G.hits++

          givePower(7)

          burst(
            item.x,
            item.y,
            '#ff75bd',
            25
          )

          confetti(
            item.x,
            item.y,
            12
          )

          this.message =
            'MAGNET POWER!'

          this.messageTime = 1.3
        }

        // ==================================
        // COLLECT VALUABLE TREASURE
        // ==================================

        else {
          this.caught++
          G.hits++

          add(
            item.points,
            item.x,
            item.y
          )

          burst(
            item.x,
            item.y,
            item.color,
            15
          )

          if (item.type === 'star') {
            confetti(
              item.x,
              item.y,
              24
            )

            sfx(
              1100,
              .25,
              'triangle'
            )

            this.message =
              'SUPER STAR!'

            this.messageTime = 1.1
          }

          else {
            sfx(
              item.type === 'gem'
                ? 800
                : 600,
              .12
            )
          }
        }
      }
    }

    // Remove collected or missed objects

    this.items = this.items.filter(
      item =>
        !item.dead &&
        item.y < H + 45
    )

    // Continue until the shared timer ends

    if (
      this.lives <= 0 &&
      this.messageTime <= 0
    ) {
      this.message =
        'KEEP TRYING, TREASURE HUNTER!'

      this.messageTime = 2
    }
  },

  // ========================================
  // CLICK TO ACTIVATE MAGIC SHIELD
  // ========================================

  click(x, y) {
    this.shieldTime = 2.5

    ring(
      x,
      y,
      85,
      '#8cf5ff'
    )

    burst(
      x,
      y,
      '#8cf5ff',
      12
    )

    sfx(
      750,
      .15,
      'triangle'
    )

    this.message =
      'MAGIC SHIELD!'

    this.messageTime = 1
  },

  // ========================================
  // DRAW BACKGROUND
  // ========================================

  bg(t) {
    background(t)
  },

  // ========================================
  // RENDER GAME OBJECTS
  // ========================================

  draw() {
    X.save()

    // ======================================
    // MAGNET RADIUS
    // ======================================

    if (this.magnetTime > 0) {
      X.beginPath()

      X.arc(
        this.basketX,
        this.basketY,
        265,
        0,
        TAU
      )

      X.strokeStyle = '#ff75bd66'
      X.lineWidth = 2

      X.setLineDash([9, 8])
      X.stroke()
      X.setLineDash([])
    }

    // ======================================
    // GLOWING MAGIC SHIELD
    // ======================================

    if (this.shieldTime > 0) {
      const g = X.createRadialGradient(
        this.basketX,
        this.basketY,
        15,
        this.basketX,
        this.basketY,
        55
      )

      g.addColorStop(
        0,
        '#8cf5ff00'
      )

      g.addColorStop(
        1,
        '#8cf5ff33'
      )

      X.beginPath()

      X.arc(
        this.basketX,
        this.basketY,
        55,
        Math.PI,
        TAU
      )

      X.fillStyle = g
      X.fill()

      X.strokeStyle = '#8cf5ff'
      X.lineWidth = 3

      X.shadowColor = '#8cf5ff'
      X.shadowBlur = 12

      X.stroke()

      X.shadowBlur = 0
    }

    // ======================================
    // DRAW FALLING TREASURE
    // ======================================

    for (const item of this.items) {
      itemArt(item)
    }

    // ======================================
    // DRAW PLAYER TREASURE CHEST
    // ======================================

    chest(
      this.basketX,
      this.basketY,
      this.time
    )

    // ======================================
    // DRAW MODERN HUD
    // ======================================

    hud(this)

    // ======================================
    // PLAYER FEEDBACK MESSAGE
    // ======================================

    const msg =
      this.messageTime > 0
        ? this.message
        : 'MOVE LEFT & RIGHT TO COLLECT TREASURE'

    rect(
      W / 2 - 235,
      H - 29,
      470,
      25,
      10,
      '#17172de8',
      '#c7a46b44'
    )

    text(
      msg,
      W / 2,
      H - 16,
      12,
      this.messageTime > 0
        ? '#ffe2a2'
        : '#d8cce9'
    )

    X.restore()
  }
}
