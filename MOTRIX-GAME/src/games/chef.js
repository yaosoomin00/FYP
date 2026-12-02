
import {
  X, W, H, M, G,
  add, burst, confetti, ring, sfx, finishGame
} from '../engine/engine'

// ==========================================
// LITTLE CHEF ACADEMY
// Enhanced 2.5D Cooking Game
// ==========================================

const FOOD = {
  bread: { icon: '🍞', name: 'Bread', colour: '#D99C59' },
  lettuce: { icon: '🥬', name: 'Lettuce', colour: '#81B96B' },
  cheese: { icon: '🧀', name: 'Cheese', colour: '#F6D16D' },
  tomato: { icon: '🍅', name: 'Tomato', colour: '#E98075' },
  egg: { icon: '🥚', name: 'Egg', colour: '#F5E5BC' },
  meat: { icon: '🥩', name: 'Meat', colour: '#AD7259' },
  dough: { icon: '🫓', name: 'Dough', colour: '#EAC48C' },
  sauce: { icon: '🥫', name: 'Sauce', colour: '#D96C5C' },
  mushroom: { icon: '🍄', name: 'Mushroom', colour: '#D7B8A3' },
  chocolate: { icon: '🍫', name: 'Chocolate', colour: '#98664F' },
  strawberry: { icon: '🍓', name: 'Strawberry', colour: '#EC8BA0' },
  cream: { icon: '🥛', name: 'Cream', colour: '#FFF2DD' },
  blueberry: { icon: '🫐', name: 'Blueberry', colour: '#9C91D6' },
  pancake: { icon: '🥞', name: 'Pancake', colour: '#DBAA65' },
  honey: { icon: '🍯', name: 'Honey', colour: '#F3C269' },
  banana: { icon: '🍌', name: 'Banana', colour: '#F4D980' },
  cone: { icon: '🍦', name: 'Cone', colour: '#D9A26A' },
  vanilla: { icon: '🍨', name: 'Vanilla', colour: '#F5E6C8' },
  cake: { icon: '🧁', name: 'Cake', colour: '#D9A47D' }
}

const RECIPES = [
  {
    name: 'Classic Burger',
    type: 'burger',
    icon: '🍔',
    ingredients: ['bread', 'lettuce', 'meat', 'cheese', 'tomato']
  },
  {
    name: 'Italian Pizza',
    type: 'pizza',
    icon: '🍕',
    ingredients: ['dough', 'sauce', 'cheese', 'mushroom', 'tomato']
  },
  {
    name: 'Sweet Cupcake',
    type: 'cupcake',
    icon: '🧁',
    ingredients: ['cake', 'cream', 'strawberry', 'chocolate', 'blueberry']
  },
  {
    name: 'Fresh Sandwich',
    type: 'sandwich',
    icon: '🥪',
    ingredients: ['bread', 'lettuce', 'egg', 'cheese', 'tomato']
  },
  {
    name: 'Honey Pancakes',
    type: 'pancakes',
    icon: '🥞',
    ingredients: ['pancake', 'honey', 'banana', 'cream', 'blueberry']
  },
  {
    name: 'Ice Cream Delight',
    type: 'icecream',
    icon: '🍦',
    ingredients: ['cone', 'vanilla', 'chocolate', 'strawberry', 'cream']
  }
]

// ==========================================
// UTILITIES
// ==========================================

function shuffle(array) {
  const a = [...array]

  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }

  return a
}

function randomTexture(i) {
  const n = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return n - Math.floor(n)
}

function gradient(x, y, w, h, colours) {
  const g = X.createLinearGradient(
    x, y, x + w, y + h
  )

  colours.forEach((colour, i) => {
    g.addColorStop(
      i / Math.max(1, colours.length - 1),
      colour
    )
  })

  return g
}

function round(x, y, w, h, r, fill) {
  X.save()
  X.fillStyle = fill
  X.beginPath()
  X.roundRect(x, y, w, h, r)
  X.fill()
  X.restore()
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

function path(fill, draw) {
  X.save()
  X.fillStyle = fill
  X.beginPath()
  draw()
  X.closePath()
  X.fill()
  X.restore()
}

function text(value, x, y, size = 20, colour = '#654638') {
  X.save()

  X.font =
    `bold ${size}px "Trebuchet MS", "Segoe UI Emoji", sans-serif`

  X.textAlign = 'center'
  X.textBaseline = 'middle'
  X.fillStyle = colour

  X.fillText(String(value), x, y)

  X.restore()
}

function panel(x, y, w, h, r = 18, fill = '#FFFAF4') {
  X.save()

  X.shadowColor = '#80543C20'
  X.shadowBlur = 15
  X.shadowOffsetY = 5

  round(x, y, w, h, r, fill)

  X.shadowBlur = 0
  X.shadowOffsetY = 0

  X.strokeStyle = '#FFFFFF'
  X.lineWidth = 1.5

  X.beginPath()
  X.roundRect(x, y, w, h, r)
  X.stroke()

  X.restore()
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

function inside(x, y, box) {
  return (
    x >= box.x &&
    x <= box.x + box.w &&
    y >= box.y &&
    y <= box.y + box.h
  )
}

function button(box, title, colour = '#C78365') {
  const hover = inside(M.sx, M.sy, box)

  panel(
    box.x,
    box.y,
    box.w,
    box.h,
    15,
    hover ? '#FFF0D9' : colour
  )

  text(
    title,
    box.x + box.w / 2,
    box.y + box.h / 2,
    16,
    hover ? '#79523F' : '#FFFFFF'
  )
}

// ==========================================
// REALISTIC GOLDEN BURGER BUN
// ==========================================

function drawBun(top = false) {
  if (top) {
    path(
      gradient(0, -55, 0, 80, [
        '#FFE8A8',
        '#E9AB51',
        '#C77B30',
        '#A95F25'
      ]),
      () => {
        X.moveTo(-82, 5)
        X.bezierCurveTo(-83, -65, 83, -65, 82, 5)
        X.quadraticCurveTo(0, 23, -82, 5)
      }
    )

    ellipse(-20, -30, 38, 8, '#FFF5C633')

    // Sesame seeds
    for (let i = 0; i < 28; i++) {
      const x = -65 + randomTexture(i) * 130

      const curve = Math.sqrt(
        Math.max(0, 1 - (x / 80) ** 2)
      )

      const y =
        -5 - randomTexture(i + 50) * 32 * curve

      X.save()
      X.translate(x, y)
      X.rotate(randomTexture(i + 100) * Math.PI)

      ellipse(0, 1, 3.4, 1.5, '#A56D3655')
      ellipse(0, 0, 3.2, 1.3, '#FFF1C8')

      X.restore()
    }
  } else {
    path(
      gradient(0, -10, 0, 40, [
        '#F9CE85',
        '#D99742',
        '#B87530'
      ]),
      () => {
        X.moveTo(-82, -5)
        X.quadraticCurveTo(-80, 24, 0, 25)
        X.quadraticCurveTo(80, 24, 82, -5)
        X.quadraticCurveTo(0, -20, -82, -5)
      }
    )

    ellipse(0, -5, 81, 15, '#F1C27B')
    ellipse(0, -7, 70, 10, '#FFE1A4')

    for (let i = 0; i < 40; i++) {
      ellipse(
        -65 + randomTexture(i) * 130,
        -12 + randomTexture(i + 40) * 12,
        1.5, 0.8,
        '#BD8D4B55'
      )
    }
  }
}

// ==========================================
// GRILLED MEAT PATTY
// ==========================================

function drawPatty() {
  ellipse(0, 8, 81, 18, '#583321')

  path(
    gradient(0, -15, 0, 40, [
      '#B57A4E',
      '#89502F',
      '#60351F'
    ]),
    () => {
      X.moveTo(-81, -4)

      for (let i = 0; i <= 16; i++) {
        X.lineTo(
          -81 + i * 10,
          -7 + randomTexture(i) * 6
        )
      }

      X.quadraticCurveTo(84, 8, 77, 17)
      X.quadraticCurveTo(0, 34, -77, 17)
      X.quadraticCurveTo(-85, 8, -81, -4)
    }
  )

  for (let i = 0; i < 85; i++) {
    ellipse(
      -72 + randomTexture(i) * 144,
      -5 + randomTexture(i + 100) * 20,
      1 + randomTexture(i + 20) * 2,
      1.3,
      i % 3 === 0 ? '#D19A65' : '#4D2D20'
    )
  }

  X.save()
  X.strokeStyle = '#452A2266'
  X.lineWidth = 3

  for (let i = 0; i < 5; i++) {
    X.beginPath()
    X.moveTo(-55 + i * 25, -6)
    X.lineTo(-40 + i * 25, 13)
    X.stroke()
  }

  X.restore()
}

// ==========================================
// FRESH LETTUCE
// ==========================================

function drawLettuce() {
  path(
    gradient(0, -20, 0, 42, [
      '#C4E887',
      '#80BC49',
      '#3D8135'
    ]),
    () => {
      X.moveTo(-85, 0)

      for (let i = 0; i <= 20; i++) {
        X.lineTo(
          -85 + i * 8.5,
          -10 + Math.sin(i * 2.1) * 7
        )
      }

      for (let i = 20; i >= 0; i--) {
        X.lineTo(
          -85 + i * 8.5,
          12 + Math.sin(i * 2.4) * 8
        )
      }
    }
  )

  X.save()
  X.strokeStyle = '#DDF5AA99'
  X.lineWidth = 1.5

  for (let i = 0; i < 8; i++) {
    const x = -65 + i * 18

    X.beginPath()
    X.moveTo(x, 0)
    X.quadraticCurveTo(x + 5, -5, x + 10, -10)
    X.stroke()

    X.beginPath()
    X.moveTo(x, 0)
    X.quadraticCurveTo(x - 3, 5, x - 7, 12)
    X.stroke()
  }

  X.restore()
}

// ==========================================
// MELTED CHEESE
// ==========================================

function drawCheese() {
  path(
    gradient(0, -15, 0, 45, [
      '#FFF0A1',
      '#FFD05A',
      '#E9A72C'
    ]),
    () => {
      X.moveTo(-80, -9)
      X.lineTo(65, -12)
      X.lineTo(83, 4)
      X.quadraticCurveTo(60, 10, 42, 9)
      X.lineTo(15, 27)
      X.quadraticCurveTo(9, 31, 4, 24)
      X.lineTo(-20, 10)
      X.lineTo(-65, 16)
      X.quadraticCurveTo(-78, 15, -80, -9)
    }
  )

  ellipse(-40, -4, 17, 3, '#FFF6C288')
  ellipse(32, 0, 12, 2, '#FFF6C266')
}

// ==========================================
// TOMATO SLICES
// ==========================================

function drawTomato(x, y, scale = 1) {
  X.save()
  X.translate(x, y)
  X.scale(scale, scale)

  ellipse(0, 4, 32, 15, '#AD3C2E')
  ellipse(0, 0, 32, 15, '#ED6D55')
  ellipse(0, -1, 27, 11, '#F78E75')

  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5

    ellipse(
      Math.cos(a) * 15,
      Math.sin(a) * 6,
      7, 3,
      '#C94E3B'
    )
  }

  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5

    ellipse(
      Math.cos(a) * 18,
      Math.sin(a) * 7,
      1.8, 0.9,
      '#FFF0AE'
    )
  }

  ellipse(-9, -7, 12, 2, '#FFFFFF66')

  X.restore()
}

// ==========================================
// TOASTED BREAD
// ==========================================

function drawToast() {
  path(
    gradient(0, -35, 0, 65, [
      '#E6AC65',
      '#BA793C',
      '#925426'
    ]),
    () => {
      X.moveTo(-70, -7)
      X.quadraticCurveTo(-94, -29, -60, -34)
      X.quadraticCurveTo(0, -43, 60, -34)
      X.quadraticCurveTo(94, -29, 70, -7)
      X.lineTo(66, 18)
      X.quadraticCurveTo(0, 28, -66, 18)
    }
  )

  path('#F6D49A', () => {
    X.moveTo(-59, -9)
    X.quadraticCurveTo(-80, -24, -50, -27)
    X.quadraticCurveTo(0, -34, 50, -27)
    X.quadraticCurveTo(80, -24, 59, -9)
    X.lineTo(55, 12)
    X.quadraticCurveTo(0, 21, -55, 12)
  })

  for (let i = 0; i < 65; i++) {
    ellipse(
      -52 + randomTexture(i) * 104,
      -22 + randomTexture(i + 80) * 30,
      1.3, 1,
      '#B9833F44'
    )
  }
}

// ==========================================
// FRIED EGG
// ==========================================

function drawEgg() {
  path('#D8D0B8', () => {
    X.moveTo(-68, 0)
    X.bezierCurveTo(-85, -24, -25, -25, 0, -17)
    X.bezierCurveTo(60, -30, 86, 6, 54, 17)
    X.bezierCurveTo(0, 32, -60, 24, -68, 0)
  })

  path('#FFFDF2', () => {
    X.moveTo(-65, -3)
    X.bezierCurveTo(-80, -26, -25, -27, 0, -20)
    X.bezierCurveTo(60, -32, 82, 3, 50, 14)
    X.bezierCurveTo(0, 29, -55, 21, -65, -3)
  })

  const yolk = X.createRadialGradient(
    -7, -12, 2,
    0, 0, 28
  )

  yolk.addColorStop(0, '#FFF2A0')
  yolk.addColorStop(0.45, '#FFC94D')
  yolk.addColorStop(1, '#ECA326')

  ellipse(0, -2, 27, 17, yolk)
  ellipse(-8, -9, 8, 3, '#FFFFFF66')
}

// ==========================================
// PIZZA CRUST
// ==========================================

function drawPizzaDough() {
  ellipse(0, 8, 110, 47, '#AA6B32')

  ellipse(
    0, 0, 110, 47,
    gradient(0, -47, 0, 94, [
      '#FCE0A2',
      '#D99C50',
      '#BD7935'
    ])
  )

  ellipse(0, -3, 94, 37, '#F1C783')
  ellipse(0, -3, 85, 31, '#E5B36D')

  for (let i = 0; i < 50; i++) {
    const a = randomTexture(i) * Math.PI * 2

    ellipse(
      Math.cos(a) * 101,
      Math.sin(a) * 42,
      2.4, 1.2,
      '#9B622F66'
    )
  }
}

function drawPizzaSauce() {
  ellipse(0, -4, 88, 34, '#B63F2E')
  ellipse(0, -6, 84, 30, '#E46A47')

  for (let i = 0; i < 24; i++) {
    const x = -65 + randomTexture(i) * 130
    const y = -22 + randomTexture(i + 60) * 35

    if ((x / 84) ** 2 + ((y + 6) / 30) ** 2 < 1) {
      ellipse(x, y, 3, 1.5, '#B94B35')
    }
  }
}

function drawPizzaCheese() {
  ellipse(0, -6, 84, 31, '#F8D36C')
  ellipse(0, -8, 79, 27, '#FFE9A1')

  for (let i = 0; i < 32; i++) {
    const x = -70 + randomTexture(i) * 140
    const y = -28 + randomTexture(i + 40) * 45

    if ((x / 79) ** 2 + ((y + 8) / 27) ** 2 < 1) {
      ellipse(
        x, y,
        3 + randomTexture(i + 80) * 4,
        2,
        i % 3 === 0 ? '#C98A3F' : '#F1BC59'
      )
    }
  }
}

function drawMushroom(x, y, scale = 1) {
  X.save()
  X.translate(x, y)
  X.scale(scale, scale)

  round(-5, -1, 10, 17, 4, '#D3B79A')

  path(
    gradient(0, -20, 0, 30, [
      '#F5E4D1',
      '#C6A68C',
      '#94705A'
    ]),
    () => {
      X.moveTo(-18, 2)
      X.bezierCurveTo(-18, -24, 18, -24, 18, 2)
      X.quadraticCurveTo(0, 10, -18, 2)
    }
  )

  ellipse(-5, -9, 8, 3, '#FFFFFF66')

  X.restore()
}

// ==========================================
// FLUFFY PANCAKES
// ==========================================

function drawPancake() {
  ellipse(0, 9, 80, 19, '#AA682C')

  path(
    gradient(0, -10, 0, 40, [
      '#F4C97D',
      '#D69B4F',
      '#B47736'
    ]),
    () => {
      X.moveTo(-80, -3)
      X.lineTo(-80, 8)
      X.quadraticCurveTo(0, 45, 80, 8)
      X.lineTo(80, -3)
      X.quadraticCurveTo(0, -35, -80, -3)
    }
  )

  ellipse(0, -5, 80, 20, '#E9B66B')
  ellipse(0, -6, 69, 15, '#D99B4B')
  ellipse(-12, -10, 43, 8, '#F4CA82')

  for (let i = 0; i < 50; i++) {
    ellipse(
      -65 + randomTexture(i) * 130,
      -12 + randomTexture(i + 40) * 15,
      1.5, 0.8,
      '#A76A3333'
    )
  }
}

function drawPancakeStack() {
  X.save()

  X.translate(0, 12)
  drawPancake()

  X.translate(0, -15)
  drawPancake()

  X.translate(0, -15)
  drawPancake()

  X.restore()
}

// ==========================================
// GLOSSY HONEY
// ==========================================

function drawHoney() {
  ellipse(0, 0, 65, 17, '#C88618CC')
  ellipse(-8, -4, 53, 11, '#F4B832CC')

  path(
    gradient(0, 0, 0, 35, [
      '#F8C64D',
      '#D58D16'
    ]),
    () => {
      X.moveTo(-48, 3)
      X.quadraticCurveTo(-40, 9, -42, 24)
      X.quadraticCurveTo(-37, 35, -32, 23)
      X.lineTo(-28, 8)
      X.lineTo(22, 7)
      X.quadraticCurveTo(30, 16, 29, 28)
      X.quadraticCurveTo(35, 38, 39, 25)
      X.lineTo(46, 2)
    }
  )

  ellipse(-20, -6, 25, 3, '#FFF2A488')
}

// ==========================================
// CUPCAKE BASE
// ==========================================

function drawCake() {
  path(
    gradient(0, -12, 0, 75, [
      '#F3C4A8',
      '#D99B86',
      '#B77768'
    ]),
    () => {
      X.moveTo(-65, -8)
      X.lineTo(-46, 56)
      X.quadraticCurveTo(0, 69, 46, 56)
      X.lineTo(65, -8)
    }
  )

  X.save()
  X.strokeStyle = '#9C655C55'
  X.lineWidth = 2

  for (let i = 0; i < 11; i++) {
    const x = -55 + i * 11

    X.beginPath()
    X.moveTo(x, -3)
    X.lineTo(x * 0.73, 55)
    X.stroke()
  }

  X.restore()

  ellipse(0, -8, 65, 22, '#B97D47')
  ellipse(0, -12, 60, 20, '#DFA66C')
  ellipse(-12, -18, 34, 8, '#F0C58E')
}

// ==========================================
// SWIRLED FROSTING
// ==========================================

function drawCream() {
  const layers = [
    { y: 8, w: 61, h: 18 },
    { y: -10, w: 49, h: 17 },
    { y: -27, w: 36, h: 15 },
    { y: -41, w: 22, h: 12 }
  ]

  layers.forEach(layer => {
    ellipse(
      0, layer.y + 4,
      layer.w, layer.h,
      '#D9C7AD'
    )

    ellipse(
      0, layer.y,
      layer.w, layer.h,
      gradient(
        0,
        layer.y - layer.h,
        0,
        layer.h * 2,
        ['#FFFFFF', '#FFF5DF', '#E7D7BC']
      )
    )

    ellipse(
      -layer.w * 0.2,
      layer.y - 5,
      layer.w * 0.55,
      4,
      '#FFFFFFAA'
    )
  })

  path('#FFF9E8', () => {
    X.moveTo(-15, -42)
    X.quadraticCurveTo(-7, -57, 8, -64)
    X.quadraticCurveTo(3, -49, 18, -40)
  })
}

// ==========================================
// STRAWBERRIES
// ==========================================

function drawStrawberry(x = 0, y = 0, scale = 1) {
  X.save()
  X.translate(x, y)
  X.scale(scale, scale)

  path(
    gradient(0, -25, 0, 60, [
      '#FF9B91',
      '#E94D52',
      '#B82F40'
    ]),
    () => {
      X.moveTo(0, -19)
      X.bezierCurveTo(-38, -39, -36, 4, 0, 33)
      X.bezierCurveTo(36, 4, 38, -39, 0, -19)
    }
  )

  for (let i = 0; i < 18; i++) {
    const sy = -15 + randomTexture(i) * 38
    const width = 23 * (1 - Math.max(0, sy) / 40)

    const sx =
      -width + randomTexture(i + 30) * width * 2

    ellipse(sx, sy, 1.6, 2, '#FCE5A1')
  }

  path('#548F42', () => {
    X.moveTo(-23, -22)
    X.lineTo(-8, -25)
    X.lineTo(-3, -36)
    X.lineTo(4, -25)
    X.lineTo(22, -29)
    X.lineTo(12, -17)
    X.lineTo(0, -21)
    X.lineTo(-12, -15)
  })

  ellipse(-12, -7, 5, 12, '#FFFFFF22')

  X.restore()
}

// ==========================================
// BLUEBERRIES
// ==========================================

function drawBlueberry(x, y, size = 14) {
  const g = X.createRadialGradient(
    x - size * 0.3,
    y - size * 0.4,
    1,
    x, y, size
  )

  g.addColorStop(0, '#B9BDE9')
  g.addColorStop(0.4, '#7D86C4')
  g.addColorStop(1, '#404B87')

  circle(x, y, size, g)

  ellipse(
    x + 2,
    y - size * 0.4,
    size * 0.3,
    size * 0.2,
    '#343D70'
  )

  ellipse(
    x - size * 0.3,
    y - size * 0.3,
    size * 0.2,
    size * 0.15,
    '#FFFFFF66'
  )
}

// ==========================================
// BANANA SLICES
// ==========================================

function drawBanana() {
  for (let i = 0; i < 4; i++) {
    const x = -48 + i * 32
    const y = Math.sin(i) * 7

    ellipse(x, y + 3, 19, 13, '#D8B768')
    ellipse(x, y, 19, 13, '#FFF1B5')
    ellipse(x, y, 12, 8, '#F7D98B')

    for (let j = 0; j < 3; j++) {
      ellipse(
        x + Math.cos(j * 2.1) * 4,
        y + Math.sin(j * 2.1) * 3,
        1.3, 1,
        '#96723E'
      )
    }
  }
}

// ==========================================
// CHOCOLATE DRIZZLE
// ==========================================

function drawChocolate() {
  X.save()

  X.strokeStyle = '#653C29'
  X.lineWidth = 8
  X.lineCap = 'round'
  X.lineJoin = 'round'

  X.beginPath()

  for (let i = 0; i <= 30; i++) {
    const x = -48 + i * 3.2
    const y = Math.sin(i * 0.55) * 10

    if (i === 0) X.moveTo(x, y)
    else X.lineTo(x, y)
  }

  X.stroke()

  X.strokeStyle = '#A97650'
  X.lineWidth = 2

  X.beginPath()

  for (let i = 0; i <= 30; i++) {
    const x = -48 + i * 3.2
    const y = Math.sin(i * 0.55) * 10 - 2

    if (i === 0) X.moveTo(x, y)
    else X.lineTo(x, y)
  }

  X.stroke()
  X.restore()
}

// ==========================================
// WAFFLE CONE
// ==========================================

function drawCone() {
  const coneShape = () => {
    X.moveTo(-46, -25)
    X.lineTo(46, -25)
    X.quadraticCurveTo(18, 58, 0, 88)
    X.quadraticCurveTo(-18, 58, -46, -25)
  }

  path(
    gradient(0, -25, 0, 115, [
      '#F2C47E',
      '#D89B51',
      '#B87535'
    ]),
    coneShape
  )

  X.save()

  X.beginPath()
  coneShape()
  X.closePath()
  X.clip()

  X.strokeStyle = '#9F642E66'
  X.lineWidth = 2.5

  for (let i = -100; i < 100; i += 15) {
    X.beginPath()
    X.moveTo(i, -35)
    X.lineTo(i + 100, 100)
    X.stroke()

    X.beginPath()
    X.moveTo(i, -35)
    X.lineTo(i - 100, 100)
    X.stroke()
  }

  X.restore()

  ellipse(0, -25, 46, 11, '#C58B49')
  ellipse(0, -27, 37, 7, '#94602E')
}

// ==========================================
// ICE CREAM SCOOP
// ==========================================

function drawScoop(colour = '#FFF1D2') {
  const g = X.createRadialGradient(
    -18, -27, 4,
    0, 0, 57
  )

  g.addColorStop(0, '#FFFFFF')
  g.addColorStop(0.45, colour)
  g.addColorStop(1, '#D4B99D')

  circle(0, -6, 48, g)

  for (let i = 0; i < 7; i++) {
    circle(
      -36 + i * 12,
      25 + Math.sin(i) * 3,
      12,
      colour
    )
  }

  for (let i = 0; i < 45; i++) {
    const x = -30 + randomTexture(i) * 60
    const y = -36 + randomTexture(i + 60) * 55

    if (x * x + (y + 6) ** 2 < 35 ** 2) {
      ellipse(x, y, 1.8, 1, '#BDA88F33')
    }
  }

  ellipse(-15, -28, 18, 7, '#FFFFFF66')
}

// ==========================================
// GAME STATE
// ==========================================

let orders = []
let orderIndex = 0
let total = 6
let recipe = null
let required = []
let added = []
let cards = []
let animations = []

let phase = 'intro'
let message = ''
let messageColour = '#79523F'

let time = 0
let streak = 0
let memoryMode = false
let wrong = null
let wrongTimer = 0
let reviewCount = 0

const ACTION = {
  x: 330,
  y: 475,
  w: 300,
  h: 52
}

const SERVE = {
  x: 545,
  y: 342,
  w: 260,
  h: 46
}

const REVIEW = {
  x: 105,
  y: 354,
  w: 200,
  h: 34
}

// ==========================================
// MAIN INGREDIENT RENDERER
// ==========================================

function foodLayer(id, x, y, scale = 1) {
  X.save()
  X.translate(x, y)
  X.scale(scale, scale)

  const type = recipe?.type

  switch (id) {
    case 'bread':
      type === 'sandwich'
        ? drawToast()
        : drawBun()
      break

    case 'lettuce':
      drawLettuce()
      break

    case 'meat':
      drawPatty()
      break

    case 'cheese':
      type === 'pizza'
        ? drawPizzaCheese()
        : drawCheese()
      break

    case 'tomato':
      if (type === 'pizza') {
        drawTomato(-48, -12, 0.65)
        drawTomato(42, -12, 0.65)
        drawTomato(0, 13, 0.65)
      } else {
        drawTomato(-45, 0, 0.85)
        drawTomato(0, -3, 0.85)
        drawTomato(45, 0, 0.85)
      }
      break

    case 'egg':
      drawEgg()
      break

    case 'dough':
      drawPizzaDough()
      break

    case 'sauce':
      drawPizzaSauce()
      break

    case 'mushroom':
      drawMushroom(-42, -12, 0.85)
      drawMushroom(36, -16, 0.85)
      drawMushroom(5, 15, 0.85)
      break

    case 'pancake':
      drawPancakeStack()
      break

    case 'honey':
      drawHoney()
      break

    case 'cake':
      drawCake()
      break

    case 'cream':
      if (type === 'pancakes' || type === 'icecream') {
        X.scale(0.48, 0.48)
      }

      drawCream()
      break

    case 'strawberry':
      drawStrawberry(-25, 0, 0.65)
      drawStrawberry(25, -5, 0.65)
      break

    case 'blueberry':
      drawBlueberry(-35, 2, 13)
      drawBlueberry(0, -10, 14)
      drawBlueberry(33, 4, 13)
      break

    case 'banana':
      drawBanana()
      break

    case 'chocolate':
      drawChocolate()
      break

    case 'cone':
      drawCone()
      break

    case 'vanilla':
      drawScoop()
      break
  }

  X.restore()
}

// ==========================================
// RECIPE-SPECIFIC INGREDIENT POSITIONS
// ==========================================

function ingredientOffset(id, index) {
  const type = recipe?.type

  if (type === 'pizza') {
    return { x: 0, y: -index * 2 }
  }

  if (type === 'cupcake') {
    const positions = {
      cake: 0,
      cream: -22,
      strawberry: -77,
      chocolate: -39,
      blueberry: -56
    }

    return {
      x: 0,
      y: positions[id] ?? -index * 15
    }
  }

  if (type === 'icecream') {
    const positions = {
      cone: 0,
      vanilla: -57,
      chocolate: -62,
      strawberry: -105,
      cream: -117
    }

    return {
      x: 0,
      y: positions[id] ?? -index * 15
    }
  }

  if (type === 'pancakes') {
    const positions = {
      pancake: 0,
      honey: -22,
      banana: -31,
      cream: -39,
      blueberry: -48
    }

    return {
      x: 0,
      y: positions[id] ?? -index * 15
    }
  }

  return {
    x: 0,
    y: -index * 19
  }
}

// ==========================================
// MEAL DISPLAY
// ==========================================

function drawMeal(x, y, scale = 1, finished = false) {
  X.save()

  X.translate(x, y)
  X.scale(scale, scale)

  added.forEach((id, i) => {
    const flying = animations.some(
      item => item.index === i
    )

    if (flying && !finished) return

    const offset = ingredientOffset(id, i)

    foodLayer(
      id,
      offset.x,
      offset.y,
      1
    )
  })

  // Automatically close completed burgers
  // and sandwiches with a top bun or bread.

  if (finished && added.length > 0) {
    const topY = -added.length * 19

    if (recipe.type === 'burger') {
      X.save()
      X.translate(0, topY + 7)
      drawBun(true)
      X.restore()
    }

    if (recipe.type === 'sandwich') {
      X.save()
      X.translate(0, topY + 12)
      drawToast()
      X.restore()
    }
  }

  X.restore()
}

function mealLayout(served = false) {
  const type = recipe?.type

  if (served) {
    if (type === 'icecream') {
      return { x: 480, y: 280, scale: 0.8 }
    }

    if (type === 'cupcake') {
      return { x: 480, y: 290, scale: 0.85 }
    }

    if (type === 'pizza') {
      return { x: 480, y: 282, scale: 1.12 }
    }

    return { x: 480, y: 310, scale: 0.88 }
  }

  if (type === 'icecream') {
    return { x: 630, y: 270, scale: 0.62 }
  }

  if (type === 'cupcake') {
    return { x: 630, y: 276, scale: 0.68 }
  }

  if (type === 'pizza') {
    return { x: 630, y: 276, scale: 1.0 }
  }

  return { x: 630, y: 302, scale: 0.72 }
}

// ==========================================
// PREPARE CUSTOMER ORDER
// ==========================================

function prepareOrder() {
  recipe = orders[orderIndex]

  const count =
    G.diff === 'slow' ? 3 :
    G.diff === 'fast' ? 5 : 4

  required = recipe.ingredients.slice(0, count)

  added = []
  animations = []
  wrong = null
  wrongTimer = 0

  const distractors = shuffle(
    Object.keys(FOOD).filter(
      id => !required.includes(id)
    )
  )

  const optionCount =
    G.diff === 'slow' ? 5 :
    G.diff === 'fast' ? 7 : 6

  const ingredients = shuffle([
    ...required,
    ...distractors.slice(0, optionCount - count)
  ])

  const gap = 12

  const width = Math.min(
    132,
    (860 - gap * (ingredients.length - 1)) /
    ingredients.length
  )

  const start =
    (W - (
      width * ingredients.length +
      gap * (ingredients.length - 1)
    )) / 2

  cards = ingredients.map((id, i) => ({
    id,
    x: start + i * (width + gap),
    y: 438,
    w: width,
    h: 112
  }))

  memoryMode = G.diff === 'fast'

  phase = memoryMode ? 'study' : 'cook'

  message = memoryMode
    ? 'Memorise the recipe before cooking!'
    : 'Choose the first ingredient.'

  messageColour = '#79523F'
}

// ==========================================
// MODERN PASTEL KITCHEN BACKGROUND
// ==========================================

function background(t) {
  const bg = gradient(0, 0, W, H, [
    '#FDE4D0',
    '#F7D5D9',
    '#E4D9F2'
  ])

  X.fillStyle = bg
  X.fillRect(0, 0, W, H)

  // Soft decorative light

  circle(70, 80, 170, '#FFFFFF22')
  circle(880, 180, 200, '#FFFFFF25')

  // Kitchen tiles

  X.save()

  X.strokeStyle = '#FFFFFF55'
  X.lineWidth = 1.5

  for (let x = 0; x < W; x += 80) {
    X.beginPath()
    X.moveTo(x, 0)
    X.lineTo(x, 410)
    X.stroke()
  }

  for (let y = 0; y < 410; y += 80) {
    X.beginPath()
    X.moveTo(0, y)
    X.lineTo(W, y)
    X.stroke()
  }

  X.restore()

  // Wooden countertop

  round(
    0, 410, W, 190, 0,
    gradient(0, 410, 0, 190, [
      '#E9C5A6',
      '#D5A582',
      '#C89877'
    ])
  )

  round(0, 410, W, 9, 0, '#F6DBC0')

  for (let i = 0; i < 18; i++) {
    const y = 430 + i * 10

    X.save()
    X.strokeStyle = '#B98A6B22'
    X.lineWidth = 1

    X.beginPath()
    X.moveTo(0, y)

    X.bezierCurveTo(
      250, y + Math.sin(i) * 6,
      650, y - Math.sin(i) * 5,
      W, y
    )

    X.stroke()
    X.restore()
  }
}

// ==========================================
// CERAMIC PLATE
// ==========================================

function drawPlate(x, y, scale = 1) {
  X.save()

  X.translate(x, y)
  X.scale(scale, scale)

  ellipse(0, 11, 151, 31, '#79523F22')
  ellipse(0, 4, 150, 33, '#D9CEC6')

  ellipse(
    0, 0, 150, 33,
    gradient(0, -33, 0, 66, [
      '#FFFFFF',
      '#FDFBF7',
      '#E2DAD2'
    ])
  )

  ellipse(0, -3, 130, 26, '#FFFFFF')
  ellipse(0, -3, 114, 21, '#EDE5DE')
  ellipse(0, -5, 108, 18, '#FAF7F2')

  X.strokeStyle = '#D9C9BB'
  X.lineWidth = 1.3

  X.beginPath()
  X.ellipse(0, 0, 139, 28, 0, 0, Math.PI * 2)
  X.stroke()

  X.restore()
}

// ==========================================
// GAME HEADER
// ==========================================

function drawHeader() {
  panel(65, 80, 830, 55, 16)

  text(
    'LITTLE CHEF ACADEMY',
    240, 100, 17
  )

  text(
    `ORDER ${Math.min(orderIndex + 1, total)} / ${total}`,
    760, 100, 14
  )

  round(90, 119, 780, 6, 3, '#EBDACB')

  if (orderIndex > 0) {
    round(
      90, 119,
      780 * orderIndex / total,
      6, 3,
      '#8CB78A'
    )
  }
}

// ==========================================
// CUSTOMER RECIPE CARD
// ==========================================

function drawRecipe() {
  panel(65, 151, 280, 250, 20)

  text(
    'CUSTOMER ORDER',
    205, 171, 12,
    '#B28A71'
  )

  text(recipe.icon, 205, 215, 48)
  text(recipe.name, 205, 255, 19)

  const hide =
    memoryMode &&
    phase === 'cook'

  const gap = 42

  const start =
    205 - (required.length - 1) * gap / 2

  required.forEach((id, i) => {
    const x = start + i * gap
    const done = i < added.length

    round(
      x - 19, 280,
      38, 44,
      8,
      done ? '#D9EBD3' : '#F4E6D8'
    )

    text(
      done
        ? FOOD[id].icon
        : hide ? '?' : FOOD[id].icon,
      x, 300, 23
    )

    text(
      done ? '✓' : i + 1,
      x, 339, 13,
      done ? '#60965E' : '#A7846B'
    )
  })

  if (hide) {
    button(
      REVIEW,
      'REVIEW RECIPE',
      '#C6A18B'
    )
  } else {
    text(
      'Follow the recipe from left to right.',
      205, 370, 12,
      '#987963'
    )
  }
}

// ==========================================
// COOKING STATION
// ==========================================

function drawStation() {
  panel(
    365, 151,
    530, 250,
    20, '#FFF5E8'
  )

  text(
    'YOUR COOKING STATION',
    630, 173, 14,
    '#A98469'
  )

  drawPlate(630, 314, 0.95)

  if (added.length === 0) {
    text(
      'Add ingredients here',
      630, 310, 15,
      '#BBA696'
    )
  } else {
    const layout = mealLayout()

    drawMeal(
      layout.x,
      layout.y,
      layout.scale,
      phase === 'ready' &&
      animations.length === 0
    )
  }

  if (phase === 'ready') {
    button(
      SERVE,
      'SERVE CUSTOMER  →',
      '#80AE7B'
    )
  } else {
    text(
      `${added.length} / ${required.length} ingredients`,
      630, 370, 14,
      '#987963'
    )
  }
}

// ==========================================
// STATIONARY INGREDIENT BUTTONS
// ==========================================

function drawIngredients() {
  cards.forEach(card => {
    const food = FOOD[card.id]

    const hover = inside(M.sx, M.sy, card)
    const used = added.includes(card.id)

    const incorrect =
      wrong === card.id &&
      wrongTimer > 0

    let fill = '#FFF9EF'

    if (hover && !used && phase === 'cook') {
      fill = '#FFF0CF'
    }

    if (used) fill = '#DDEBD6'
    if (incorrect) fill = '#F7D3CA'

    panel(
      card.x, card.y,
      card.w, card.h,
      15, fill
    )

    if (hover && !used && phase === 'cook') {
      X.save()

      X.strokeStyle = '#D8A56A'
      X.lineWidth = 3

      X.beginPath()

      X.roundRect(
        card.x,
        card.y,
        card.w,
        card.h,
        15
      )

      X.stroke()
      X.restore()
    }

    const cx = card.x + card.w / 2

    text(
      food.icon,
      cx,
      card.y + 36,
      35
    )

    text(
      food.name.toUpperCase(),
      cx,
      card.y + 76,
      12
    )

    text(
      used ? 'ADDED ✓' : 'SELECT',
      cx,
      card.y + 96,
      10,
      used ? '#65955D' : '#B28A71'
    )
  })
}

// ==========================================
// INGREDIENT FLYING ANIMATION
// ==========================================

function drawAnimations() {
  const layout = mealLayout()

  animations.forEach(item => {
    const p = Math.min(item.progress, 1)

    const eased =
      1 - Math.pow(1 - p, 3)

    const offset = ingredientOffset(
      item.id,
      item.index
    )

    const targetX =
      layout.x + offset.x * layout.scale

    const targetY =
      layout.y + offset.y * layout.scale

    const x =
      item.x +
      (targetX - item.x) * eased

    const y =
      item.y +
      (targetY - item.y) * eased -
      Math.sin(p * Math.PI) * 65

    const scale =
      0.25 + eased * (layout.scale - 0.25)

    X.save()

    X.shadowColor = '#79523F33'
    X.shadowBlur = 8

    foodLayer(
      item.id,
      x,
      y,
      scale
    )

    X.restore()

    if (p < 0.85) {
      sparkle(
        x - 15,
        y + 15,
        5 * (1 - p),
        '#FFFFFF'
      )

      sparkle(
        x + 18,
        y + 20,
        4 * (1 - p),
        '#FFE4A8'
      )
    }
  })
}

// ==========================================
// WELCOME SCREEN
// ==========================================

function drawIntro() {
  panel(175, 95, 610, 445, 28)

  text(
    'WELCOME TO YOUR KITCHEN',
    480, 128, 14,
    '#B48C72'
  )

  text(
    'Little Chef Academy',
    480, 166, 33
  )

  // Decorative food illustrations

  X.save()
  X.translate(370, 270)
  X.scale(0.65, 0.65)

  drawBun()
  X.translate(0, -20)
  drawLettuce()
  X.translate(0, -20)
  drawPatty()
  X.translate(0, -20)
  drawCheese()
  X.translate(0, -20)
  drawBun(true)

  X.restore()

  X.save()
  X.translate(590, 245)
  X.scale(0.65, 0.65)

  drawCake()
  X.translate(0, -22)
  drawCream()
  drawStrawberry(0, -70, 0.65)

  X.restore()

  text('👨‍🍳', 480, 255, 70)

  sparkle(310, 205, 8, '#E8BB72')
  sparkle(645, 215, 9, '#E8BB72')

  text(
    'Cook delicious meals for your customers!',
    480, 340, 19
  )

  text(
    'Follow recipes, build meals and earn rewards.',
    480, 370, 15,
    '#A08470'
  )

  const icons = [
    '🍔', '🍕', '🧁', '🥞', '🍦'
  ]

  icons.forEach((icon, i) => {
    text(
      icon,
      360 + i * 60,
      420, 30
    )
  })

  button(
    ACTION,
    'START COOKING  →'
  )
}

// ==========================================
// MEMORY CHALLENGE SCREEN
// ==========================================

function drawStudy() {
  panel(150, 95, 660, 445, 25)

  text(
    'MEMORY CHALLENGE',
    480, 130, 17,
    '#B28A71'
  )

  text(recipe.icon, 480, 195, 65)
  text(recipe.name, 480, 250, 25)

  const gap = 105

  const start =
    480 - (required.length - 1) * gap / 2

  required.forEach((id, i) => {
    const x = start + i * gap

    panel(
      x - 46, 290,
      92, 100,
      14
    )

    text(FOOD[id].icon, x, 322, 34)
    text(FOOD[id].name, x, 353, 12)

    text(
      i < added.length ? '✓' : i + 1,
      x, 375, 13,
      i < added.length
        ? '#60965E'
        : '#B28A71'
    )
  })

  text(
    'Remember the ingredients in this order.',
    480, 425, 16
  )

  text(
    'Take as much time as you need.',
    480, 449, 12,
    '#A08470'
  )

  button(
    ACTION,
    'I AM READY  →'
  )
}

// ==========================================
// COMPLETED MEAL SCREEN
// ==========================================

function drawServed() {
  panel(
    190, 95,
    580, 445,
    28, '#FFFAF3'
  )

  text(
    'ORDER COMPLETE!',
    480, 130, 28,
    '#71976C'
  )

  text(
    recipe.name,
    480, 160, 19,
    '#A08470'
  )

  // Celebration sparkles

  for (let i = 0; i < 12; i++) {
    const angle = i * Math.PI / 6

    const x =
      480 + Math.cos(angle) * 165

    const y =
      270 + Math.sin(angle) * 65

    const size =
      4 + Math.sin(time * 2 + i) * 2

    sparkle(
      x, y, size,
      '#EAC66F'
    )
  }

  drawPlate(480, 335, 1.08)

  const layout = mealLayout(true)

  drawMeal(
    layout.x,
    layout.y,
    layout.scale,
    true
  )

  text(
    '★  ★  ★',
    480, 390, 28,
    '#DCA74C'
  )

  text(
    'Wonderful work, Chef!',
    480, 423, 19
  )

  text(
    `${orderIndex + 1} of ${total} meals served`,
    480, 449, 14,
    '#A08470'
  )

  button(
    ACTION,
    orderIndex + 1 >= total
      ? 'VIEW MY RESULTS  →'
      : 'NEXT CUSTOMER  →',
    '#80AE7B'
  )
}

// ==========================================
// MAIN GAME
// ==========================================

const chef = {
  untimed: true,
  goal: 300,
  trail: '#D9A585',

  init() {
    total =
      G.diff === 'slow' ? 4 : 6

    const ingredientCount =
      G.diff === 'slow' ? 3 :
      G.diff === 'fast' ? 5 : 4

    this.goal =
      total * ingredientCount * 10 +
      total * 20

    orders = shuffle(RECIPES).slice(0, total)

    orderIndex = 0
    time = 0
    streak = 0
    reviewCount = 0

    phase = 'intro'

    recipe = null
    required = []
    added = []
    cards = []
    animations = []

    wrong = null
    wrongTimer = 0

    message = ''
    messageColour = '#79523F'

    G.score = 0
  },

  update(dt) {
    time += dt

    wrongTimer = Math.max(
      0,
      wrongTimer - dt
    )

    animations.forEach(item => {
      item.progress += dt * 2
    })

    animations = animations.filter(
      item => item.progress < 1
    )
  },

  click(x, y) {

    // ======================================
    // START GAME
    // ======================================

    if (phase === 'intro') {
      G.clicks = Math.max(0, G.clicks - 1)

      if (inside(x, y, ACTION)) {
        prepareOrder()
        sfx(660, 0.15, 'triangle')
      }

      return
    }

    // ======================================
    // START MEMORY CHALLENGE
    // ======================================

    if (phase === 'study') {
      G.clicks = Math.max(0, G.clicks - 1)

      if (inside(x, y, ACTION)) {
        phase = 'cook'

        message =
          'Remember the next ingredient!'

        messageColour = '#79523F'
      }

      return
    }

    // ======================================
    // SERVE COMPLETED MEAL
    // ======================================

    if (phase === 'ready') {
      G.clicks = Math.max(0, G.clicks - 1)

      if (
        inside(x, y, SERVE) &&
        animations.length === 0
      ) {
        const previousCombo = G.combo
        const previousMaxCombo = G.maxCombo

        add(20, 630, 260)

        G.combo = previousCombo
        G.maxCombo = previousMaxCombo

        phase = 'served'

        confetti(480, 260, 65)
        burst(480, 260, '#F4CE78', 30)

        sfx(880, 0.3, 'triangle')
      }

      return
    }

    // ======================================
    // NEXT CUSTOMER
    // ======================================

    if (phase === 'served') {
      G.clicks = Math.max(0, G.clicks - 1)

      if (inside(x, y, ACTION)) {
        orderIndex++

        if (orderIndex >= total) {
          finishGame()
        } else {
          prepareOrder()
        }
      }

      return
    }

    if (phase !== 'cook') return

    // ======================================
    // OPTIONAL RECIPE REVIEW
    // ======================================

    if (
      memoryMode &&
      inside(x, y, REVIEW)
    ) {
      G.clicks = Math.max(0, G.clicks - 1)

      reviewCount++
      phase = 'study'

      return
    }

    // ======================================
    // INGREDIENT SELECTION
    // ======================================

    const card = cards.find(
      item => inside(x, y, item)
    )

    if (!card) {
      streak = 0
      G.combo = 0
      return
    }

    const cx = card.x + card.w / 2
    const cy = card.y + card.h / 2

    const expected = required[added.length]

    // ======================================
    // CORRECT INGREDIENT
    // ======================================

    if (card.id === expected) {
      G.hits++

      streak++

      const points =
        10 + Math.min(streak - 1, 5) * 2

      add(points, cx, cy)

      animations.push({
        id: card.id,
        index: added.length,
        x: cx,
        y: cy,
        progress: 0
      })

      added.push(card.id)

      burst(
        cx, cy,
        FOOD[card.id].colour,
        18
      )

      ring(cx, cy, 45, '#FFFFFF')

      sfx(
        720 + added.length * 70,
        0.18,
        'triangle'
      )

      message =
        `Perfect! ${FOOD[card.id].name} added.`

      messageColour = '#60965E'

      if (added.length === required.length) {
        phase = 'ready'

        message =
          'Your meal is ready! Serve your customer.'

        confetti(630, 245, 30)
      }
    }

    // ======================================
    // INCORRECT INGREDIENT
    // ======================================

    else {
      streak = 0
      G.combo = 0

      wrong = card.id
      wrongTimer = 1.5

      message = added.includes(card.id)
        ? 'That ingredient is already added.'
        : 'Oops! Try another ingredient.'

      messageColour = '#B36C59'

      burst(
        cx, cy,
        '#E9B0A6',
        8
      )

      sfx(260, 0.15, 'sine')
    }
  },

  bg(t) {
    background(t)
  },

  draw() {
    if (phase === 'intro') {
      drawIntro()
      return
    }

    if (phase === 'study') {
      drawStudy()
      return
    }

    if (phase === 'served') {
      drawServed()
      return
    }

    drawHeader()
    drawRecipe()
    drawStation()
    drawIngredients()
    drawAnimations()

    panel(
      205, 563,
      550, 28,
      10
    )

    text(
      message,
      480, 577,
      13,
      messageColour
    )
  }
}

export default chef
