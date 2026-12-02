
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
  '120,255,180',
  '255,226,110',
  '255,150,200'
]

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

function drawFish(x, y, r, face, t) {
  X.save()

  X.translate(x, y)
  X.scale(face, 1)

  glow(
    0, 0,
    r * 2,
    '255,210,140',
    0.16
  )

  // Animated golden tail

  X.save()

  X.translate(-r * 1.05, 0)
  X.rotate(Math.sin(t * 12) * 0.35)

  path(
    gradient(-r, -r, 0, r, [
      '#F28C75',
      '#FFC16F',
      '#FFE0A1'
    ]),
    () => {
      X.moveTo(0, 0)

      X.bezierCurveTo(
        -r * 0.4, -r * 0.4,
        -r, -r,
        -r, -r * 0.8
      )

      X.quadraticCurveTo(
        -r * 0.6, 0,
        -r, r * 0.8
      )

      X.quadraticCurveTo(
        -r * 0.5, r * 0.45,
        0, 0
      )
    }
  )

  X.restore()

  // Upper fin

  path('#FFD48B', () => {
    X.moveTo(-r * 0.6, -r * 0.6)

    X.quadraticCurveTo(
      -r * 0.1,
      -r * 1.65,
      r * 0.45,
      -r * 0.75
    )
  })

  // Lower fin

  path('#F4A567', () => {
    X.moveTo(-r * 0.5, r * 0.6)

    X.quadraticCurveTo(
      -r * 0.1,
      r * 1.35,
      r * 0.4,
      r * 0.65
    )
  })

  // Glossy golden body

  const body = X.createRadialGradient(
    -r * 0.3,
    -r * 0.5,
    r * 0.1,
    0, 0,
    r * 1.4
  )

  body.addColorStop(0, '#FFF2C2')
  body.addColorStop(0.35, '#FFDA85')
  body.addColorStop(0.7, '#FFB367')
  body.addColorStop(1, '#E97849')

  ellipse(
    0, 0,
    r * 1.3,
    r,
    body
  )

  // Soft belly highlight

  ellipse(
    r * 0.05,
    r * 0.4,
    r * 0.95,
    r * 0.35,
    '#FFF2D055'
  )

  // Fish scales

  X.save()

  X.beginPath()

  X.ellipse(
    0, 0,
    r * 1.27,
    r * 0.97,
    0, 0, Math.PI * 2
  )

  X.clip()

  X.strokeStyle = '#C57A4533'
  X.lineWidth = 1

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      const sx =
        -r +
        col * r * 0.27 +
        row % 2 * r * 0.13

      const sy =
        -r * 0.55 +
        row * r * 0.3

      X.beginPath()

      X.arc(
        sx, sy,
        r * 0.17,
        -Math.PI / 2,
        Math.PI / 2
      )

      X.stroke()
    }
  }

  X.restore()

  // Glossy upper highlight

  ellipse(
    -r * 0.25,
    -r * 0.6,
    r * 0.5,
    r * 0.12,
    '#FFFFFF66'
  )

  // Animated side fin

  X.save()

  X.translate(-r * 0.1, r * 0.12)
  X.rotate(Math.sin(t * 9) * 0.18)

  path(
    gradient(0, 0, 0, r * 0.65, [
      '#FFE0A0',
      '#E99455'
    ]),
    () => {
      X.moveTo(0, 0)

      X.quadraticCurveTo(
        -r * 0.8,
        -r * 0.1,
        -r * 0.5,
        r * 0.6
      )

      X.quadraticCurveTo(
        -r * 0.05,
        r * 0.4,
        0, 0
      )
    }
  )

  X.restore()

  // Cute expressive eye

  circle(
    r * 0.62,
    -r * 0.27,
    r * 0.36,
    '#FFFFFF'
  )

  circle(
    r * 0.72,
    -r * 0.27,
    r * 0.23,
    '#80513B'
  )

  circle(
    r * 0.76,
    -r * 0.27,
    r * 0.16,
    '#293347'
  )

  circle(
    r * 0.7,
    -r * 0.37,
    r * 0.08,
    '#FFFFFF'
  )

  circle(
    r * 0.82,
    -r * 0.19,
    r * 0.035,
    '#FFFFFFAA'
  )

  // Blush

  ellipse(
    r * 0.48,
    r * 0.18,
    r * 0.2,
    r * 0.12,
    '#F47F8A66'
  )

  // Happy smile

  X.strokeStyle = '#A85C39'
  X.lineWidth = Math.max(2, r * 0.075)
  X.lineCap = 'round'

  X.beginPath()

  X.arc(
    r * 0.83,
    r * 0.12,
    r * 0.22,
    0.2, 1.8
  )

  X.stroke()

  X.restore()
}

// ==========================================
// MAGICAL JELLYFISH
// ==========================================

function jelly(x, y, r, t) {
  X.save()

  X.translate(x, y)

  glow(
    0, 0,
    r * 2,
    '210,110,255',
    0.45
  )

  // Animated tentacles

  for (let i = -2; i <= 2; i++) {
    X.strokeStyle =
      i % 2
        ? '#D8B6F6'
        : '#F0B7E5'

    X.lineWidth = 3.5
    X.lineCap = 'round'

    X.beginPath()

    X.moveTo(
      i * r * 0.34,
      r * 0.05
    )

    for (let j = 1; j <= 10; j++) {
      X.lineTo(
        i * r * 0.34 +
        Math.sin(t * 4 + j * 0.55 + i) *
        r * 0.17,

        j * r * 0.14
      )
    }

    X.stroke()
  }

  // Jellyfish body

  path(
    gradient(0, -r, 0, r * 0.25, [
      '#FAD9FF',
      '#D9A1EE',
      '#A166D2'
    ]),
    () => {
      X.moveTo(-r, 0)

      X.bezierCurveTo(
        -r, -r * 1.25,
        r, -r * 1.25,
        r, 0
      )

      for (let i = 0; i <= 12; i++) {
        X.lineTo(
          r - i / 12 * r * 2,
          Math.sin(i * Math.PI / 2) *
          r * 0.07
        )
      }
    }
  )

  // Highlight

  ellipse(
    -r * 0.25,
    -r * 0.55,
    r * 0.42,
    r * 0.14,
    '#FFFFFF88'
  )

  ellipse(
    0,
    -r * 0.05,
    r * 0.72,
    r * 0.12,
    '#F5D8FF55'
  )

  // Eyes

  circle(
    -r * 0.3,
    -r * 0.35,
    r * 0.105,
    '#4A356B'
  )

  circle(
    r * 0.3,
    -r * 0.35,
    r * 0.105,
    '#4A356B'
  )

  circle(
    -r * 0.33,
    -r * 0.39,
    r * 0.035,
    '#FFFFFF'
  )

  circle(
    r * 0.27,
    -r * 0.39,
    r * 0.035,
    '#FFFFFF'
  )

  X.restore()
}

// ==========================================
// GLOWING FOOD COLLECTIBLES
// ==========================================

function drawFood(o) {
  glow(
    o.x, o.y,
    o.r * 2,
    o.c,
    0.6
  )

  const r = o.r * 0.6

  const orb = X.createRadialGradient(
    o.x - r * 0.3,
    o.y - r * 0.4,
    1,
    o.x, o.y, r
  )

  orb.addColorStop(0, '#FFFFFF')

  orb.addColorStop(
    0.35,
    'rgb(' + o.c + ')'
  )

  orb.addColorStop(
    1,
    'rgba(' + o.c + ',0.85)'
  )

  circle(o.x, o.y, r, orb)

  X.save()

  X.strokeStyle = '#FFFFFFAA'
  X.lineWidth = 1.5

  X.beginPath()
  X.arc(o.x, o.y, r, 0, Math.PI * 2)
  X.stroke()

  X.restore()

  ellipse(
    o.x - r * 0.3,
    o.y - r * 0.4,
    r * 0.3,
    r * 0.16,
    '#FFFFFFDD'
  )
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

export default {
  goal: 45,

  trail: '#E3D0FF',

  pname: '🧲 MAGNET',

  hint: 'Eat the glowing food! Click = bubble blast 💥',

  // ========================================
  // NEW ENCHANTED KINGDOM BACKGROUND
  // ========================================

  bg(t) {
    drawKingdom(t)
  },

  // ========================================
  // ORIGINAL INITIALIZATION
  // ========================================

  init() {
    this.o = []
    this.cd = 0
    this.eaten = 0
    this.face = 1
    this.px = M.sx
    this.fr = 28
    this.t = 0
  },

  // ========================================
  // ORIGINAL GAME MECHANICS
  // ========================================

  update(dt) {
    const hard = G.diff === 'fast'

    const sp =
      S[G.diff].sp * (hard ? 1.3 : 1)

    this.t += dt
    this.cd -= dt

    if (this.cd <= 0) {
      this.cd =
        (hard ? 0.48 : 0.75) / sp

      const k = Math.random()

      this.o.push({
        type: hard
          ? k < 0.40
            ? 'food'
            : k < 0.78
              ? 'jelly'
              : k < 0.94
                ? 'pearl'
                : 'pw'
          : k < 0.55
            ? 'food'
            : k < 0.8
              ? 'jelly'
              : k < 0.95
                ? 'pearl'
                : 'pw',

        x: W + 40,

        y:
          70 + Math.random() * (H - 150),

        vx:
          -(60 + Math.random() * 60) * sp,

        ph:
          Math.random() * 6,

        r: 26,

        c:
          FOOD[Math.floor(Math.random() * 3)]
      })
    }

    // Fish movement direction

    if (Math.abs(M.sx - this.px) > 0.6) {
      this.face =
        M.sx > this.px ? 1 : -1
    }

    this.px = M.sx

    // Original fish growth

    this.fr =
      28 + Math.min(26, this.eaten * 0.8)

    const A = {
      x: M.sx,
      y: M.sy
    }

    for (const o of this.o) {
      o.ph += dt * 2

      o.y +=
        Math.sin(o.ph) * 30 * dt

      // Magnet power or bubble blast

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
          (dx / d) * 560 * dt

        o.y +=
          (dy / d) * 560 * dt
      }

      else {
        o.x += o.vx * dt
      }

      // Original collision detection

      if (
        o.type !== 'pearl' &&
        near(o, A, this.fr + o.r * 0.7)
      ) {
        o.dead = 1

        if (o.type === 'food') {
          this.eaten++

          add(1, o.x, o.y)

          burst(
            o.x,
            o.y,
            'rgb(' + o.c + ')'
          )

          sfx(
            520 +
            Math.min(G.combo, 15) * 35,
            0.1
          )
        }

        else if (o.type === 'pw') {
          givePower(8)

          burst(
            o.x,
            o.y,
            '#7df9ff',
            24
          )
        }

        else {
          add(-2, o.x, o.y)

          G.shake = 0.3

          burst(
            o.x,
            o.y,
            '#d38bff',
            18
          )

          sfx(
            140,
            0.25,
            'sawtooth'
          )
        }
      }
    }

    this.o = this.o.filter(
      o => !o.dead && o.x > -60
    )
  },

  // ========================================
  // ORIGINAL BUBBLE BLAST
  // ========================================

  click(x, y) {
    ring(
      x, y,
      170,
      '#fff'
    )

    let h = 0

    for (const o of this.o) {
      if (
        o.dead ||
        !near(o, { x, y }, 170)
      ) {
        continue
      }

      if (o.type === 'jelly') {
        o.dead = 1

        add(1, o.x, o.y)

        burst(
          o.x,
          o.y,
          '#d38bff',
          22
        )

        h = 1

        sfx(
          500,
          0.12,
          'square'
        )
      }

      else if (o.type === 'pearl') {
        o.dead = 1

        add(5, o.x, o.y)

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

      else if (o.type === 'food') {
        o.pull = 1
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
      if (o.type === 'food') {
        drawFood(o)
      }

      else if (o.type === 'jelly') {
        jelly(
          o.x,
          o.y,
          o.r + 6,
          this.t
        )
      }

      else if (o.type === 'pearl') {
        drawGoldenPearl(
          o,
          this.t
        )
      }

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

    // Original magnet active effect

    if (G.power > 0) {
      X.save()

      X.strokeStyle =
        'rgba(125,249,255,.6)'

      X.lineWidth = 4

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

    // Player fish

    drawFish(
      M.sx,
      M.sy,
      this.fr,
      this.face,
      this.t
    )
  }
}
