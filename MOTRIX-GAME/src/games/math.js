
import {
  X, W, H, M, G,
  add, burst, confetti, ring, sfx, finishGame
} from '../engine/engine'

// ==================================================
// MOTRIX - LITTLE MARKET ACADEMY
// Modern Interactive Shopping Simulation
// ==================================================

const C = {
  ink: '#243D34',
  muted: '#65796D',
  green: '#4B8065',
  darkGreen: '#294F3E',
  lightGreen: '#E4EFE3',
  cream: '#F7F6F0',
  white: '#FFFFFF',
  border: '#DCE4DA',
  gold: '#E9B65E',
  red: '#BD514E',
  pink: '#F8E1DF',
  wood: '#DDBA95'
}

const PRODUCTS = [
  { id: 'apple', name: 'Apple', price: 2, bg: '#FBE9E5' },
  { id: 'orange', name: 'Orange', price: 3, bg: '#FFF0D8' },
  { id: 'banana', name: 'Banana', price: 2, bg: '#FFF6D7' },
  { id: 'strawberry', name: 'Strawberry', price: 4, bg: '#FBE6EB' },
  { id: 'pear', name: 'Pear', price: 3, bg: '#EDF2DC' },
  { id: 'grapes', name: 'Grapes', price: 5, bg: '#EEE6F8' }
]

const CUSTOMERS = [
  { name: 'Yasmin', hair: '#80513A', skin: '#F4C9A4', shirt: '#D99BAB', style: 0 },
  { name: 'Dzul', hair: '#453B35', skin: '#C99068', shirt: '#87AFC5', style: 1 },
  { name: 'Haqeem', hair: '#C68B48', skin: '#F6D5B4', shirt: '#A99ACB', style: 0 },
  { name: 'Noah', hair: '#49352D', skin: '#DDA982', shirt: '#8DB79A', style: 1 },
  { name: 'Dian', hair: '#593B30', skin: '#EFC09B', shirt: '#E6BA72', style: 0 },
  { name: 'Ammar', hair: '#9C6744', skin: '#F3CCAB', shirt: '#83B8B5', style: 1 },
  { name: 'Hana', hair: '#382C29', skin: '#B98260', shirt: '#DBA4BD', style: 0 }
]

// ==================================================
// UTILITIES
// ==================================================

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function shuffle(array) {
  const a = [...array]

  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(0, i)
    ;[a[i], a[j]] = [a[j], a[i]]
  }

  return a
}

function texture(i) {
  const n = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return n - Math.floor(n)
}

function round(x, y, w, h, r, fill) {
  X.save()
  X.fillStyle = fill
  X.beginPath()
  X.roundRect(x, y, w, h, r)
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

function circle(x, y, r, fill) {
  ellipse(x, y, r, r, fill)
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

function line(x1, y1, x2, y2, color, width = 1) {
  X.save()
  X.strokeStyle = color
  X.lineWidth = width
  X.lineCap = 'round'
  X.beginPath()
  X.moveTo(x1, y1)
  X.lineTo(x2, y2)
  X.stroke()
  X.restore()
}

function gradient(x, y, w, h, colors) {
  const g = X.createLinearGradient(x, y, x + w, y + h)

  colors.forEach((color, i) => {
    g.addColorStop(
      i / Math.max(1, colors.length - 1),
      color
    )
  })

  return g
}

function text(
  value,
  x,
  y,
  size = 20,
  color = C.ink,
  weight = 600,
  align = 'center'
) {
  X.save()

  X.shadowBlur = 0
  X.shadowColor = 'transparent'

  X.font = `${weight} ${size}px "Segoe UI", Arial, sans-serif`

  X.textAlign = align
  X.textBaseline = 'middle'
  X.fillStyle = color

  X.fillText(String(value), x, y)

  X.restore()
}

function inside(x, y, box) {
  return (
    x >= box.x &&
    x <= box.x + box.w &&
    y >= box.y &&
    y <= box.y + box.h
  )
}

function outline(x, y, w, h, r, color, width = 1) {
  X.save()
  X.strokeStyle = color
  X.lineWidth = width
  X.beginPath()
  X.roundRect(x, y, w, h, r)
  X.stroke()
  X.restore()
}

function panel(x, y, w, h, fill = C.white, radius = 16) {
  round(x, y + 3, w, h, radius, '#DFE3DA')
  round(x, y, w, h, radius, fill)
  outline(x, y, w, h, radius, C.border)
}

function button(
  box,
  label,
  color = C.green,
  size = 16,
  disabled = false
) {
  const hover =
    !disabled && inside(M.sx, M.sy, box)

  round(
    box.x,
    box.y + 3,
    box.w,
    box.h,
    10,
    disabled ? '#C9D3C7' : '#294F3E'
  )

  round(
    box.x,
    box.y,
    box.w,
    box.h,
    10,
    disabled
      ? '#DCE5D9'
      : hover
        ? C.darkGreen
        : color
  )

  text(
    label,
    box.x + box.w / 2,
    box.y + box.h / 2,
    size,
    disabled ? '#65796D' : '#FFFFFF',
    700
  )
}

function star(x, y, r, color) {
  path(color, () => {
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 - Math.PI / 2
      const rr = i % 2 === 0 ? r : r * 0.45

      const px = x + Math.cos(a) * rr
      const py = y + Math.sin(a) * rr

      if (i === 0) X.moveTo(px, py)
      else X.lineTo(px, py)
    }
  })
}

function checkMark(x, y, color = C.green, scale = 1) {
  line(
    x - 5 * scale,
    y,
    x - 1 * scale,
    y + 4 * scale,
    color,
    2.5 * scale
  )

  line(
    x - 1 * scale,
    y + 4 * scale,
    x + 7 * scale,
    y - 5 * scale,
    color,
    2.5 * scale
  )
}

// ==================================================
// FRUIT ILLUSTRATIONS
// ==================================================

function leaf(x, y, scale = 1, rotation = 0) {
  X.save()

  X.translate(x, y)
  X.rotate(rotation)
  X.scale(scale, scale)

  path(
    gradient(0, -20, 30, 20, [
      '#8FBA64',
      '#427B3F'
    ]),
    () => {
      X.moveTo(0, 0)
      X.quadraticCurveTo(10, -24, 32, -15)
      X.quadraticCurveTo(22, 5, 0, 0)
    }
  )

  line(2, -1, 26, -13, '#C0D992', 1.5)

  X.restore()
}

function drawApple() {
  const fill = gradient(-35, -35, 70, 70, [
    '#FF9987',
    '#E45148',
    '#AD3037'
  ])

  path(fill, () => {
    X.moveTo(0, -22)
    X.bezierCurveTo(-46, -53, -54, 8, -29, 32)
    X.bezierCurveTo(-16, 46, -4, 31, 0, 34)
    X.bezierCurveTo(24, 48, 46, 15, 40, -12)
    X.bezierCurveTo(36, -39, 14, -39, 0, -22)
  })

  ellipse(-22, -10, 7, 15, '#FFDBCF88')

  line(0, -23, 5, -43, '#76513A', 6)

  leaf(5, -34, 0.85, -0.1)

  for (let i = 0; i < 24; i++) {
    const x = -28 + texture(i) * 56
    const y = -15 + texture(i + 20) * 43

    if (x * x + y * y < 900) {
      circle(x, y, 0.9, '#F8B69B99')
    }
  }
}

function drawOrange() {
  circle(
    0, 0, 39,
    gradient(-30, -30, 65, 65, [
      '#FFDB83',
      '#F6A43B',
      '#D77B24'
    ])
  )

  for (let i = 0; i < 75; i++) {
    const x = -34 + texture(i) * 68
    const y = -34 + texture(i + 100) * 68

    if (x * x + y * y < 1150) {
      circle(x, y, 1, '#C9783055')
    }
  }

  ellipse(-15, -18, 10, 6, '#FFF4CD88')

  circle(0, -35, 5, '#8B7841')

  leaf(0, -34, 0.8, -0.2)
}

function drawBanana() {
  path(
    gradient(-40, -30, 85, 70, [
      '#FFF6AD',
      '#F3D25D',
      '#CDA337'
    ]),
    () => {
      X.moveTo(-42, -25)
      X.bezierCurveTo(-36, 20, 15, 39, 42, -15)
      X.lineTo(49, -8)
      X.bezierCurveTo(29, 65, -52, 49, -49, -21)
    }
  )

  X.save()

  X.strokeStyle = '#FFF4AD'
  X.lineWidth = 3

  X.beginPath()
  X.moveTo(-39, -14)
  X.quadraticCurveTo(-12, 46, 36, -2)
  X.stroke()

  X.restore()

  round(-47, -32, 9, 12, 3, '#8B7544')
  circle(46, -12, 5, '#8A6539')
}

function drawStrawberry() {
  path(
    gradient(-28, -30, 60, 70, [
      '#FFA4A6',
      '#EB5367',
      '#B9324D'
    ]),
    () => {
      X.moveTo(0, -25)
      X.bezierCurveTo(-49, -50, -45, 5, 0, 42)
      X.bezierCurveTo(45, 5, 49, -50, 0, -25)
    }
  )

  for (let i = 0; i < 30; i++) {
    const y = -18 + texture(i) * 48
    const width = 27 * (1 - Math.max(0, y) / 44)
    const x = -width + texture(i + 50) * width * 2

    ellipse(x, y, 1.7, 2.4, '#F8D6A2')
  }

  path('#52954A', () => {
    X.moveTo(-27, -28)
    X.lineTo(-10, -31)
    X.lineTo(0, -43)
    X.lineTo(8, -30)
    X.lineTo(29, -33)
    X.lineTo(14, -18)
    X.lineTo(0, -24)
    X.lineTo(-16, -17)
  })

  ellipse(-16, -10, 5, 10, '#FFFFFF44')
}

function drawPear() {
  path(
    gradient(-30, -40, 70, 85, [
      '#E7EEA8',
      '#B3C66C',
      '#7E9D46'
    ]),
    () => {
      X.moveTo(0, -40)
      X.bezierCurveTo(-21, -40, -16, -9, -32, 5)
      X.bezierCurveTo(-61, 48, 54, 58, 37, 12)
      X.bezierCurveTo(24, -10, 23, -42, 0, -40)
    }
  )

  ellipse(-18, 8, 8, 16, '#FFFFFF55')

  line(0, -39, 7, -52, '#77583C', 5)

  leaf(5, -44, 0.7)

  for (let i = 0; i < 20; i++) {
    const x = -22 + texture(i) * 44
    const y = 5 + texture(i + 90) * 30

    circle(x, y, 0.9, '#829B5066')
  }
}

function drawGrapes() {
  const positions = [
    [-23, -24], [0, -28], [23, -24],
    [-30, -2], [-8, -5], [16, -3],
    [-17, 18], [7, 18], [-4, 37]
  ]

  positions.forEach(([x, y]) => {
    circle(
      x, y, 15,
      gradient(x - 12, y - 12, 25, 25, [
        '#CBB0E8',
        '#9671C1',
        '#65488F'
      ])
    )

    ellipse(x - 5, y - 6, 4, 3, '#FFFFFF66')
  })

  line(0, -32, 8, -49, '#7A6543', 4)

  leaf(4, -40, 0.8)
}

function fruit(id, x, y, scale = 1) {
  X.save()

  X.translate(x, y)
  X.scale(scale, scale)

  switch (id) {
    case 'apple':
      drawApple()
      break

    case 'orange':
      drawOrange()
      break

    case 'banana':
      drawBanana()
      break

    case 'strawberry':
      drawStrawberry()
      break

    case 'pear':
      drawPear()
      break

    case 'grapes':
      drawGrapes()
      break
  }

  X.restore()
}

// ==================================================
// SHOPPING BASKET
// ==================================================

function basketBack(x, y, scale = 1) {
  X.save()

  X.translate(x, y)
  X.scale(scale, scale)

  ellipse(0, 68, 150, 12, '#C8D1C1')

  ellipse(0, -5, 145, 38, '#B18A55')
  ellipse(0, -7, 130, 29, '#806344')

  X.strokeStyle = '#AC8452'
  X.lineWidth = 11

  X.beginPath()
  X.ellipse(
    0, -16,
    108, 95,
    0,
    Math.PI,
    Math.PI * 2
  )
  X.stroke()

  X.strokeStyle = '#E8C994'
  X.lineWidth = 4

  X.beginPath()
  X.ellipse(
    0, -18,
    108, 95,
    0,
    Math.PI,
    Math.PI * 2
  )
  X.stroke()

  X.restore()
}

function basketFront(x, y, scale = 1) {
  X.save()

  X.translate(x, y)
  X.scale(scale, scale)

  const shape = () => {
    X.moveTo(-145, -5)
    X.quadraticCurveTo(0, 50, 145, -5)
    X.lineTo(112, 62)
    X.quadraticCurveTo(0, 91, -112, 62)
    X.closePath()
  }

  path(
    gradient(0, 0, 0, 90, [
      '#EBCB96',
      '#D1A36A',
      '#A97A47'
    ]),
    shape
  )

  X.save()

  X.beginPath()
  shape()
  X.clip()

  for (let i = -160; i < 160; i += 16) {
    line(i, -10, i + 20, 100, '#AA7F4D', 3)
    line(i + 5, -10, i + 25, 100, '#E9C68F', 2)
  }

  for (let yy = 10; yy < 90; yy += 11) {
    line(-150, yy, 150, yy, '#B68A56', 2)
  }

  X.restore()

  X.strokeStyle = '#F1D1A1'
  X.lineWidth = 7

  X.beginPath()
  X.moveTo(-145, -5)
  X.quadraticCurveTo(0, 50, 145, -5)
  X.stroke()

  X.restore()
}

// ==================================================
// CUSTOMER CHARACTERS
// ==================================================

function customerPortrait(
  person,
  x,
  y,
  scale = 1,
  happy = false
) {
  X.save()

  X.translate(x, y)
  X.scale(scale, scale)

  circle(0, 0, 57, '#E7EDE3')

  X.save()

  X.beginPath()
  X.arc(0, 0, 57, 0, Math.PI * 2)
  X.clip()

  if (person.style === 0) {
    ellipse(0, -3, 38, 53, person.hair)
  }

  ellipse(0, 60, 47, 39, person.shirt)

  round(-10, 20, 20, 25, 6, person.skin)

  ellipse(-31, -1, 8, 11, person.skin)
  ellipse(31, -1, 8, 11, person.skin)

  ellipse(0, -5, 32, 38, person.skin)

  path(person.hair, () => {
    X.moveTo(-34, -8)
    X.bezierCurveTo(-45, -61, 44, -63, 35, -8)
    X.quadraticCurveTo(13, -22, 5, -37)
    X.quadraticCurveTo(-10, -16, -34, -8)
  })

  ellipse(-13, -4, 3.5, 5, '#44362E')
  ellipse(13, -4, 3.5, 5, '#44362E')

  circle(-12, -6, 1.3, '#FFFFFF')
  circle(14, -6, 1.3, '#FFFFFF')

  ellipse(-20, 10, 7, 4, '#E99B8B88')
  ellipse(20, 10, 7, 4, '#E99B8B88')

  if (happy) {
    path('#8E4F48', () => {
      X.moveTo(-11, 14)
      X.quadraticCurveTo(0, 35, 11, 14)
    })

    round(-7, 14, 14, 4, 2, '#FFFFFF')
  } else {
    X.strokeStyle = '#9C6453'
    X.lineWidth = 2.5

    X.beginPath()
    X.arc(0, 11, 8, 0.2, Math.PI - 0.2)
    X.stroke()
  }

  X.restore()
  X.restore()
}

// ==================================================
// MONEY ILLUSTRATIONS
// Simplified educational currency tokens
// ==================================================

function money(value, x, y, scale = 1) {
  X.save()

  X.translate(x, y)
  X.scale(scale, scale)

  if (value < 5) {
    const gold = value === 2

    circle(
      0, 4, 30,
      gold ? '#AA833A' : '#9AA6A5'
    )

    circle(
      0, 0, 30,
      gold ? '#E7C46D' : '#DCE2DF'
    )

    circle(
      0, 0, 24,
      gold ? '#F3D98E' : '#EEF1EE'
    )

    X.strokeStyle =
      gold ? '#B7954D' : '#B2BEBA'

    X.lineWidth = 2

    X.beginPath()
    X.arc(0, 0, 26, 0, Math.PI * 2)
    X.stroke()

    text(value, 0, -4, 25, '#59665C', 800)
    text('RM', 0, 15, 10, '#59665C', 700)
  } else {
    const colors = {
      5: '#8EBB9A',
      10: '#DDA39F',
      20: '#E4BC79',
      50: '#9AB9D0',
      100: '#B9A4D4'
    }

    const color = colors[value] || '#A6C6AD'

    round(-53, -28, 106, 60, 5, '#859C88')
    round(-53, -32, 106, 60, 5, color)

    outline(
      -47, -26,
      94, 48,
      3, '#FFFFFF99',
      1.5
    )

    ellipse(-23, -2, 15, 19, '#FFFFFF44')

    for (let i = 0; i < 5; i++) {
      line(
        -38, -18 + i * 7,
        -9, -18 + i * 7,
        '#FFFFFF66'
      )
    }

    text('RM', 24, -13, 11, C.ink)
    text(value, 24, 7, 24, C.ink, 800)
  }

  X.restore()
}

// ==================================================
// CLEAN MARKET BACKGROUND
// ==================================================

function background() {
  X.fillStyle = '#F6F5EF'
  X.fillRect(0, 0, W, H)

  // Minimal shop wall
  for (let x = 0; x < W; x += 120) {
    line(x, 0, x, 425, '#ECEDE5', 1)
  }

  // Top accent
  round(0, 0, W, 7, 0, C.green)

  // Wooden counter
  round(0, 425, W, H - 425, 0, '#E5C9AA')
  round(0, 425, W, 5, 0, '#CBA781')

  for (let y = 442; y < H; y += 20) {
    line(0, y, W, y, '#D9B997', 1)
  }
}

// ==================================================
// DIFFICULTY SETTINGS
// ==================================================

function difficulty() {
  if (G.diff === 'slow' || G.diff === 'easy') {
    return {
      name: 'Easy',
      customers: 2,
      types: 2,
      min: 1,
      max: 3
    }
  }

  if (G.diff === 'fast' || G.diff === 'hard') {
    return {
      name: 'Hard',
      customers: 4,
      types: 4,
      min: 2,
      max: 4
    }
  }

  return {
    name: 'Normal',
    customers: 3,
    types: 3,
    min: 1,
    max: 4
  }
}
// ==================================================
// GAME STATE
// ==================================================

let settings
let customers = []
let customerIndex = 0
let customer = null

let order = []
let collected = {}
let basketItems = []
let animations = []

let phase = 'intro'

let message = ''
let messageColor = C.muted

let totalPrice = 0
let payment = 0
let changeDue = 0

let entered = ''
let selectedMoney = []

let streak = 0
let completed = 0

let wrongProduct = null
let wrongTimer = 0

let productCards = []

// ==================================================
// BUTTON POSITIONS
// All drawing and click areas share these values
// ==================================================

const START = {
  x: 310,
  y: 475,
  w: 340,
  h: 50
}

const CHECKOUT = {
  x: 404,
  y: 365,
  w: 504,
  h: 40
}

const CONFIRM = {
  x: 472,
  y: 482,
  w: 432,
  h: 48
}

const NEXT = {
  x: 300,
  y: 482,
  w: 360,
  h: 48
}

const UNDO = {
  x: 404,
  y: 365,
  w: 115,
  h: 40
}

const RESET = {
  x: 531,
  y: 365,
  w: 115,
  h: 40
}

const PAY = {
  x: 658,
  y: 365,
  w: 250,
  h: 40
}

const MONEY_VALUES = [1, 2, 5, 10, 20, 50]

// ==================================================
// GAME HELPERS
// ==================================================

function feedback(messageText, good = true) {
  message = messageText
  messageColor = good ? C.green : C.red
}

function neutralClick() {
  G.clicks = Math.max(0, G.clicks - 1)
}

function success(points, x, y) {
  G.hits++
  streak++

  add(points, x, y)

  burst(x, y, '#E9B65E', 12)
  ring(x, y, 30, '#A5C5A7')

  sfx(
    720 + Math.min(streak, 5) * 45,
    0.16,
    'triangle'
  )
}

function mistake(messageText, x, y) {
  streak = 0
  G.combo = 0

  feedback(messageText, false)

  burst(x, y, '#E6A39C', 7)

  sfx(240, 0.15, 'sine')
}

function orderReady() {
  return order.every(
    item => collected[item.id] === item.qty
  )
}

function totalItems() {
  return order.reduce(
    (sum, item) => sum + item.qty,
    0
  )
}

function moneyTotal() {
  return selectedMoney.reduce(
    (sum, value) => sum + value,
    0
  )
}

// ==================================================
// GENERATE CUSTOMER ORDER
// ==================================================

function prepareCustomer() {
  customer = customers[customerIndex]

  order = shuffle(PRODUCTS)
    .slice(0, settings.types)
    .map(product => ({
      ...product,
      qty: rand(settings.min, settings.max)
    }))

  collected = {}

  PRODUCTS.forEach(product => {
    collected[product.id] = 0
  })

  basketItems = []
  animations = []
  selectedMoney = []

  entered = ''

  wrongProduct = null
  wrongTimer = 0

  totalPrice = order.reduce(
    (sum, item) => sum + item.qty * item.price,
    0
  )

  if (settings.name === 'Easy') {
    payment = totalPrice
  } else {
    const extra =
      settings.name === 'Hard'
        ? rand(5, 20)
        : rand(1, 8)

    payment = totalPrice + extra
  }

  changeDue = payment - totalPrice

  phase = 'shop'

  feedback(
    'Select the fruits requested by your customer.'
  )

  const gap = 12
  const width = (896 - gap * 5) / 6

  productCards = PRODUCTS.map((product, i) => ({
    ...product,

    x: 32 + i * (width + gap),
    y: 450,

    w: width,
    h: 100
  }))
}

// ==================================================
// BASKET ITEM POSITION
// ==================================================

function basketPosition(index) {
  const row = Math.floor(index / 6)
  const col = index % 6

  return {
    x: 656 + (col - 2.5) * 32 + (row % 2) * 6,

    y: 285 - row * 20 + Math.sin(col * 2) * 4
  }
}

function selectProduct(card) {
  const requested = order.find(
    item => item.id === card.id
  )

  const x = card.x + card.w / 2
  const y = card.y + 30

  if (!requested) {
    wrongProduct = card.id
    wrongTimer = 0.65

    mistake(
      `${customer.name} did not order this fruit.`,
      x,
      y
    )

    return
  }

  if (collected[card.id] >= requested.qty) {
    wrongProduct = card.id
    wrongTimer = 0.65

    mistake(
      'You already have enough of this fruit.',
      x,
      y
    )

    return
  }

  collected[card.id]++

  const index = basketItems.length

  basketItems.push({
    id: card.id,
    index
  })

  const target = basketPosition(index)

  animations.push({
    id: card.id,
    index,
    x,
    y,
    targetX: target.x,
    targetY: target.y,
    progress: 0
  })

  success(10, x, y)

  if (orderReady()) {
    feedback(
      'Order complete! Proceed to checkout.'
    )

    sfx(980, 0.25, 'triangle')
  } else {
    feedback(
      `${card.name} added to the basket!`
    )
  }
}

// ==================================================
// MODERN HEADER
// ==================================================

function drawHeader() {
  panel(32, 78, 896, 64, '#FFFFFF', 14)

  text(
    'Little Market Academy',
    50, 98,
    19, C.darkGreen, 700, 'left'
  )

  text(
    `${settings.name} mode  /  Customer ${Math.min(
      customerIndex + 1,
      settings.customers
    )} of ${settings.customers}`,

    50, 121,
    12, C.muted, 500, 'left'
  )

  const stages = [
    { name: 'Shopping', id: 'shop' },
    { name: 'Checkout', id: 'register' },
    { name: 'Payment', id: 'payment' }
  ]

  const activeIndex =
    phase === 'served'
      ? 3
      : stages.findIndex(stage => stage.id === phase)

  stages.forEach((stage, i) => {
    const x = 500 + i * 135

    const active = i === activeIndex
    const done = i < activeIndex

    round(
      x, 94,
      125, 30,
      8,

      active
        ? C.darkGreen
        : done
          ? '#DCEBDD'
          : '#F0F2EE'
    )

    text(
      `${i + 1}. ${stage.name}`,
      x + 62.5,
      109,
      12,
      active ? '#FFFFFF' : C.green,
      600
    )
  })

  round(32, 148, 896, 5, 2, '#DFE6DC')

  if (completed > 0) {
    round(
      32, 148,
      896 * completed / settings.customers,
      5, 2,
      C.green
    )
  }
}

// ==================================================
// CUSTOMER ORDER CARD
// ==================================================

function drawOrderCard() {
  panel(32, 166, 336, 251, '#FFFFFF', 16)

  customerPortrait(
    customer,
    86, 210,
    0.58,
    orderReady()
  )

  text(
    `${customer.name}'s order`,
    134, 200,
    19, C.ink, 700, 'left'
  )

  text(
    `Prepare ${totalItems()} items`,
    134, 222,
    12, C.muted, 500, 'left'
  )

  line(48, 246, 352, 246, C.border)

  order.forEach((item, i) => {
    const yy = 267 + i * 35

    const done =
      collected[item.id] === item.qty

    round(
      48, yy - 15,
      304, 30,
      7,

      done ? '#E5F0E3' : '#F6F7F3'
    )

    fruit(item.id, 66, yy, 0.23)

    text(
      item.name,
      88, yy,
      13, C.ink, 600, 'left'
    )

    text(
      `RM${item.price}`,
      235, yy,
      12, C.muted, 500
    )

    round(
      274, yy - 11,
      65, 22,
      6,

      done ? '#CDE3CE' : '#E9EDE6'
    )

    text(
      `${collected[item.id]} / ${item.qty}`,
      306, yy,
      13,
      done ? C.green : C.ink,
      700
    )
  })
}

// ==================================================
// SHOPPING BASKET STATION
// ==================================================

function drawShoppingStation() {
  panel(384, 166, 544, 251, '#E8EFE4', 16)

  text(
    'Shopping basket',
    404, 190,
    17, C.darkGreen, 700, 'left'
  )

  round(
    813, 178,
    95, 30,
    8,
    '#FFFFFF'
  )

  text(
    `${basketItems.length} / ${totalItems()}`,
    860, 193,
    15, C.darkGreen, 700
  )

  basketBack(656, 285, 0.76)

  basketItems.forEach(item => {
    const flying = animations.some(
      a => a.index === item.index
    )

    if (flying) return

    const p = basketPosition(item.index)

    fruit(
      item.id,
      p.x,
      p.y,
      0.35
    )
  })

  basketFront(656, 285, 0.76)

  if (basketItems.length === 0) {
    text(
      'Your basket is empty',
      656, 261,
      13, '#F7E8CC', 500
    )
  }

  const remaining =
    totalItems() - basketItems.length

  button(
    CHECKOUT,

    orderReady()
      ? 'Proceed to checkout'
      : `Add ${remaining} more ${
          remaining === 1 ? 'item' : 'items'
        }`,

    C.green,
    15,

    !orderReady() || animations.length > 0
  )
}

// ==================================================
// PRODUCT SHELF
// ==================================================

function drawProducts() {
  text(
    'Fresh produce',
    32, 438,
    12, C.darkGreen, 700, 'left'
  )

  productCards.forEach(card => {
    const hover = inside(M.sx, M.sy, card)

    const item = order.find(
      p => p.id === card.id
    )

    const done =
      item && collected[card.id] === item.qty

    const incorrect =
      wrongProduct === card.id &&
      wrongTimer > 0

    let fill = '#FFFFFF'

    if (hover) fill = '#FFF8E7'
    if (done) fill = '#E5F0E3'
    if (incorrect) fill = '#F9E1DE'

    panel(
      card.x,
      card.y,
      card.w,
      card.h,
      fill,
      12
    )

    if (hover) {
      outline(
        card.x,
        card.y,
        card.w,
        card.h,
        12,
        C.green,
        2.5
      )
    }

    const cx = card.x + card.w / 2

    // Pastel product illustration background
    round(
      card.x + 8,
      card.y + 7,
      card.w - 16,
      48,
      8,
      done ? '#D6E7D3' : card.bg
    )

    ellipse(
      cx,
      card.y + 47,
      26, 4,
      '#233D3412'
    )

    fruit(
      card.id,
      cx,
      card.y + 30,
      0.44
    )

    text(
      card.name,
      cx,
      card.y + 68,
      14, C.ink, 700
    )

    text(
      done
        ? 'Completed'
        : `RM${card.price} / unit`,

      cx,
      card.y + 85,

      11,

      done ? C.green : C.muted,

      600
    )

    if (done) {
      circle(
        card.x + card.w - 15,
        card.y + 15,
        9,
        C.green
      )

      checkMark(
        card.x + card.w - 15,
        card.y + 15,
        '#FFFFFF',
        0.65
      )
    }
  })
}

// ==================================================
// FRUIT FLYING ANIMATION
// ==================================================

function drawAnimations() {
  animations.forEach(item => {
    const p = Math.min(item.progress, 1)
    const eased = 1 - Math.pow(1 - p, 3)

    const x =
      item.x +
      (item.targetX - item.x) * eased

    const y =
      item.y +
      (item.targetY - item.y) * eased -
      Math.sin(p * Math.PI) * 75

    const scale = 0.44 - p * 0.09

    fruit(item.id, x, y, scale)

    if (p < 0.8) {
      star(
        x - 20,
        y + 10,
        5 * (1 - p),
        '#F2CE7B'
      )
    }
  })
}

// ==================================================
// CUSTOMER RECEIPT
// ==================================================

function drawReceipt() {
  const easy = settings.name === 'Easy'
  const hard = settings.name === 'Hard'

  panel(32, 166, 400, 384, '#FFFFFF', 16)

  text(
    'Customer receipt',
    52, 192,
    22, C.darkGreen, 700, 'left'
  )

  text(
    easy
      ? 'Enter the total amount shown below.'
      : hard
        ? 'Calculate the total purchase.'
        : 'Add all the subtotals together.',
    52, 217,
    13, C.muted, 500, 'left'
  )

  line(52, 237, 412, 237, C.border)

  text('Product', 65, 256, 12, C.muted, 600, 'left')
  text('Qty', 244, 256, 12, C.muted)
  text('Price', 308, 256, 12, C.muted)
  text('Total', 385, 256, 12, C.muted)

  order.forEach((item, i) => {
    const yy = 288 + i * 43

    round(
      48, yy - 18,
      368, 36,
      7,
      '#F5F7F2'
    )

    fruit(item.id, 68, yy, 0.28)

    text(
      item.name,
      94, yy,
      14, C.ink, 600, 'left'
    )

    text(
      item.qty,
      244, yy,
      15
    )

    text(
      `RM${item.price}`,
      308, yy,
      14
    )

    // Easy and Normal: automatically calculated
    // Hard: calculate manually

    text(
      hard
        ? '?'
        : `RM${item.qty * item.price}`,
      385, yy,
      15, C.green, 700
    )
  })

  // Additional calculation guidance

  if (easy || !hard) {
    round(
      48, 426,
      368, 36,
      8,
      '#F2F5EC'
    )

    const formula = order
      .map(item => item.qty * item.price)
      .join(' + ')

    text(
      easy
        ? `${formula} = RM${totalPrice}`
        : `${formula} = ?`,
      232, 444,
      17, C.darkGreen, 700
    )
  }

  // Grand total

  round(
    48, 477,
    368, 56,
    10,
    '#E5EFE2'
  )

  text(
    'Total to pay',
    64, 505,
    15, C.green, 600, 'left'
  )

  text(
    easy ? `RM${totalPrice}` : 'RM ?',
    397, 505,
    26, C.darkGreen, 700, 'right'
  )
}

// ==================================================
// CASH REGISTER
// ==================================================

function keypad() {
  const labels = [
    '1', '2', '3',
    '4', '5', '6',
    '7', '8', '9',
    'CLR', '0', 'DEL'
  ]

  return labels.map((label, i) => ({
    label,

    x: 472 + (i % 3) * 148,

    y: 275 + Math.floor(i / 3) * 48,

    w: 136,
    h: 40
  }))
}

function drawRegister() {
  panel(
    448, 166,
    480, 384,
    '#E8EFE4',
    16
  )

  text(
    'Cash register',
    688, 189,
    17, C.darkGreen, 700
  )

  // Digital display
  round(
    472, 210,
    432, 51,
    10,
    '#294E3D'
  )

  text(
    'RM',
    491, 236,
    15, '#B9D9BD', 600, 'left'
  )

  text(
    entered || '0',
    885, 236,
    31, '#FFFFFF', 700, 'right'
  )

  keypad().forEach(key => {
    const hover =
      inside(M.sx, M.sy, key)

    const utility =
      key.label === 'CLR' ||
      key.label === 'DEL'

    round(
      key.x,
      key.y + 3,
      key.w,
      key.h,
      8,
      '#C7D3C4'
    )

    round(
      key.x,
      key.y,
      key.w,
      key.h,
      8,

      hover
        ? '#D1E5CF'
        : utility
          ? '#F1F4EE'
          : '#FFFFFF'
    )

    outline(
      key.x,
      key.y,
      key.w,
      key.h,
      8,

      hover ? C.green : '#D5DED1',

      hover ? 2 : 1
    )

    const label =
      key.label === 'CLR'
        ? 'Clear'
        : key.label === 'DEL'
          ? 'Delete'
          : key.label

    text(
      label,
      key.x + key.w / 2,
      key.y + key.h / 2,

      utility ? 13 : 22,

      C.ink,
      600
    )
  })

  button(
    CONFIRM,
    'Confirm total',
    C.green,
    17
  )
}

// ==================================================
// MONEY CARDS
// ==================================================

function moneyCards() {
  const gap = 12
  const width = (896 - gap * 5) / 6

  return MONEY_VALUES.map((value, i) => ({
    value,

    x: 32 + i * (width + gap),
    y: 450,

    w: width,
    h: 100
  }))
}

// ==================================================
// PAYMENT STATION
// ==================================================

function drawPayment() {
  // Customer payment panel
  panel(
    32, 166,
    336, 251,
    '#FFFFFF',
    16
  )

  customerPortrait(
    customer,
    86, 210,
    0.58,
    true
  )

  text(
    customer.name,
    134, 200,
    19, C.ink, 700, 'left'
  )

  text(
    'Payment received',
    134, 222,
    12, C.muted, 500, 'left'
  )

  line(48, 246, 352, 246, C.border)

  text(
    'Order total',
    50, 270,
    14, C.muted, 500, 'left'
  )

  text(
    `RM${totalPrice}`,
    350, 270,
    19, C.ink, 700, 'right'
  )

  text(
    'Customer pays',
    50, 309,
    14, C.muted, 500, 'left'
  )

  text(
    `RM${payment}`,
    350, 309,
    19, C.ink, 700, 'right'
  )

  round(
    48, 342,
    304, 56,
    9,
    '#E5EFE2'
  )

  text(
    'Change required',
    62, 370,
    14, C.green, 600, 'left'
  )

  text(
    settings.name === 'Easy'
  ? `RM${changeDue}`
  : changeDue === 0
    ? 'RM0'
    : 'RM ?',
    336, 370,
    23, C.darkGreen, 700, 'right'
  )

  // Change tray panel
  panel(
    384, 166,
    544, 251,
    '#E8EFE4',
    16
  )

  text(
    'Change tray',
    404, 190,
    17, C.darkGreen, 700, 'left'
  )

  round(
    404, 210,
    504, 93,
    10,
    '#CAD8C7'
  )

  round(
    411, 217,
    490, 79,
    8,
    '#FFFFFF'
  )

  if (selectedMoney.length === 0) {
    text(
      changeDue === 0
        ? 'No change needed'
        : 'Select money from the cash drawer',

      656, 256,
      14, C.muted, 500
    )
  } else {
    const visible = selectedMoney.slice(-8)

    visible.forEach((value, i) => {
      money(
        value,
        440 + i * 61,
        256,
        0.48
      )
    })

    if (selectedMoney.length > 8) {
      text(
        `Showing last 8 of ${selectedMoney.length}`,
        656, 289,
        10, C.muted
      )
    }
  }

  text(
    'Change selected',
    404, 331,
    14, C.muted, 600, 'left'
  )

  text(
    `RM${moneyTotal()}`,
    908, 331,
    25, C.darkGreen, 700, 'right'
  )

  button(
    UNDO,
    'Undo',
    '#829C86',
    14,
    selectedMoney.length === 0
  )

  button(
    RESET,
    'Clear',
    '#829C86',
    14,
    selectedMoney.length === 0
  )

  button(
    PAY,

    changeDue === 0
      ? 'Complete payment'
      : 'Return change',

    C.green,
    15
  )

  // Cash drawer
  text(
    'Cash drawer',
    32, 438,
    12, C.darkGreen, 700, 'left'
  )

  moneyCards().forEach(card => {
    const hover =
      inside(M.sx, M.sy, card)

    panel(
      card.x,
      card.y,
      card.w,
      card.h,

      hover ? '#FFF4DA' : '#FFFFFF',

      12
    )

    if (hover) {
      outline(
        card.x,
        card.y,
        card.w,
        card.h,
        12,
        C.green,
        2.5
      )
    }

    const cx = card.x + card.w / 2

    round(
      card.x + 8,
      card.y + 7,
      card.w - 16,
      58,
      8,
      '#F4F5EF'
    )

    money(
      card.value,
      cx,
      card.y + 35,
      0.72
    )

    text(
      `RM${card.value}`,
      cx,
      card.y + 82,
      16, C.ink, 700
    )
  })
}

// ==================================================
// INTRO SCREEN
// ==================================================

function drawIntro() {
  panel(
    130, 83,
    700, 468,
    '#FFFFFF',
    24
  )

  round(
    385, 101,
    190, 27,
    13,
    '#E5EFE2'
  )

  text(
    'Your little grocery shop',
    480, 114,
    12, C.green, 700
  )

  text(
    'Little Market Academy',
    480, 157,
    35, C.darkGreen, 700
  )

  text(
    'Shop, calculate and serve your customers.',
    480, 192,
    15, C.muted, 500
  )

  // Illustrated produce display
  panel(
    178, 217,
    604, 142,
    '#F2F5EC',
    16
  )

  PRODUCTS.forEach((product, i) => {
    const x = 193 + i * 97

    round(
      x, 232,
      89, 94,
      10,
      product.bg
    )

    ellipse(
      x + 44.5,
      297,
      28, 5,
      '#233D3415'
    )

    fruit(
      product.id,
      x + 44.5,
      275,
      0.67
    )

    text(
      product.name,
      x + 44.5,
      313,
      11, C.ink, 600
    )
  })

  text(
    'Fresh produce, happy customers',
    480, 343,
    12, C.green, 600
  )

  const stages = [
    ['01', 'Prepare orders'],
    ['02', 'Calculate total'],
    ['03', 'Return change']
  ]

  stages.forEach((stage, i) => {
    const x = 178 + i * 205

    round(
      x, 376,
      194, 58,
      10,
      '#F4F6F1'
    )

    circle(
      x + 26,
      405,
      16,
      '#DCEBDD'
    )

    text(
      stage[0],
      x + 26,
      405,
      12, C.green, 700
    )

    text(
      stage[1],
      x + 49,
      405,
      13, C.ink, 600, 'left'
    )
  })

  text(
    `${settings.name} mode  /  ${settings.customers} customers  /  No time limit`,

    480, 453,
    12, C.muted, 600
  )

  button(
    START,
    'Open your shop',
    C.green,
    18
  )
}

// ==================================================
// CUSTOMER COMPLETION SCREEN
// ==================================================

function drawServed() {
  panel(
    175, 166,
    610, 384,
    '#FFFFFF',
    20
  )

  round(
    393, 182,
    174, 27,
    13,
    '#E5EFE2'
  )

  text(
    'Order completed',
    480, 195,
    12, C.green, 700
  )

  customerPortrait(
    customer,
    480, 265,
    0.85,
    true
  )

  circle(
    518, 298,
    15,
    C.green
  )

  checkMark(
    518, 298,
    '#FFFFFF',
    1
  )

  for (let i = 0; i < 3; i++) {
    star(
      440 + i * 40,
      333,
      16,
      C.gold
    )
  }

  text(
    'Excellent service!',
    480, 368,
    27, C.darkGreen, 700
  )

  text(
    `${customer.name} is happy with the order.`,
    480, 395,
    15, C.muted, 500
  )

  round(
    225, 417,
    510, 47,
    10,
    '#F0F5ED'
  )

  text(
    'Customers served',
    245, 440,
    13, C.muted, 600, 'left'
  )

  text(
    `${completed} / ${settings.customers}`,
    715, 440,
    19, C.green, 700, 'right'
  )

  button(
    NEXT,

    completed >= settings.customers
      ? 'View results'
      : 'Serve next customer',

    C.green,
    17
  )
}

// ==================================================
// FEEDBACK BAR
// ==================================================

function drawFeedback() {
  const error = messageColor === C.red

  const w = 480
  const h = 27

  const x = (W - w) / 2
  const y = 563

  round(
    x, y,
    w, h,
    10,
    error ? '#F9E2DF' : '#FFFFFF'
  )

  circle(
    x + 17,
    y + h / 2,
    4,
    error ? C.red : C.green
  )

  text(
    message,
    x + w / 2,
    y + h / 2,
    12,
    error ? C.red : C.darkGreen,
    600,
    'center'
  )
}
// ==================================================
// COMPLETE CUSTOMER
// ==================================================

function serveCustomer() {
  completed++

  phase = 'served'

  add(30, 480, 300)

  confetti(480, 280, 65)
  burst(480, 280, '#E9B65E', 30)

  sfx(1040, 0.3, 'triangle')

  feedback(
    'Excellent service! Customer order completed.'
  )
}

// ==================================================
// MAIN GAME
// ==================================================

const math = {
  untimed: true,

  goal: 300,

  trail: '#83AC91',

  init() {
    settings = difficulty()

    customers = shuffle(CUSTOMERS)
      .slice(0, settings.customers)

    customerIndex = 0
    completed = 0
    streak = 0

    customer = null

    order = []
    collected = {}

    basketItems = []
    animations = []
    selectedMoney = []

    entered = ''

    wrongProduct = null
    wrongTimer = 0

    phase = 'intro'

    message = ''
    messageColor = C.muted

    G.score = 0

    this.goal =
      settings.customers * (
        settings.types *
        ((settings.min + settings.max) / 2) *
        10 + 70
      )
  },

  update(dt) {
    wrongTimer = Math.max(
      0,
      wrongTimer - dt
    )

    animations.forEach(item => {
      item.progress += dt * 2.5
    })

    animations = animations.filter(
      item => item.progress < 1
    )
  },

  click(x, y) {
    // ==========================================
    // INTRO
    // ==========================================

    if (phase === 'intro') {
      neutralClick()

      if (inside(x, y, START)) {
        prepareCustomer()

        sfx(660, 0.2, 'triangle')
      }

      return
    }

    // ==========================================
    // SHOPPING
    // ==========================================

    if (phase === 'shop') {
      if (inside(x, y, CHECKOUT)) {
        neutralClick()

        if (
          orderReady() &&
          animations.length === 0
        ) {
          phase = 'register'

          entered = ''

          feedback(
         settings.name === 'Easy'
         ? 'Enter the total amount shown on the receipt.'
         : settings.name === 'Normal'
         ? 'Add the subtotals and enter the final amount.'
         : 'Calculate the total price using the cash register.'
)

          sfx(780, 0.18, 'triangle')
        }

        return
      }

      const card = productCards.find(
        item => inside(x, y, item)
      )

      if (card) {
        selectProduct(card)
        return
      }

      mistake(
        'Select a fruit from the product shelf.',
        x,
        y
      )

      return
    }

    // ==========================================
    // CHECKOUT
    // ==========================================

    if (phase === 'register') {
      if (inside(x, y, CONFIRM)) {
        if (
          entered !== '' &&
          Number(entered) === totalPrice
        ) {
          success(20, 688, 236)

          selectedMoney = []

          phase = 'payment'

          feedback(
            changeDue === 0
              ? 'Exact payment! Complete the transaction.'
              : 'Calculate and return the correct change.'
          )
        } else {
          mistake(
            'Check the receipt and calculate again.',
            x,
            y
          )

          entered = ''
        }

        return
      }

      const key = keypad().find(
        item => inside(x, y, item)
      )

      if (key) {
        neutralClick()

        if (key.label === 'CLR') {
          entered = ''
        } else if (key.label === 'DEL') {
          entered = entered.slice(0, -1)
        } else if (entered.length < 4) {
          entered += key.label
        }

        sfx(420, 0.06, 'sine')

        return
      }

      neutralClick()
      return
    }

    // ==========================================
    // PAYMENT
    // ==========================================

    if (phase === 'payment') {
      if (inside(x, y, UNDO)) {
        neutralClick()

        selectedMoney.pop()

        return
      }

      if (inside(x, y, RESET)) {
        neutralClick()

        selectedMoney = []

        return
      }

      if (inside(x, y, PAY)) {
        if (moneyTotal() === changeDue) {
          success(20, 656, 256)

          serveCustomer()
        } else {
          mistake(
            moneyTotal() > changeDue
              ? 'Too much change. Remove some money.'
              : 'Not enough change. Calculate again.',

            x,
            y
          )
        }

        return
      }

      const card = moneyCards().find(
        item => inside(x, y, item)
      )

      if (card) {
        neutralClick()

        if (selectedMoney.length < 30) {
          selectedMoney.push(card.value)

          burst(
            card.x + card.w / 2,
            card.y + 35,
            '#E9C57A',
            5
          )

          sfx(620, 0.08, 'triangle')

          feedback(
            'Check your selected change before confirming.'
          )
        }

        return
      }

      neutralClick()
      return
    }

    // ==========================================
    // CUSTOMER COMPLETED
    // ==========================================

    if (phase === 'served') {
      neutralClick()

      if (inside(x, y, NEXT)) {
        if (completed >= settings.customers) {
          finishGame()
        } else {
          customerIndex++

          prepareCustomer()
        }
      }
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

    drawHeader()

    if (phase === 'shop') {
      drawOrderCard()
      drawShoppingStation()
      drawProducts()
      drawAnimations()
    }

    else if (phase === 'register') {
      drawReceipt()
      drawRegister()
    }

    else if (phase === 'payment') {
      drawPayment()
    }

    else if (phase === 'served') {
      drawServed()
    }

    drawFeedback()
  }
}

export default math
