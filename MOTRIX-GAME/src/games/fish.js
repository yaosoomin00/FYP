
import {
  X, W, H, M, S, G,
  near, add, burst, confetti,
  ring, glow, star, txt, sfx, givePower
} from '../engine/engine'

// ==========================================
// HUNGRY FISH
// ENCHANTED OCEAN KINGDOM
// ==========================================

const FOOD = [
  '175,205,220',
  '65,165,220',
  '240,145,105'
]

const FOOD_POINTS = [3, 4, 5]

const JELLY_PENALTY = 5
const PEARL_POINTS = 10

// ==========================================
// DRAWING UTILITIES
// ==========================================

function rand(i) {
  const n = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return n - Math.floor(n)
}

function circle(x, y, r, fill) {
  X.save()
  X.fillStyle = fill
  X.beginPath()
  X.arc(x, y, Math.max(0, r), 0, Math.PI * 2)
  X.fill()
  X.restore()
}

function ellipse(x, y, rx, ry, fill) {
  X.save()
  X.fillStyle = fill
  X.beginPath()
  X.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  X.fill()
  X.restore()
}

function rounded(x, y, w, h, r, fill) {
  X.save()
  X.fillStyle = fill
  X.beginPath()
  X.roundRect(x, y, w, h, r)
  X.fill()
  X.restore()
}

function path(fill, draw) {
  X.save()
  X.fillStyle = fill
  X.beginPath()
  draw()
  X.closePath()
  X.fill()
  X.restore()
}

function gradient(x, y, x2, y2, colours) {
  const g = X.createLinearGradient(x, y, x2, y2)

  colours.forEach((colour, i) => {
    g.addColorStop(
      i / Math.max(1, colours.length - 1),
      colour
    )
  })

  return g
}

function sparkle(x, y, size, colour) {
  path(colour, () => {
    X.moveTo(x, y - size)
    X.quadraticCurveTo(x + 2, y - 2, x + size, y)
    X.quadraticCurveTo(x + 2, y + 2, x, y + size)
    X.quadraticCurveTo(x - 2, y + 2, x - size, y)
    X.quadraticCurveTo(x - 2, y - 2, x, y - size)
  })
}

// ==========================================
// DREAMY PASTEL OCEAN
// ==========================================

function drawOcean() {
  const ocean = X.createLinearGradient(0, 0, W * 0.3, H)

  ocean.addColorStop(0, '#E6BCEB')
  ocean.addColorStop(0.18, '#B8B5E5')
  ocean.addColorStop(0.43, '#7699CF')
  ocean.addColorStop(0.72, '#6478B8')
  ocean.addColorStop(1, '#66558F')

  X.fillStyle = ocean
  X.fillRect(0, 0, W, H)

  // Pink ambient lighting

  const pink = X.createRadialGradient(
    90, 80, 0,
    90, 80, 470
  )

  pink.addColorStop(0, '#FFD4E9AA')
  pink.addColorStop(1, '#FFD4E900')

  X.fillStyle = pink
  X.fillRect(0, 0, W, H)

  // Turquoise ambient lighting

  const mint = X.createRadialGradient(
    W - 50, 160, 0,
    W - 50, 160, 430
  )

  mint.addColorStop(0, '#B3F1E788')
  mint.addColorStop(1, '#B3F1E700')

  X.fillStyle = mint
  X.fillRect(0, 0, W, H)

  // Soft lavender lighting

  const lavender = X.createRadialGradient(
    W / 2, H, 0,
    W / 2, H, 380
  )

  lavender.addColorStop(0, '#E2B7F255')
  lavender.addColorStop(1, '#E2B7F200')

  X.fillStyle = lavender
  X.fillRect(0, 0, W, H)
}

// ==========================================
// MAGICAL WATER SURFACE
// ==========================================

function drawSurface(t) {
  for (let layer = 0; layer < 4; layer++) {
    const y = 8 + layer * 10

    X.save()

    X.strokeStyle =
      `rgba(255,239,255,${0.22 - layer * 0.04})`

    X.lineWidth = 2

    X.beginPath()

    for (let x = 0; x <= W + 10; x += 10) {
      const wave =
        y +
        Math.sin(x * 0.015 + t * 0.7 + layer) * 6 +
        Math.sin(x * 0.031 - t * 0.4) * 2

      if (x === 0) X.moveTo(x, wave)
      else X.lineTo(x, wave)
    }

    X.stroke()
    X.restore()
  }
}

// ==========================================
// SOFT ROYAL LIGHT RAYS
// ==========================================

function drawLightRays(t) {
  for (let i = 0; i < 6; i++) {
    const x =
      -100 + i * 195 +
      Math.sin(t * 0.22 + i) * 25

    const light = X.createLinearGradient(
      0, 0, 0, H * 0.9
    )

    light.addColorStop(0, '#FFF1FF38')
    light.addColorStop(0.5, '#FFF1FF12')
    light.addColorStop(1, '#FFF1FF00')

    path(light, () => {
      X.moveTo(x, 0)
      X.lineTo(x + 35 + i % 3 * 15, 0)
      X.lineTo(x + 220, H)
      X.lineTo(x + 70, H)
    })
  }
}

// ==========================================
// DISTANT FANTASY LANDSCAPE
// ==========================================

function drawDistantLandscape() {
  const layers = [
    {
      y: H - 180,
      h: 65,
      colour: '#8D91C0'
    },
    {
      y: H - 125,
      h: 55,
      colour: '#7779AD'
    },
    {
      y: H - 70,
      h: 30,
      colour: '#68649C'
    }
  ]

  X.save()
  X.globalAlpha = 0.38

  layers.forEach((layer, i) => {
    path(layer.colour, () => {
      X.moveTo(0, H)

      for (let x = 0; x <= W + 20; x += 20) {
        const y =
          layer.y +
          Math.sin(x * 0.008 + i * 2) * layer.h +
          Math.sin(x * 0.016 + i) * 15

        X.lineTo(x, y)
      }

      X.lineTo(W, H)
    })
  })

  X.restore()
}

// ==========================================
// PALACE ARCH WINDOWS
// ==========================================

function archShape(x, y, w, h) {
  X.moveTo(x, y + h)
  X.lineTo(x, y + w / 2)

  X.quadraticCurveTo(
    x, y,
    x + w / 2, y
  )

  X.quadraticCurveTo(
    x + w, y,
    x + w, y + w / 2
  )

  X.lineTo(x + w, y + h)
}

function drawWindow(x, y, w, h, t, seed) {
  // Decorative golden frame

  path('#E7C7B0', () => {
    archShape(x - 3, y - 3, w + 6, h + 6)
  })

  const glass = gradient(
    x, y, x, y + h,
    ['#FDE7C3', '#E9B9E3', '#A9B9DC']
  )

  path(glass, () => {
    archShape(x, y, w, h)
  })

  X.save()

  X.strokeStyle = '#B59BC3'
  X.lineWidth = 1.5

  X.beginPath()
  X.moveTo(x + w / 2, y + 3)
  X.lineTo(x + w / 2, y + h)

  X.moveTo(x + 1, y + h * 0.55)
  X.lineTo(x + w - 1, y + h * 0.55)

  X.stroke()
  X.restore()

  const alpha =
    0.06 + (Math.sin(t + seed) + 1) * 0.05

  path(`rgba(255,246,208,${alpha})`, () => {
    archShape(x, y, w, h)
  })
}

// ==========================================
// ROYAL GOLDEN ROOFTOPS
// ==========================================

function drawRoof(x, y, w, h) {
  const roof = gradient(
    x - w / 2, y - h,
    x + w / 2, y,
    ['#FFF0CE', '#E5BD91', '#C69CB9']
  )

  path(roof, () => {
    X.moveTo(x - w / 2, y)

    X.bezierCurveTo(
      x - w * 0.35, y - h * 0.35,
      x - w * 0.12, y - h * 0.7,
      x, y - h
    )

    X.bezierCurveTo(
      x + w * 0.12, y - h * 0.7,
      x + w * 0.35, y - h * 0.35,
      x + w / 2, y
    )
  })

  X.save()
  X.strokeStyle = '#FFF0D377'
  X.lineWidth = 1.4

  for (let i = -2; i <= 2; i++) {
    X.beginPath()
    X.moveTo(x, y - h + 5)

    X.quadraticCurveTo(
      x + i * w * 0.08,
      y - h * 0.4,
      x + i * w * 0.18,
      y
    )

    X.stroke()
  }

  X.restore()

  rounded(
    x - w / 2 - 3,
    y - 2,
    w + 6, 6, 3,
    '#F2D9BD'
  )

  // Pearl ornament at the top

  circle(x, y - h - 4, 5, '#FFF0DD')
  circle(x - 1.5, y - h - 5.5, 1.8, '#FFFFFF')
}

// ==========================================
// ANIMATED ROYAL FLAGS
// ==========================================

function drawFlag(x, y, t, colour) {
  X.save()

  X.strokeStyle = '#D8C5C7'
  X.lineWidth = 2

  X.beginPath()
  X.moveTo(x, y)
  X.lineTo(x, y - 30)
  X.stroke()

  path(colour, () => {
    X.moveTo(x, y - 30)

    X.quadraticCurveTo(
      x + 13, y - 35 + Math.sin(t * 2) * 3,
      x + 29, y - 26
    )

    X.lineTo(x + 23, y - 19)

    X.quadraticCurveTo(
      x + 10, y - 24 + Math.sin(t * 2) * 3,
      x, y - 18
    )
  })

  X.restore()
}

// ==========================================
// PALACE TOWERS
// ==========================================

function drawTower(x, base, w, h, t, seed) {
  const top = base - h

  const wall = gradient(
    x - w / 2, top,
    x + w / 2, base,
    ['#E4D6EA', '#C3B5D8', '#9D96C2']
  )

  rounded(
    x - w / 2,
    top,
    w, h, 5,
    wall
  )

  // Vertical architectural highlights

  rounded(
    x - w / 2 + 4,
    top + 5,
    5, h - 10, 2,
    '#F7E8F055'
  )

  rounded(
    x + w / 2 - 8,
    top + 5,
    4, h - 10, 2,
    '#9387B755'
  )

  // Decorative stone bands

  for (let i = 0; i < 3; i++) {
    const y = top + 12 + i * (h - 20) / 3

    rounded(
      x - w / 2 - 3,
      y,
      w + 6, 5, 2,
      '#E3CEDD'
    )
  }

  const windowW = w * 0.34

  drawWindow(
    x - windowW / 2,
    top + h * 0.22,
    windowW,
    h * 0.25,
    t, seed
  )

  if (h > 120) {
    drawWindow(
      x - windowW / 2,
      top + h * 0.65,
      windowW,
      h * 0.2,
      t, seed + 1
    )
  }

  const roofH = w * 0.85

  drawRoof(
    x,
    top,
    w * 1.25,
    roofH
  )

  drawFlag(
    x,
    top - roofH - 8,
    t + seed,
    seed % 2
      ? '#E6B0CF'
      : '#B7DED9'
  )
}

// ==========================================
// GRAND PALACE ENTRANCE
// ==========================================

function drawRoyalGate(x, y, w, h) {
  path('#C3A5C6', () => {
    archShape(
      x - 10,
      y - 10,
      w + 20,
      h + 10
    )
  })

  path(
    gradient(x, y, x + w, y + h, [
      '#A6A1CB',
      '#7878A7',
      '#5F638E'
    ]),
    () => {
      archShape(x, y, w, h)
    }
  )

  // Door panels

  X.save()

  X.strokeStyle = '#E6C5C4'
  X.lineWidth = 2

  X.beginPath()
  X.moveTo(x + w / 2, y + 4)
  X.lineTo(x + w / 2, y + h)
  X.stroke()

  X.restore()

  circle(
    x + w * 0.42,
    y + h * 0.65,
    3,
    '#F7D8AA'
  )

  circle(
    x + w * 0.58,
    y + h * 0.65,
    3,
    '#F7D8AA'
  )

  // Golden crown ornament

  path('#F3D2A8', () => {
    X.moveTo(x + w / 2 - 14, y - 13)
    X.lineTo(x + w / 2 - 17, y - 26)
    X.lineTo(x + w / 2 - 6, y - 19)
    X.lineTo(x + w / 2, y - 32)
    X.lineTo(x + w / 2 + 6, y - 19)
    X.lineTo(x + w / 2 + 17, y - 26)
    X.lineTo(x + w / 2 + 14, y - 13)
  })
}

// ==========================================
// ENCHANTED UNDERWATER PALACE
// ==========================================

function drawPalace(x, y, scale, t) {
  X.save()

  X.translate(x, y)
  X.scale(scale, scale)

  // Keep the palace decorative, behind gameplay.

  X.globalAlpha = 0.48

  // Palace foundation

  rounded(
    -220, -15,
    440, 22, 5,
    '#B6A6CA'
  )

  rounded(
    -195, -28,
    390, 16, 4,
    '#D6C4D8'
  )

  // Distant towers

  drawTower(-175, -25, 48, 185, t, 1)
  drawTower(175, -25, 48, 185, t, 2)

  drawTower(-105, -25, 56, 230, t, 3)
  drawTower(105, -25, 56, 230, t, 4)

  // Central palace walls

  rounded(
    -145, -165,
    290, 140, 5,
    gradient(-145, -165, 145, -25, [
      '#E8D8E8',
      '#C5B6D7',
      '#ADA0C7'
    ])
  )

  // Decorative palace roof

  rounded(
    -150, -172,
    300, 12, 4,
    '#EAD3CF'
  )

  for (let i = 0; i < 10; i++) {
    rounded(
      -145 + i * 30,
      -184,
      17, 16, 3,
      '#DFCDDF'
    )
  }

  // Central royal tower

  drawTower(
    0, -30,
    88, 275,
    t, 5
  )

  // Side windows

  for (let i = 0; i < 3; i++) {
    drawWindow(
      -133 + i * 28,
      -140,
      18, 38,
      t, i
    )

    drawWindow(
      60 + i * 28,
      -140,
      18, 38,
      t, i + 4
    )
  }

  // Main entrance

  drawRoyalGate(
    -35, -117,
    70, 92
  )

  // Front towers

  drawTower(-205, -10, 45, 130, t, 6)
  drawTower(205, -10, 45, 130, t, 7)

  // Palace stairs

  for (let i = 0; i < 4; i++) {
    rounded(
      -45 - i * 13,
      -24 + i * 7,
      90 + i * 26,
      8, 2,
      i % 2 ? '#C5B4D1' : '#E2CEDC'
    )
  }

  X.restore()
}

// ==========================================
// ANCIENT ROYAL ARCHWAYS
// ==========================================

function drawRoyalArch(x, y, size, t) {
  X.save()

  X.translate(x, y)
  X.scale(size, size)
  X.globalAlpha = 0.5

  const stone = gradient(
    -65, -150, 65, 0,
    ['#E6D5E7', '#B9A8CE', '#958DBB']
  )

  // Left and right pillars

  rounded(-65, -90, 24, 90, 3, stone)
  rounded(41, -90, 24, 90, 3, stone)

  // Curved arch

  X.save()

  X.strokeStyle = stone
  X.lineWidth = 23

  X.beginPath()

  X.arc(
    0, -90, 53,
    Math.PI, Math.PI * 2
  )

  X.stroke()

  X.strokeStyle = '#F5DFE5'
  X.lineWidth = 3

  X.beginPath()

  X.arc(
    0, -90, 64,
    Math.PI, Math.PI * 2
  )

  X.stroke()
  X.restore()

  // Pillar bases

  rounded(-73, -8, 40, 12, 3, '#DCC6DC')
  rounded(33, -8, 40, 12, 3, '#DCC6DC')

  // Decorative capital

  rounded(-71, -94, 36, 10, 3, '#EAD5DD')
  rounded(35, -94, 36, 10, 3, '#EAD5DD')

  // Royal pearl

  circle(0, -151, 8, '#F7E6F4')

  sparkle(
    0, -151,
    4 + Math.sin(t * 1.5),
    '#FFFFFF'
  )

  X.restore()
}

// ==========================================
// MAGICAL CRYSTALS
// ==========================================

function drawCrystal(x, y, size, colour, rotation = 0) {
  X.save()

  X.translate(x, y)
  X.rotate(rotation)
  X.scale(size, size)

  const crystal = gradient(
    -20, -90, 20, 0,
    [colour[0], colour[1], colour[2]]
  )

  path(crystal, () => {
    X.moveTo(-16, 0)
    X.lineTo(-23, -58)
    X.lineTo(0, -94)
    X.lineTo(23, -58)
    X.lineTo(16, 0)
  })

  // Bright crystal face

  path('#FFFFFF38', () => {
    X.moveTo(0, -94)
    X.lineTo(-23, -58)
    X.lineTo(-8, -45)
    X.lineTo(0, 0)
  })

  // Shaded crystal face

  path('#68569C44', () => {
    X.moveTo(0, -94)
    X.lineTo(23, -58)
    X.lineTo(8, -45)
    X.lineTo(0, 0)
  })

  X.save()

  X.strokeStyle = '#FFFFFF44'
  X.lineWidth = 1.3

  X.beginPath()
  X.moveTo(0, -94)
  X.lineTo(0, 0)
  X.stroke()

  X.restore()

  X.restore()
}

function drawCrystalGarden(x, y, size, type, t) {
  const palettes = [
    ['#F8D4EE', '#C49CDE', '#8B78C0'],
    ['#D7FFF2', '#8FD7D6', '#6D9EBF'],
    ['#FCE0CD', '#E7B2D1', '#B18CC9']
  ]

  const colour = palettes[type % palettes.length]

  X.save()

  X.translate(x, y)
  X.scale(size, size)

  ellipse(
    0, -3,
    43, 13,
    '#655D9444'
  )

  drawCrystal(-25, 0, 0.62, colour, -0.35)
  drawCrystal(23, 0, 0.75, colour, 0.32)
  drawCrystal(0, 0, 1.0, colour)

  drawCrystal(-37, 1, 0.35, colour, -0.5)
  drawCrystal(37, 1, 0.42, colour, 0.5)

  sparkle(
    -10, -70,
    3 + Math.sin(t + x) * 1.2,
    '#FFFFFF88'
  )

  X.restore()
}

// ==========================================
// ROYAL PEARL SHELLS
// ==========================================

function drawPearlShell(x, y, size) {
  X.save()

  X.translate(x, y)
  X.scale(size, size)

  // Open shell

  path(
    gradient(0, -45, 0, 10, [
      '#F6DCE9',
      '#C9B0D8',
      '#9B91BF'
    ]),
    () => {
      X.moveTo(0, 5)

      for (let i = 0; i <= 18; i++) {
        const angle =
          Math.PI + i / 18 * Math.PI

        const r =
          38 + Math.sin(i * 1.6) * 3

        X.lineTo(
          Math.cos(angle) * r,
          Math.sin(angle) * r
        )
      }

      X.lineTo(0, 5)
    }
  )

  // Shell ridges

  X.save()

  X.strokeStyle = '#FFF0F355'
  X.lineWidth = 1.8

  for (let i = 0; i <= 8; i++) {
    const angle =
      Math.PI + i / 8 * Math.PI

    X.beginPath()
    X.moveTo(0, 3)

    X.lineTo(
      Math.cos(angle) * 34,
      Math.sin(angle) * 34
    )

    X.stroke()
  }

  X.restore()

  ellipse(
    0, 4,
    35, 12,
    '#C4AED2'
  )

  ellipse(
    0, 0,
    29, 8,
    '#E6D0E5'
  )

  // Decorative pearl

  const pearl = X.createRadialGradient(
    -4, -15, 1,
    0, -9, 12
  )

  pearl.addColorStop(0, '#FFFFFF')
  pearl.addColorStop(0.5, '#F5E6EF')
  pearl.addColorStop(1, '#C6B3D7')

  circle(0, -9, 12, pearl)

  ellipse(-4, -13, 4, 2, '#FFFFFFCC')

  X.restore()
}

// ==========================================
// ELEGANT FANTASY AQUATIC PLANTS
// ==========================================

function drawRoyalPlant(x, y, size, t, seed) {
  X.save()

  X.translate(x, y)
  X.scale(size, size)

  const colours = [
    '#A6B6D8',
    '#C4A9D8',
    '#9BCDCB',
    '#D5A9CB'
  ]

  for (let i = 0; i < 5; i++) {
    const height =
      38 + rand(seed + i) * 55

    const sway =
      Math.sin(t * 0.8 + i + seed) * 10

    const startX = (i - 2) * 10

    const tipX =
      startX * 1.5 + sway

    path(colours[i % colours.length], () => {
      X.moveTo(startX - 3, 0)

      X.bezierCurveTo(
        startX - 15, -height * 0.4,
        tipX - 9, -height * 0.7,
        tipX, -height
      )

      X.bezierCurveTo(
        tipX + 12, -height * 0.6,
        startX + 12, -height * 0.25,
        startX + 3, 0
      )
    })
  }

  X.restore()
}

// ==========================================
// MAGICAL FLOATING DUST
// ==========================================

function drawMagicDust(t) {
  for (let i = 0; i < 36; i++) {
    const x =
      (rand(i + 100) * W + t * 3) % W

    const y =
      rand(i + 200) * H +
      Math.sin(t * 0.7 + i) * 12

    const alpha =
      0.12 +
      (Math.sin(t + i) + 1) * 0.09

    circle(
      x, y,
      0.8 + rand(i + 300) * 1.2,
      `rgba(255,239,255,${alpha})`
    )
  }

  // Tiny star-like glimmers

  for (let i = 0; i < 12; i++) {
    const x = rand(i + 500) * W

    const y =
      55 + rand(i + 600) * (H - 110)

    const size =
      1.5 + (Math.sin(t * 1.4 + i) + 1)

    sparkle(
      x, y, size,
      '#FFF1FF55'
    )
  }
}

// ==========================================
// DELICATE TRANSPARENT BUBBLES
// ==========================================

function drawBubbles(t) {
  X.save()

  for (let i = 0; i < 18; i++) {
    const x =
      rand(i + 400) * W +
      Math.sin(t * 0.7 + i) * 12

    const y =
      H + 20 -
      ((t * (12 + i % 5 * 4) + i * 73) %
      (H + 40))

    const r =
      2 + rand(i + 450) * 5

    circle(x, y, r, '#FFFFFF09')

    X.strokeStyle = '#F6E6FF44'
    X.lineWidth = 0.8

    X.beginPath()
    X.arc(x, y, r, 0, Math.PI * 2)
    X.stroke()

    ellipse(
      x - r * 0.3,
      y - r * 0.4,
      r * 0.25,
      r * 0.12,
      '#FFFFFF77'
    )
  }

  X.restore()
}

// ==========================================
// ENCHANTED KINGDOM SEABED
// ==========================================

function drawSeabed(t) {
  // Layered lavender sand

  path('#9186B4', () => {
    X.moveTo(0, H - 40)

    for (let x = 0; x <= W + 20; x += 20) {
      X.lineTo(
        x,
        H - 40 +
        Math.sin(x * 0.012) * 9
      )
    }

    X.lineTo(W, H)
    X.lineTo(0, H)
  })

  const sand = gradient(
    0, H - 25, 0, H,
    ['#D8C2D7', '#B6A5C8', '#9C90B7']
  )

  path(sand, () => {
    X.moveTo(0, H - 24)

    for (let x = 0; x <= W + 20; x += 20) {
      X.lineTo(
        x,
        H - 24 +
        Math.sin(x * 0.017 + 1) * 5
      )
    }

    X.lineTo(W, H)
    X.lineTo(0, H)
  })

  // Fine shimmering sand texture

  for (let i = 0; i < 60; i++) {
    ellipse(
      rand(i + 700) * W,
      H - 14 + rand(i + 800) * 13,
      1 + rand(i) * 1.4,
      0.7,
      '#F7E3EE55'
    )
  }

  // Decorative crystal gardens

  drawCrystalGarden(
    45, H - 10, 0.9, 0, t
  )

  drawCrystalGarden(
    180, H - 8, 0.52, 1, t
  )

  drawCrystalGarden(
    370, H - 7, 0.38, 2, t
  )

  drawCrystalGarden(
    620, H - 7, 0.42, 0, t
  )

  drawCrystalGarden(
    800, H - 8, 0.6, 1, t
  )

  drawCrystalGarden(
    W - 28, H - 10, 0.95, 2, t
  )

  // Elegant aquatic plants

  drawRoyalPlant(105, H - 7, 0.8, t, 10)
  drawRoyalPlant(250, H - 6, 0.5, t, 20)
  drawRoyalPlant(710, H - 7, 0.5, t, 30)
  drawRoyalPlant(875, H - 7, 0.8, t, 40)

  // Royal pearl shells

  drawPearlShell(140, H - 8, 0.65)
  drawPearlShell(315, H - 6, 0.45)
  drawPearlShell(540, H - 6, 0.5)
  drawPearlShell(745, H - 7, 0.6)
}

// ==========================================
// COMPLETE KINGDOM BACKGROUND
// ==========================================

function drawKingdom(t) {
  X.save()

  drawOcean()
  drawSurface(t)
  drawLightRays(t)
  drawDistantLandscape()

  // Distant miniature palaces

  drawPalace(
    115,
    H - 80,
    0.43,
    t
  )

  drawPalace(
    W - 110,
    H - 85,
    0.4,
    t + 2
  )

  // Grand central underwater palace

  drawPalace(
    W / 2,
    H - 38,
    1.12,
    t
  )

  // Decorative royal archways

  drawRoyalArch(
    95,
    H - 20,
    1.15,
    t
  )

  drawRoyalArch(
    W - 95,
    H - 20,
    1.15,
    t + 1
  )

  // Soft magical haze

  const haze = X.createLinearGradient(
    0, H * 0.35,
    0, H
  )

  haze.addColorStop(0, '#B9B8E000')
  haze.addColorStop(0.65, '#B9B8E022')
  haze.addColorStop(1, '#B9B8E000')

  X.fillStyle = haze
  X.fillRect(0, 0, W, H)

  drawMagicDust(t)
  drawBubbles(t)
  drawSeabed(t)

  X.restore()
}

// ==========================================
// PREMIUM GOLDEN PLAYER FISH
// ==========================================

// ==========================================
// REALISTIC CUTE FANCY GOLDFISH
// ==========================================

function drawFish(x, y, r, face, t) {
  X.save()

  X.translate(x, y)
  X.scale(face * r, r)

  const wave = Math.sin(t * 9)

  const fin = gradient(
    -1.8, -1, -0.3, 1,
    [
      '#FFF3D8',
      '#FFBD91',
      '#E77979CC',
      '#F9D3BD99'
    ]
  )

  const stroke = (colour, width, draw) => {
    X.beginPath()
    draw()
    X.strokeStyle = colour
    X.lineWidth = width
    X.lineCap = 'round'
    X.stroke()
  }

  // ========================================
  // BEAUTIFUL FLOWING BUTTERFLY TAIL
  // ========================================

  X.save()

  X.translate(-0.94, 0)
  X.rotate(wave * 0.19)

  for (const d of [-1, 1]) {
    X.save()
    X.scale(1, d)

    path(fin, () => {
      X.moveTo(0.08, 0)

      X.bezierCurveTo(
        -0.45, -0.18,
        -0.78, -1.18,
        -1.25, -1.03
      )

      X.bezierCurveTo(
        -1.48, -0.84,
        -1.12, -0.64,
        -1.43, -0.48
      )

      X.bezierCurveTo(
        -1.57, -0.22,
        -0.92, -0.04,
        -1.16, 0.12
      )

      X.quadraticCurveTo(
        -0.46, 0.23,
        0.08, 0
      )
    })

    // Fine translucent tail details

    for (let i = 0; i < 9; i++) {
      const p = i / 8

      stroke(
        'rgba(153,65,68,0.28)',
        0.018,
        () => {
          X.moveTo(0, 0)

          X.quadraticCurveTo(
            -0.53,
            -0.12 - p * 0.33,
            -1.2 - Math.sin(p * Math.PI) * 0.16,
            0.05 - p * 1.02
          )
        }
      )
    }

    // Soft reflective tail edge

    stroke('#FFF0D7AA', 0.025, () => {
      X.moveTo(0, 0)

      X.bezierCurveTo(
        -0.45, -0.18,
        -0.78, -1.18,
        -1.25, -1.03
      )
    })

    X.restore()
  }

  X.restore()

  // ========================================
  // ELEGANT DORSAL FIN
  // ========================================

  path(fin, () => {
    X.moveTo(-0.82, -0.45)

    X.bezierCurveTo(
      -0.65, -1.18,
      -0.05, -1.34,
      0.35, -0.65
    )

    X.quadraticCurveTo(
      -0.25, -0.83,
      -0.82, -0.45
    )
  })

  // Natural fin rays

  for (let i = 0; i < 7; i++) {
    stroke('#B86D634D', 0.018, () => {
      X.moveTo(
        -0.72 + i * 0.13,
        -0.54
      )

      X.lineTo(
        -0.58 + i * 0.12,
        -0.94 - Math.sin(i / 6 * Math.PI) * 0.13
      )
    })
  }

  // ========================================
  // LOWER FIN
  // ========================================

  path(fin, () => {
    X.moveTo(-0.63, 0.55)

    X.quadraticCurveTo(
      -0.66, 1.12,
      -0.12, 0.95
    )

    X.quadraticCurveTo(
      0.12, 0.81,
      0.22, 0.58
    )
  })

  // ========================================
  // NATURAL ROUNDED FISH BODY
  // ========================================

  function bodyShape() {
    X.beginPath()

    X.moveTo(-1.13, 0)

    X.bezierCurveTo(
      -0.82, -0.63,
      -0.22, -0.96,
      0.49, -0.76
    )

    X.bezierCurveTo(
      0.94, -0.65,
      1.23, -0.31,
      1.24, 0.06
    )

    X.bezierCurveTo(
      1.26, 0.48,
      0.72, 0.82,
      0.15, 0.79
    )

    X.bezierCurveTo(
      -0.45, 0.78,
      -0.87, 0.42,
      -1.13, 0
    )

    X.closePath()
  }

  // Realistic golden peach skin

  const skin = X.createRadialGradient(
    0.15, -0.48, 0.04,
    0, 0, 1.4
  )

  skin.addColorStop(0, '#FFF4D8')
  skin.addColorStop(0.32, '#FFD39B')
  skin.addColorStop(0.66, '#F4A16E')
  skin.addColorStop(1, '#B94F45')

  bodyShape()

  X.fillStyle = skin
  X.fill()

  // ========================================
  // SOFT PEARLESCENT BELLY
  // ========================================

  X.save()

  bodyShape()
  X.clip()

  const belly = X.createRadialGradient(
    0.22, 0.55, 0.02,
    0.22, 0.55, 0.83
  )

  belly.addColorStop(0, '#FFF6DEEE')
  belly.addColorStop(1, '#FFF6DE00')

  X.fillStyle = belly

  X.fillRect(
    -1.3,
    -1,
    2.7,
    2
  )

  // ========================================
  // REALISTIC IRIDESCENT FISH SCALES
  // ========================================

  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {

      const sx =
        -1.02 +
        col * 0.17 +
        (row % 2) * 0.085

      const sy =
        -0.72 +
        row * 0.18

      const a =
        0.12 +
        0.12 * rand(row * 19 + col)

      // Scale shadow

      stroke(
        `rgba(157,75,48,${a})`,
        0.014,
        () => {
          X.arc(
            sx,
            sy,
            0.115,
            -1.2,
            1.2
          )
        }
      )

      // Scale reflection

      stroke(
        `rgba(255,248,220,${a + 0.12})`,
        0.018,
        () => {
          X.arc(
            sx - 0.018,
            sy - 0.012,
            0.105,
            -1.1,
            0.35
          )
        }
      )
    }
  }

  X.restore()

  // ========================================
  // NATURAL GILL COVER
  // ========================================

  stroke('#AD604B88', 0.025, () => {
    X.moveTo(0.35, -0.52)

    X.bezierCurveTo(
      0.1, -0.25,
      0.12, 0.32,
      0.43, 0.49
    )
  })

  // ========================================
  // ANIMATED PECTORAL FIN
  // ========================================

  X.save()

  X.translate(0.19, 0.18)

  X.rotate(
    Math.sin(t * 11) * 0.19
  )

  const sideFin = gradient(
    0, 0,
    -0.65, 0.6,
    [
      '#F7AE78',
      '#FFD8ADDD',
      '#E78778AA'
    ]
  )

  path(sideFin, () => {
    X.moveTo(0, 0)

    X.bezierCurveTo(
      -0.42, -0.16,
      -0.84, 0.32,
      -0.66, 0.54
    )

    X.bezierCurveTo(
      -0.44, 0.67,
      -0.1, 0.28,
      0, 0
    )
  })

  // Fine side fin details

  for (let i = 0; i < 5; i++) {
    stroke('#FFF2D599', 0.015, () => {
      X.moveTo(0, 0)

      X.quadraticCurveTo(
        -0.3, 0.08,
        -0.63 + i * 0.065,
        0.46 + i * 0.02
      )
    })
  }

  X.restore()

  // ========================================
  // BEAUTIFUL GLOSSY FISH EYE
  // ========================================

  const eye = X.createRadialGradient(
    0.72, -0.33, 0.02,
    0.79, -0.24, 0.27
  )

  eye.addColorStop(0, '#FFF9E7')
  eye.addColorStop(0.65, '#E4C6A1')
  eye.addColorStop(1, '#9E5B49')

  ellipse(
    0.78,
    -0.24,
    0.255,
    0.28,
    eye
  )

  // Natural golden brown iris

  const iris = X.createRadialGradient(
    0.83, -0.29, 0.01,
    0.84, -0.23, 0.19
  )

  iris.addColorStop(0, '#C69B62')
  iris.addColorStop(0.6, '#80513A')
  iris.addColorStop(1, '#392B32')

  circle(
    0.84,
    -0.23,
    0.19,
    iris
  )

  // Dark pupil

  circle(
    0.86,
    -0.23,
    0.135,
    '#171C29'
  )

  // Natural eye reflections

  ellipse(
    0.79,
    -0.32,
    0.065,
    0.075,
    '#FFFFFF'
  )

  circle(
    0.92,
    -0.16,
    0.027,
    '#FFFFFFBB'
  )

  // ========================================
  // SOFT PEACH CHEEK
  // ========================================

  ellipse(
    0.88,
    0.17,
    0.15,
    0.085,
    '#F18C7955'
  )

  // ========================================
  // SMALL NATURAL FISH MOUTH
  // ========================================

  stroke('#A85B4C', 0.032, () => {
    X.moveTo(1.23, 0.1)

    X.quadraticCurveTo(
      1.13, 0.19,
      1.04, 0.13
    )
  })

  stroke('#FFE4C7', 0.025, () => {
    X.moveTo(1.22, 0.075)

    X.lineTo(
      1.16,
      0.08
    )
  })

  X.restore()
}
// ==========================================
// MAGICAL JELLYFISH
// ==========================================

function jelly(x, y, r, t) {
  X.save()
  X.translate(x, y)

  const pulse = 1 + Math.sin(t * 3) * 0.07

  X.scale(pulse, 1 / pulse)

  // Long venomous tentacles

  for (let i = 0; i < 11; i++) {
    const offset = (i - 5) * r * 0.16

    const length =
      r * (2.1 + Math.sin(i * 2.3) * 0.4)

    const tentacle = X.createLinearGradient(
      0, 0, 0, length
    )

    tentacle.addColorStop(0, '#C83B72DD')
    tentacle.addColorStop(0.4, '#8E285ECC')
    tentacle.addColorStop(0.8, '#DC7399AA')
    tentacle.addColorStop(1, '#E5A6CA44')

    X.strokeStyle = tentacle
    X.lineWidth = i % 3 === 0 ? 2.8 : 1.4
    X.lineCap = 'round'

    X.beginPath()
    X.moveTo(offset, 0)

    for (let j = 1; j <= 32; j++) {
      const p = j / 32

      const sway =
        Math.sin(t * 3.2 + p * 8 + i * 0.7) *
        r * 0.22 * p

      X.lineTo(
        offset + sway,
        length * p
      )
    }

    X.stroke()
  }

  // Thick oral arms

  for (let i = -1; i <= 1; i++) {
    path(
      gradient(0, 0, 0, r * 1.5, [
        '#F2A4BDCC',
        '#AC416EAA',
        '#7D295B33'
      ]),
      () => {
        X.moveTo(i * r * 0.25 - 4, 0)

        for (let j = 0; j <= 20; j++) {
          const p = j / 20

          X.lineTo(
            i * r * 0.25 +
            Math.sin(t * 3 + p * 12 + i) * 5 -
            4 * (1 - p),
            p * r * 1.5
          )
        }

        for (let j = 20; j >= 0; j--) {
          const p = j / 20

          X.lineTo(
            i * r * 0.25 +
            Math.sin(t * 3 + p * 12 + i) * 5 +
            4 * (1 - p),
            p * r * 1.5
          )
        }
      }
    )
  }

  // Translucent jellyfish bell

  const bell = X.createRadialGradient(
    -r * 0.3,
    -r * 0.65,
    1,
    0,
    -r * 0.2,
    r * 1.3
  )

  bell.addColorStop(0, '#FFD5E3DD')
  bell.addColorStop(0.3, '#D875A9CC')
  bell.addColorStop(0.7, '#963C78DD')
  bell.addColorStop(1, '#572B64EE')

  path(bell, () => {
    X.moveTo(-r, 0)

    X.bezierCurveTo(
      -r * 1.05, -r * 1.35,
      r * 1.05, -r * 1.35,
      r, 0
    )

    X.quadraticCurveTo(
      0, r * 0.3,
      -r, 0
    )
  })

  // Internal radial canals

  X.save()

  X.strokeStyle = '#F8BCD777'
  X.lineWidth = 1.1

  for (let i = -4; i <= 4; i++) {
    X.beginPath()
    X.moveTo(0, -r * 0.78)

    X.quadraticCurveTo(
      i * r * 0.12,
      -r * 0.4,
      i * r * 0.21,
      0
    )

    X.stroke()
  }

  X.restore()

  // Visible internal organs

  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2

    ellipse(
      Math.cos(a) * r * 0.22,
      -r * 0.35 + Math.sin(a) * r * 0.15,
      r * 0.17,
      r * 0.1,
      '#922C6299'
    )
  }

  // Bell rim

  ellipse(
    0, 0,
    r * 0.96,
    r * 0.13,
    '#E8A3C477'
  )

  // Natural surface reflection

  ellipse(
    -r * 0.3,
    -r * 0.65,
    r * 0.36,
    r * 0.09,
    '#FFFFFF77'
  )

  X.restore()

  // Clear danger warning

  X.save()

  X.font = 'bold 11px Arial'
  X.textAlign = 'center'
  X.textBaseline = 'middle'

  rounded(
    x - 34,
    y - r - 22,
    68,
    18,
    5,
    '#8D203D'
  )

  X.fillStyle = '#FFFFFF'
  X.fillText(
    'DANGER',
    x,
    y - r - 13
  )

  X.restore()
}

// ==========================================
// GLOWING FOOD COLLECTIBLES
// ==========================================

// ==========================================
// REALISTIC SMALL SWIMMING FISH
// ==========================================

function drawSmallFish(o, t, type) {
  const r = o.r * 0.8

  const palettes = [
    [
      '#39586D',
      '#8EAEBE',
      '#D9E6EB',
      '#F5F8FA'
    ],
    [
      '#174F83',
      '#318DBA',
      '#73C9E3',
      '#D6F3F7'
    ]
  ]

  const c = palettes[type % 2]

  X.save()

  X.translate(o.x, o.y)

  // Face swimming direction

  X.scale(
    o.dir || (o.vx < 0 ? -1 : 1),
    1
  )

  X.rotate(Math.sin(o.ph) * 0.08)

  // Forked swimming tail

  X.save()

  X.translate(-r * 0.95, 0)

  X.rotate(
    Math.sin(t * 15 + o.ph) * 0.35
  )

  path(
    gradient(-r, -r, 0, r, [
      c[0], c[1], c[2]
    ]),
    () => {
      X.moveTo(0, 0)

      X.lineTo(
        -r * 0.8,
        -r * 0.65
      )

      X.quadraticCurveTo(
        -r * 0.45, 0,
        -r * 0.8, r * 0.65
      )

      X.lineTo(0, 0)
    }
  )

  // Tail fin rays

  X.strokeStyle = '#FFFFFF44'
  X.lineWidth = 0.8

  for (let i = -2; i <= 2; i++) {
    X.beginPath()
    X.moveTo(0, 0)

    X.lineTo(
      -r * 0.68,
      i * r * 0.23
    )

    X.stroke()
  }

  X.restore()

  // Dorsal fin

  path(c[0] + 'CC', () => {
    X.moveTo(-r * 0.65, -r * 0.25)

    X.quadraticCurveTo(
      -r * 0.3,
      -r * 0.95,
      r * 0.35,
      -r * 0.38
    )
  })

  // Lower fin

  path(c[1] + 'AA', () => {
    X.moveTo(-r * 0.45, r * 0.3)

    X.quadraticCurveTo(
      -r * 0.1,
      r * 0.8,
      r * 0.3,
      r * 0.35
    )
  })

  // Streamlined fish body

  path(
    gradient(0, -r, 0, r, c),
    () => {
      X.moveTo(-r * 1.15, 0)

      X.bezierCurveTo(
        -r * 0.7, -r * 0.65,
        r * 0.65, -r * 0.65,
        r * 1.15, 0
      )

      X.bezierCurveTo(
        r * 0.65, r * 0.65,
        -r * 0.7, r * 0.65,
        -r * 1.15, 0
      )
    }
  )

  // Small overlapping scales

  X.save()

  X.beginPath()

  X.ellipse(
    0, 0,
    r * 0.93,
    r * 0.43,
    0, 0, Math.PI * 2
  )

  X.clip()

  X.strokeStyle = '#FFFFFF55'
  X.lineWidth = 0.7

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 8; col++) {
      const sx =
        -r * 0.85 +
        col * r * 0.2 +
        (row % 2) * r * 0.1

      const sy =
        -r * 0.3 +
        row * r * 0.2

      X.beginPath()

      X.arc(
        sx,
        sy,
        r * 0.12,
        -Math.PI / 2,
        Math.PI / 2
      )

      X.stroke()
    }
  }

  X.restore()

  // Natural lateral line

  X.strokeStyle = c[0] + '66'
  X.lineWidth = 1

  X.beginPath()
  X.moveTo(-r * 0.85, 0)

  X.quadraticCurveTo(
    0, r * 0.12,
    r * 0.5, 0
  )

  X.stroke()

  // Gill cover

  X.strokeStyle = '#354B5E99'
  X.lineWidth = 1.2

  X.beginPath()

  X.quadraticCurveTo(
    r * 0.42,
    -r * 0.35,
    r * 0.5,
    r * 0.3
  )

  X.moveTo(
    r * 0.42,
    -r * 0.35
  )

  X.quadraticCurveTo(
    r * 0.16, 0,
    r * 0.5, r * 0.3
  )

  X.stroke()

  // Animated pectoral fin

  X.save()

  X.translate(r * 0.25, r * 0.1)

  X.rotate(
    Math.sin(t * 12 + o.ph) * 0.2
  )

  path(c[2] + 'AA', () => {
    X.moveTo(0, 0)

    X.quadraticCurveTo(
      -r * 0.75,
      -r * 0.1,
      -r * 0.45,
      r * 0.4
    )

    X.lineTo(0, 0)
  })

  X.restore()

  // Realistic small eye

  circle(
    r * 0.76,
    -r * 0.14,
    r * 0.13,
    '#DCE6D6'
  )

  circle(
    r * 0.79,
    -r * 0.14,
    r * 0.085,
    '#101820'
  )

  circle(
    r * 0.76,
    -r * 0.18,
    r * 0.025,
    '#FFFFFF'
  )

  // Small mouth

  X.strokeStyle = '#344A5C'
  X.lineWidth = 1

  X.beginPath()

  X.moveTo(
    r * 1.13,
    r * 0.04
  )

  X.lineTo(
    r * 0.94,
    r * 0.08
  )

  X.stroke()

  // Metallic reflection

  ellipse(
    -r * 0.1,
    -r * 0.28,
    r * 0.47,
    r * 0.07,
    '#FFFFFF77'
  )

  X.restore()
}


// ==========================================
// REALISTIC SHRIMP
// ==========================================

function drawShrimp(o, t) {
  const r = o.r * 0.75

  X.save()

  X.translate(o.x, o.y)

  X.scale(
    o.dir || (o.vx < 0 ? -1 : 1),
    1
  )

  X.rotate(Math.sin(o.ph) * 0.1)

  // Thin antennae

  X.strokeStyle = '#E9B3A0'
  X.lineWidth = 1.2
  X.lineCap = 'round'

  for (let i = 0; i < 2; i++) {
    X.beginPath()

    X.moveTo(
      r * 0.6,
      -r * 0.3
    )

    X.quadraticCurveTo(
      r * 1.4,
      -r * 0.9 + i * 8,
      r * 2,
      -r * 0.45 +
      Math.sin(t * 4 + i) * 5
    )

    X.stroke()
  }

  // Small swimming legs

  for (let i = 0; i < 7; i++) {
    const x = r * 0.5 - i * r * 0.2

    X.beginPath()
    X.moveTo(x, r * 0.15)

    X.quadraticCurveTo(
      x - r * 0.2,
      r * 0.45,
      x - r * 0.3 +
      Math.sin(t * 12 + i) * 3,
      r * 0.75
    )

    X.strokeStyle = '#F2B8A5BB'
    X.stroke()
  }

  // Curved segmented abdomen

  for (let i = 6; i >= 0; i--) {
    const p = i / 6

    const x =
      r * 0.55 - p * r * 1.6

    const y =
      Math.sin(p * Math.PI * 0.75) *
      r * 0.55

    const size =
      r * (0.36 - p * 0.18)

    const shell = X.createRadialGradient(
      x - size * 0.3,
      y - size * 0.5,
      1,
      x, y, size
    )

    shell.addColorStop(0, '#FFE4CB')
    shell.addColorStop(0.45, '#EFA88D')
    shell.addColorStop(1, '#B65E51')

    ellipse(
      x,
      y,
      size * 1.1,
      size,
      shell
    )

    ellipse(
      x,
      y - size * 0.4,
      size * 0.55,
      size * 0.12,
      '#FFFFFF66'
    )
  }

  // Tail fan

  X.save()

  X.translate(
    -r * 1.05,
    r * 0.42
  )

  X.rotate(
    Math.sin(t * 10) * 0.3
  )

  for (let i = -1; i <= 1; i++) {
    path('#D7836DBB', () => {
      X.moveTo(0, 0)

      X.quadraticCurveTo(
        -r * 0.4,
        i * r * 0.5,
        -r * 0.7,
        i * r * 0.45
      )

      X.lineTo(
        -r * 0.5,
        i * r * 0.2 + r * 0.12
      )
    })
  }

  X.restore()

  // Shrimp head

  ellipse(
    r * 0.55,
    -r * 0.08,
    r * 0.42,
    r * 0.32,
    gradient(0, -r, 0, r, [
      '#FFE0C5',
      '#ECA58A',
      '#B65E51'
    ])
  )

  // Pointed rostrum

  path('#D98E77', () => {
    X.moveTo(
      r * 0.7,
      -r * 0.3
    )

    X.lineTo(
      r * 1.3,
      -r * 0.4
    )

    X.lineTo(
      r * 0.85,
      -r * 0.12
    )
  })

  // Small black eye

  circle(
    r * 0.82,
    -r * 0.2,
    r * 0.09,
    '#202020'
  )

  circle(
    r * 0.8,
    -r * 0.23,
    r * 0.025,
    '#FFFFFF'
  )

  X.restore()
}


// ==========================================
// FOOD RENDERER
// ==========================================

function drawFood(o, t) {
  if (o.foodType === 2) {
    drawShrimp(o, t)
  } else {
    drawSmallFish(
      o,
      t,
      o.foodType || 0
    )
  }
}

// ==========================================
// GOLDEN TREASURE PEARLS
// ==========================================

function drawGoldenPearl(o, t) {
  glow(
    o.x, o.y,
    o.r * 2.2,
    '255,220,90',
    0.7
  )

  const g = X.createRadialGradient(
    o.x - 6,
    o.y - 6,
    2,
    o.x, o.y,
    o.r
  )

  g.addColorStop(0, '#FFFFFF')
  g.addColorStop(0.35, '#FFF3B0')
  g.addColorStop(0.7, '#FFD86B')
  g.addColorStop(1, '#DFA43C')

  circle(
    o.x, o.y,
    o.r * 0.8,
    g
  )

  X.fillStyle = '#FFFFFF66'

  star(
    o.x,
    o.y,
    o.r * 1.1,
    t * 2
  )

  X.fill()

  ellipse(
    o.x - 6,
    o.y - 8,
    7, 3,
    '#FFFFFFBB'
  )
}

// ==========================================
// MAIN GAME
// ORIGINAL GAMEPLAY PRESERVED
// ==========================================

// ==========================================
// JELLYFISH COLLISION DETECTION
// ==========================================

function jellyCollision(o, player, playerRadius, t) {
  const r = o.r + 6

  const pulse =
    1 + Math.sin(t * 3) * 0.07

  // Jellyfish bell collision

  const bellX = o.x

  const bellY =
    o.y - r * 0.38 / pulse

  const dx = player.x - bellX
  const dy = player.y - bellY

  const rx =
    r * pulse + playerRadius * 0.75

  const ry =
    r * 0.65 / pulse +
    playerRadius * 0.75

  if (
    (dx * dx) / (rx * rx) +
    (dy * dy) / (ry * ry) <= 1
  ) {
    return true
  }

  // Check the moving venomous tentacles

  for (let i = 0; i < 11; i++) {
    const offset =
      (i - 5) * r * 0.16

    const length =
      r * (2.1 + Math.sin(i * 2.3) * 0.4)

    for (let j = 0; j <= 32; j++) {
      const p = j / 32

      const sway =
        Math.sin(
          t * 3.2 +
          p * 8 +
          i * 0.7
        ) *
        r * 0.22 * p

      const tx =
        o.x + (offset + sway) * pulse

      const ty =
        o.y + length * p / pulse

      const distance = Math.hypot(
        player.x - tx,
        player.y - ty
      )

      if (
        distance <
        playerRadius * 0.72 + 2
      ) {
        return true
      }
    }
  }

  return false
}


// ==========================================
// HUNGRY FISH - MAIN GAME
// ==========================================

export default {
  goal: 150,

  trail: '#E3D0FF',

  pname: 'MAGNET',

  hint:
    'Eat small fish and shrimp. Avoid jellyfish! Click to attract food and collect pearls.',

  // ========================================
  // BACKGROUND
  // ========================================

  bg(t) {
    drawKingdom(t)
  },

  // ========================================
  // INITIALIZATION
  // ========================================

  init() {
    this.o = []

    this.cd = 0
    this.eaten = 0

    this.face = 1
    this.px = M.sx

    this.fr = 28
    this.t = 0

    this.hurtTimer = 0

    this.warning = ''
    this.warningTimer = 0
  },

  // ========================================
  // UPDATE GAME
  // ========================================

  update(dt) {
    const hard = G.diff === 'fast'

    const sp =
      S[G.diff].sp *
      (hard ? 1.3 : 1)

    this.t += dt
    this.cd -= dt

    this.hurtTimer = Math.max(
      0,
      this.hurtTimer - dt
    )

    this.warningTimer = Math.max(
      0,
      this.warningTimer - dt
    )

    // ======================================
    // SPAWN SEA CREATURES
    // ======================================

    if (this.cd <= 0) {
      this.cd =
        (hard ? 0.48 : 0.75) / sp

      const k = Math.random()

      let type

      if (hard) {
        type =
          k < 0.40
            ? 'food'
            : k < 0.78
              ? 'jelly'
              : k < 0.94
                ? 'pearl'
                : 'pw'
      } else {
        type =
          k < 0.55
            ? 'food'
            : k < 0.8
              ? 'jelly'
              : k < 0.95
                ? 'pearl'
                : 'pw'
      }

      // Random edible species

      const f = Math.random()

      const foodType =
        f < 0.45
          ? 0
          : f < 0.80
            ? 1
            : 2

      // Fish can swim from both directions

      const fromLeft =
        type === 'food' &&
        Math.random() < 0.35

      const speed =
        (60 + Math.random() * 60) * sp

      const radius =
        type === 'jelly'
          ? 27
          : type === 'food'
            ? 23
            : 26

      this.o.push({
        type,

        foodType,

        points:
          FOOD_POINTS[foodType],

        x: fromLeft
          ? -70
          : W + 70,

        y: type === 'jelly'
          ? 100 +
            Math.random() *
            Math.max(1, H - 240)
          : 70 +
            Math.random() *
            Math.max(1, H - 150),

        vx: fromLeft
          ? speed
          : -speed,

        dir: fromLeft ? 1 : -1,

        ph: Math.random() * 6,

        r: radius,

        c: FOOD[foodType],

        pull: false,

        dead: false
      })
    }

    // ======================================
    // PLAYER FISH MOVEMENT
    // ======================================

    if (
      Math.abs(M.sx - this.px) > 0.6
    ) {
      this.face =
        M.sx > this.px ? 1 : -1
    }

    this.px = M.sx

    // Preserve gradual fish growth

    this.fr =
      28 + Math.min(
        26,
        this.eaten * 0.8
      )

    const A = {
      x: M.sx,
      y: M.sy
    }

    // ======================================
    // OBJECT MOVEMENT
    // ======================================

    for (const o of this.o) {
      if (o.dead) continue

      o.ph += dt * 2

      if (o.type === 'food') {
        o.y +=
          Math.sin(o.ph) *
          22 * dt
      } else if (o.type === 'jelly') {
        o.y +=
          Math.sin(o.ph * 0.6) *
          16 * dt
      } else {
        o.y +=
          Math.sin(o.ph) *
          20 * dt
      }

      // Keep creatures inside playable area

      const topLimit =
        o.type === 'jelly'
          ? 95
          : 55

      const bottomLimit =
        o.type === 'jelly'
          ? H - 125
          : H - 65

      o.y = Math.max(
        topLimit,
        Math.min(bottomLimit, o.y)
      )

      // Magnet and bubble blast attraction

      if (
        o.type === 'food' &&
        (
          o.pull ||
          (
            G.power > 0 &&
            near(o, A, 320)
          )
        )
      ) {
        const dx = M.sx - o.x
        const dy = M.sy - o.y

        const d =
          Math.hypot(dx, dy) || 1

        o.x +=
          dx / d * 560 * dt

        o.y +=
          dy / d * 560 * dt

        if (Math.abs(dx) > 1) {
          o.dir = dx > 0 ? 1 : -1
        }
      } else {
        o.x += o.vx * dt
      }

      // ====================================
      // DANGEROUS JELLYFISH COLLISION
      // ====================================

      if (o.type === 'jelly') {
        if (
          this.hurtTimer <= 0 &&
          jellyCollision(
            o,
            A,
            this.fr,
            this.t
          )
        ) {
          add(
            -JELLY_PENALTY,
            o.x,
            o.y
          )

          // Temporary recovery period

          this.hurtTimer = 1.5

          this.warning =
            'JELLYFISH STING! -5 POINTS'

          this.warningTimer = 1.5

          G.shake = 0.3

          ring(
            M.sx,
            M.sy,
            this.fr + 18,
            '#F05D76'
          )

          burst(
            M.sx,
            M.sy,
            '#D94769',
            14
          )

          sfx(
            120,
            0.25,
            'sawtooth'
          )
        }

        // Jellyfish remains dangerous.
        // It does not disappear when touched.

        continue
      }

      // ====================================
      // FOOD AND POWER-UP COLLISION
      // ====================================

      if (
        o.type !== 'pearl' &&
        near(
          o,
          A,
          this.fr + o.r * 0.7
        )
      ) {
        o.dead = true

        // Eat fish or shrimp

        if (o.type === 'food') {
          this.eaten++

          add(
            o.points,
            o.x,
            o.y
          )

          burst(
            o.x,
            o.y,
            'rgb(' + o.c + ')',
            8
          )

          sfx(
            520 +
            Math.min(G.combo, 15) * 35,
            0.1
          )
        }

        // Magnet power-up

        else if (o.type === 'pw') {
          givePower(8)

          burst(
            o.x,
            o.y,
            '#7df9ff',
            24
          )

          this.warning =
            'MAGNET ACTIVATED!'

          this.warningTimer = 1.2
        }
      }
    }

    // Remove collected or off-screen objects

    this.o = this.o.filter(
      o =>
        !o.dead &&
        o.x > -100 &&
        o.x < W + 100
    )
  },

  // ========================================
  // BUBBLE BLAST
  // ========================================

  click(x, y) {
    ring(
      x,
      y,
      170,
      '#FFFFFF'
    )

    let h = 0

    for (const o of this.o) {
      if (
        o.dead ||
        !near(o, { x, y }, 170)
      ) {
        continue
      }

      // Jellyfish cannot be destroyed.
      // Player must avoid the hazard.

      if (o.type === 'jelly') {
        continue
      }

      // Collect golden pearls

      if (o.type === 'pearl') {
        o.dead = true

        add(
          PEARL_POINTS,
          o.x,
          o.y
        )

        confetti(
          o.x,
          o.y,
          30
        )

        h = 1

        sfx(
          1100,
          0.3,
          'triangle'
        )
      }

      // Attract edible fish and shrimp

      else if (o.type === 'food') {
        o.pull = true
        h = 1
      }
    }

    if (h) G.hits++
  },

  // ========================================
  // GAME OBJECT RENDERING
  // ========================================

  draw() {
    for (const o of this.o) {
      if (o.dead) continue

      // Realistic edible sea creatures

      if (o.type === 'food') {
        drawFood(o, this.t)
      }

      // Dangerous jellyfish

      else if (o.type === 'jelly') {
        jelly(
          o.x,
          o.y,
          o.r + 6,
          this.t
        )
      }

      // Golden pearl

      else if (o.type === 'pearl') {
        drawGoldenPearl(
          o,
          this.t
        )
      }

      // Magnet power-up

      else {
        glow(
          o.x,
          o.y,
          o.r * 2,
          '90,200,255',
          0.7
        )

        txt(
          '🧲',
          o.x,
          o.y,
          40
        )
      }
    }

    // ======================================
    // ACTIVE MAGNET EFFECT
    // ======================================

    if (G.power > 0) {
      X.save()

      X.strokeStyle =
        'rgba(125,249,255,.45)'

      X.lineWidth = 3

      X.setLineDash([10, 8])

      X.beginPath()

      X.arc(
        M.sx,
        M.sy,
        320,
        0,
        Math.PI * 2
      )

      X.stroke()

      X.setLineDash([])

      X.restore()
    }

    // ======================================
    // PLAYER FISH
    // ======================================

    X.save()

    // Flash briefly after being stung

    if (this.hurtTimer > 0) {
      X.globalAlpha =
        Math.sin(this.t * 18) > 0
          ? 1
          : 0.4
    }

    drawFish(
      M.sx,
      M.sy,
      this.fr,
      this.face,
      this.t
    )

    X.restore()

    // Red outline after jellyfish sting

    if (this.hurtTimer > 0) {
      X.save()

      X.strokeStyle = '#F45B76AA'
      X.lineWidth = 2.5

      X.beginPath()

      X.arc(
        M.sx,
        M.sy,
        this.fr + 10,
        0,
        Math.PI * 2
      )

      X.stroke()

      X.restore()
    }

// ======================================
// WARNING MESSAGE - BOTTOM CENTRE
// ======================================

if (this.warningTimer > 0) {
  const danger =
    this.warning.includes('STING')

  const warningWidth = 310
  const warningHeight = 34

  const warningX = (W - warningWidth) / 2
  const warningY = H - 65

  X.save()

  X.globalAlpha = Math.min(
    1,
    this.warningTimer * 2
  )

  rounded(
    warningX,
    warningY,
    warningWidth,
    warningHeight,
    10,
    danger
      ? '#852D49EE'
      : '#287F83EE'
  )

  X.font = 'bold 14px Arial'
  X.textAlign = 'center'
  X.textBaseline = 'middle'
  X.fillStyle = '#FFFFFF'

  X.fillText(
    this.warning,
    W / 2,
    warningY + warningHeight / 2
  )

  X.restore()
}
  }
}