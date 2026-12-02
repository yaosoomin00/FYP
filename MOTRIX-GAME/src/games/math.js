
import {
  X, W, H, M, G,
  add, burst, confetti, ring, sfx, finishGame
} from '../engine/engine'

// Preserve shared functions for Animal Discovery
export {
  rand,
  shuffle,
  circle,
  rounded,
  text,
  createQuizGame
} from './quiz'

import {
  rand,
  shuffle,
  circle,
  rounded,
  text
} from './quiz'

// ==========================================
// ADVENTURE WORLDS
// ==========================================

const WORLDS = [
  {
    name: 'Strawberry Garden',
    subtitle: 'Count the magical candies',
    colours: ['#F5B9D1', '#FFE2DF', '#FFF0C8'],
    accent: '#D86D9D',
    dark: '#874364',
    gem: '#F18BB5',
    icon: '🍓'
  },
  {
    name: 'Lavender Land',
    subtitle: 'Solve the magical equations',
    colours: ['#C2ACF0', '#E8D5FA', '#F9DBEF'],
    accent: '#9971CE',
    dark: '#63428D',
    gem: '#B18AE7',
    icon: '🔮'
  },
  {
    name: 'Mint Valley',
    subtitle: 'Discover the missing numbers',
    colours: ['#A5DDCC', '#D5F0DE', '#FFF0D5'],
    accent: '#479F87',
    dark: '#286C5D',
    gem: '#68CFAC',
    icon: '💎'
  },
  {
    name: 'Golden Candy Castle',
    subtitle: 'Complete the magical patterns',
    colours: ['#F8CF83', '#FFE8BA', '#F9D5DF'],
    accent: '#C38A3E',
    dark: '#895A30',
    gem: '#F3C35C',
    icon: '👑'
  }
]

const ANSWER_COLOURS = [
  ['#FFF8FC', '#F5D6E6'],
  ['#FCF9FF', '#E5D7FA'],
  ['#F5FFFB', '#D2F0E4'],
  ['#FFFCF3', '#FCE8BE']
]

const CANDY_COLOURS = [
  '#EF8CB5',
  '#AE8BE0',
  '#78CDB4',
  '#F2BC70',
  '#8EBBE8'
]

// ==========================================
// DRAWING HELPERS
// ==========================================

function gradient(x, y, w, h, a, b) {
  const g = X.createLinearGradient(
    x, y, x + w, y + h
  )

  g.addColorStop(0, a)
  g.addColorStop(1, b)

  return g
}

function panel(
  x, y, w, h,
  radius = 18,
  a = '#FFFFFF',
  b = '#FAF6FC',
  border = '#FFFFFF'
) {
  X.save()

  X.shadowColor = '#60407820'
  X.shadowBlur = 14
  X.shadowOffsetY = 5

  X.fillStyle = gradient(x, y, 0, h, a, b)

  X.beginPath()
  X.roundRect(x, y, w, h, radius)
  X.fill()

  X.shadowBlur = 0
  X.shadowOffsetY = 0

  X.strokeStyle = border
  X.lineWidth = 2
  X.stroke()

  X.restore()
}

function label(
  value, x, y,
  size = 16,
  colour = '#62456F',
  weight = 600
) {
  X.save()

  X.font =
    `${weight} ${size}px "Trebuchet MS", "Segoe UI Emoji", sans-serif`

  X.fillStyle = colour
  X.textAlign = 'center'
  X.textBaseline = 'middle'

  X.fillText(String(value), x, y)

  X.restore()
}

function sparkle(x, y, size, colour) {
  X.save()

  X.fillStyle = colour

  X.beginPath()
  X.moveTo(x, y - size)
  X.quadraticCurveTo(x + 2, y - 2, x + size, y)
  X.quadraticCurveTo(x + 2, y + 2, x, y + size)
  X.quadraticCurveTo(x - 2, y + 2, x - size, y)
  X.quadraticCurveTo(x - 2, y - 2, x, y - size)

  X.closePath()
  X.fill()

  X.restore()
}

// ==========================================
// DRAW MAGICAL GEM
// ==========================================

function gem(x, y, size, colour, collected = true) {
  X.save()
  X.translate(x, y)

  if (!collected) {
    X.globalAlpha = 0.4
    colour = '#B8A7C5'
  }

  X.fillStyle = gradient(
    -size, -size,
    size * 2, size * 2,
    '#FFFFFF',
    colour
  )

  X.beginPath()
  X.moveTo(-size * 0.65, -size)
  X.lineTo(size * 0.65, -size)
  X.lineTo(size, -size * 0.25)
  X.lineTo(0, size)
  X.lineTo(-size, -size * 0.25)
  X.closePath()
  X.fill()

  X.strokeStyle = collected
    ? '#FFFFFF'
    : '#A999B9'

  X.lineWidth = 1.5
  X.stroke()

  // Crystal facets
  X.strokeStyle = '#FFFFFF88'
  X.lineWidth = 1

  X.beginPath()
  X.moveTo(-size, -size * 0.25)
  X.lineTo(size, -size * 0.25)
  X.moveTo(-size * 0.35, -size)
  X.lineTo(0, size)
  X.lineTo(size * 0.35, -size)
  X.stroke()

  if (collected) {
    sparkle(
      -size * 0.35,
      -size * 0.55,
      size * 0.25,
      '#FFFFFF'
    )
  }

  X.restore()
}

// ==========================================
// DRAW CANDY
// ==========================================

function candy(x, y, size, colour) {
  X.save()
  X.translate(x, y)

  // Wrapper
  X.fillStyle = colour

  X.beginPath()
  X.moveTo(-size * 0.5, 0)
  X.lineTo(-size * 1.5, -size * 0.75)
  X.lineTo(-size * 1.5, size * 0.75)
  X.closePath()
  X.fill()

  X.beginPath()
  X.moveTo(size * 0.5, 0)
  X.lineTo(size * 1.5, -size * 0.75)
  X.lineTo(size * 1.5, size * 0.75)
  X.closePath()
  X.fill()

  // Candy centre
  const fill = X.createRadialGradient(
    -size * 0.3,
    -size * 0.4,
    1,
    0, 0, size
  )

  fill.addColorStop(0, '#FFFFFF')
  fill.addColorStop(0.35, colour)
  fill.addColorStop(1, colour)

  circle(0, 0, size, fill)

  X.strokeStyle = '#FFFFFFAA'
  X.lineWidth = 2

  X.beginPath()
  X.arc(0, 0, size, 0, Math.PI * 2)
  X.stroke()

  X.restore()
}

// ==========================================
// DRAW TREASURE CHEST
// ==========================================

function chest(x, y, scale, opened = false) {
  X.save()

  X.translate(x, y)
  X.scale(scale, scale)

  // Ground shadow
  X.fillStyle = '#77543A25'
  X.beginPath()
  X.ellipse(0, 62, 85, 12, 0, 0, Math.PI * 2)
  X.fill()

  // Chest body
  rounded(
    -75, -5, 150, 65, 12,
    gradient(
      -75, -5, 150, 65,
      '#DDA16C',
      '#A96C45'
    )
  )

  rounded(-65, 5, 130, 44, 7, '#C58959')

  if (!opened) {
    // Closed lid
    X.fillStyle = gradient(
      -75, -55, 150, 50,
      '#FFE9A8',
      '#E5AD50'
    )

    X.beginPath()
    X.moveTo(-75, -5)
    X.lineTo(-75, -25)
    X.quadraticCurveTo(-75, -58, -40, -58)
    X.lineTo(40, -58)
    X.quadraticCurveTo(75, -58, 75, -25)
    X.lineTo(75, -5)
    X.closePath()
    X.fill()

    rounded(-75, -12, 150, 13, 5, '#F3C96B')
  } else {
    // Open lid
    rounded(-75, -75, 150, 58, 12, '#DCA650')
    rounded(-63, -65, 126, 38, 8, '#FFE7A3')

    // Treasure inside
    rounded(-70, -17, 140, 27, 9, '#805035')

    for (let i = 0; i < 5; i++) {
      gem(
        -48 + i * 24,
        -20 - (i % 2) * 12,
        16,
        CANDY_COLOURS[i]
      )
    }
  }

  // Gold straps
  rounded(-57, -5, 15, 65, 4, '#F5D47E')
  rounded(42, -5, 15, 65, 4, '#F5D47E')

  // Golden lock
  rounded(-17, -10, 34, 34, 8, '#FFE39A')

  circle(0, 1, 5, '#986536')
  rounded(-2, 1, 4, 10, 2, '#986536')

  // Highlights
  rounded(-48, 48, 96, 3, 2, '#FFFFFF44')

  X.restore()
}

// ==========================================
// QUESTION GENERATOR
// ==========================================

function makeQuestion(stage, diff) {
  const easy = diff === 'slow'
  const hard = diff === 'fast'

  let question = ''
  let answer = 0
  let visualCount = 0
  let instruction = ''
  let a, b

  // WORLD 1: VISUAL CANDY COUNTING
  if (stage === 0) {
    if (hard) {
      a = rand(3, 5)
      b = rand(2, 4)

      answer = a * b
      visualCount = answer

      question = `${a} groups of ${b} candies`
      instruction = 'How many candies are there altogether?'
    } else {
      answer = easy
        ? rand(3, 8)
        : rand(6, 12)

      visualCount = answer

      question = 'Count the candies!'
      instruction = 'Choose the total number of candies.'
    }
  }

  // WORLD 2: MATH EQUATIONS
  else if (stage === 1) {
    a = easy ? rand(1, 9) : rand(5, 20)
    b = easy ? rand(1, 9) : rand(1, 15)

    if (hard) {
      a = rand(2, 12)
      b = rand(2, 12)

      answer = a * b
      question = `${a} × ${b} = ?`
    } else if (!easy && Math.random() < 0.5) {
      if (b > a) {
        ;[a, b] = [b, a]
      }

      answer = a - b
      question = `${a} − ${b} = ?`
    } else {
      answer = a + b
      question = `${a} + ${b} = ?`
    }

    instruction = 'Solve the equation to earn a gem.'
  }

  // WORLD 3: MISSING NUMBERS
  else if (stage === 2) {
    a = easy ? rand(1, 9) : rand(5, 20)
    b = easy ? rand(1, 9) : rand(5, 20)

    if (hard) {
      a = rand(2, 12)
      b = rand(2, 12)

      answer = b
      question = `${a} × ? = ${a * b}`
    } else {
      answer = b
      question = `${a} + ? = ${a + b}`
    }

    instruction = 'Find the missing number.'
  }

  // WORLD 4: NUMBER PATTERNS
  else {
    const start = rand(1, 8)

    const step = easy
      ? rand(1, 2)
      : hard
        ? rand(5, 12)
        : rand(2, 5)

    const numbers = [
      start,
      start + step,
      start + step * 2
    ]

    answer = start + step * 3

    question = `${numbers.join('  •  ')}  •  ?`
    instruction = 'What number comes next?'
  }

  const count = hard ? 4 : 3
  const options = new Set([answer])

  while (options.size < count) {
    const wrong = answer + rand(-7, 7)

    if (wrong >= 0 && wrong !== answer) {
      options.add(wrong)
    }
  }

  return {
    question,
    answer,
    visualCount,
    instruction,
    options: shuffle([...options])
  }
}

// ==========================================
// GAME STATE
// ==========================================

let total = 12
let completed = 0
let stage = 0
let streak = 0

let question = null
let cards = []
let collectedGems = []

let phase = 'intro'
let feedback = ''
let feedbackColour = '#65447F'

let time = 0
let celebration = 0
let chestOpened = false

let wrongAnswers = new Set()
let flyingGems = []

const NEXT = {
  x: 330,
  y: 478,
  w: 300,
  h: 52
}

const START = {
  x: 320,
  y: 465,
  w: 320,
  h: 60
}

const TREASURE = {
  x: 330,
  y: 185,
  w: 300,
  h: 210
}

function world() {
  return WORLDS[stage]
}

function inside(x, y, box) {
  return (
    x >= box.x &&
    x <= box.x + box.w &&
    y >= box.y &&
    y <= box.y + box.h
  )
}

// ==========================================
// BUTTON
// ==========================================

function button(box, title, accent) {
  const hover = inside(M.sx, M.sy, box)

  panel(
    box.x,
    box.y,
    box.w,
    box.h,
    17,
    hover ? '#FFFFFF' : accent,
    hover ? '#F8F0FC' : accent,
    '#FFFFFF'
  )

  label(
    title,
    box.x + box.w / 2,
    box.y + box.h / 2,
    17,
    hover ? world().dark : '#FFFFFF',
    700
  )
}

// ==========================================
// GENERATE NEXT CHALLENGE
// ==========================================

function nextQuestion() {
  stage = Math.min(
    3,
    Math.floor(completed * 4 / total)
  )

  question = makeQuestion(stage, G.diff)

  wrongAnswers = new Set()

  phase = 'answer'
  feedback = world().subtitle
  feedbackColour = world().dark

  const count = question.options.length
  const gap = 18

  const width = Math.min(
    205,
    (780 - gap * (count - 1)) / count
  )

  const start =
    (W - (width * count + gap * (count - 1))) / 2

  cards = question.options.map((value, i) => ({
    value,
    x: start + i * (width + gap),
    y: 335,
    w: width,
    h: 112
  }))
}

// ==========================================
// BACKGROUND
// ==========================================

function background(t) {
  const theme = world()

  X.save()

  const bg = X.createLinearGradient(
    0, 0, W, H
  )

  bg.addColorStop(0, theme.colours[0])
  bg.addColorStop(0.5, theme.colours[1])
  bg.addColorStop(1, theme.colours[2])

  X.fillStyle = bg
  X.fillRect(0, 0, W, H)

  // Modern abstract decorations
  circle(-70, 470, 240, '#FFFFFF24')
  circle(W + 20, 30, 220, '#FFFFFF30')
  circle(W - 100, H + 90, 250, '#FFFFFF24')

  X.fillStyle = '#FFFFFF25'

  X.beginPath()
  X.moveTo(0, 440)

  X.bezierCurveTo(
    250, 320,
    650, 650,
    W, 420
  )

  X.lineTo(W, H)
  X.lineTo(0, H)
  X.closePath()
  X.fill()

  // Subtle sparkles
  for (let i = 0; i < 20; i++) {
    const x = (i * 173 + 30) % W
    const y = (i * 97 + 35) % H

    const size =
      3 + Math.sin(t * 0.8 + i) * 1.5

    sparkle(x, y, size, '#FFFFFF88')
  }

  X.restore()
}

// ==========================================
// ADVENTURE PROGRESS HEADER
// ==========================================

function drawProgress() {
  panel(110, 85, 740, 65, 17)

  // World name
  label(
    `${world().icon}  ${world().name}`,
    255, 104, 18,
    world().dark, 700
  )

  label(
    `${completed} / ${total} GEMS`,
    755, 104, 14,
    world().dark
  )

  rounded(
    135, 128, 690, 7, 4,
    '#E8DDEB'
  )

  if (completed > 0) {
    rounded(
      135,
      128,
      690 * completed / total,
      7,
      4,
      world().accent
    )
  }

  // Adventure world indicators
  for (let i = 0; i < 4; i++) {
    const x = 390 + i * 58

    circle(
      x, 104, 13,
      i <= stage
        ? WORLDS[i].accent
        : '#E8DFEA'
    )

    label(
      i < stage ? '✓' : i + 1,
      x, 104, 12,
      i <= stage ? '#FFFFFF' : '#A697AE',
      700
    )
  }
}

// ==========================================
// COLLECTION BAR
// ==========================================

function drawCollection() {
  panel(110, 550, 740, 34, 12)

  label(
    'GEM COLLECTION',
    188, 567, 11,
    world().dark
  )

  const gap = 27
  const start =
    W / 2 - (total - 1) * gap / 2 + 20

  for (let i = 0; i < total; i++) {
    gem(
      start + i * gap,
      567,
      9,
      collectedGems[i] || '#DCCDE6',
      i < collectedGems.length
    )
  }

  label(
    `${completed}/${total}`,
    805, 567, 13,
    world().dark, 700
  )
}

// ==========================================
// INTRO SCREEN
// ==========================================

function drawIntro() {
  panel(170, 95, 620, 445, 28)

  label(
    'YOUR MAGICAL ADVENTURE',
    W / 2, 128, 14,
    '#B27BA7'
  )

  label(
    'Candy Kingdom Adventure',
    W / 2, 165, 31,
    '#76466F', 700
  )

  chest(W / 2, 260, 1.05)

  sparkle(365, 215, 13, '#EBC26A')
  sparkle(595, 230, 10, '#EBC26A')
  sparkle(380, 295, 8, '#EBC26A')

  label(
    'Collect magical gems across four worlds.',
    W / 2, 355, 17,
    '#76466F'
  )

  label(
    'Solve puzzles and unlock the royal treasure!',
    W / 2, 385, 16,
    '#94748F'
  )

  for (let i = 0; i < 4; i++) {
    gem(
      390 + i * 60,
      425,
      17,
      WORLDS[i].gem
    )
  }

  button(START, 'START ADVENTURE  →', '#C477A4')
}

// ==========================================
// QUESTION PANEL
// ==========================================

function drawQuestion() {
  panel(160, 165, 640, 150, 22)

  label(
    `CHALLENGE ${Math.min(completed + (phase === 'answer' ? 1 : 0), total)} OF ${total}`,
    W / 2, 185, 12,
    world().accent, 700
  )

  if (question.visualCount > 0) {
    label(
      question.question,
      W / 2, 212, 23,
      world().dark, 700
    )

    const count = question.visualCount
    const columns = Math.min(count, 10)

    const rows = Math.ceil(count / columns)
    const size = count > 10 ? 11 : 15
    const gap = count > 10 ? 45 : 49

    for (let i = 0; i < count; i++) {
      const row = Math.floor(i / columns)
      const col = i % columns

      const rowCount = Math.min(
        columns,
        count - row * columns
      )

      const start =
        W / 2 - (rowCount - 1) * gap / 2

      candy(
        start + col * gap,
        rows === 1
          ? 255
          : 242 + row * 32,
        size,
        CANDY_COLOURS[i % CANDY_COLOURS.length]
      )
    }
  } else {
    label(
      question.question,
      W / 2, 247,
      stage === 3 ? 32 : 39,
      world().dark, 700
    )
  }

  label(
    question.instruction,
    W / 2, 299, 13,
    '#7D6D85'
  )
}

// ==========================================
// ANSWER CARDS
// ==========================================

function drawAnswers() {
  cards.forEach((card, i) => {
    const hover = inside(M.sx, M.sy, card)

    const correct =
      phase === 'next' &&
      card.value === question.answer

    const wrong = wrongAnswers.has(card.value)

    let a = ANSWER_COLOURS[i][0]
    let b = ANSWER_COLOURS[i][1]
    let border = '#FFFFFF'
    let colour = world().dark

    if (hover && phase === 'answer') {
      border = world().accent
    }

    if (wrong) {
      a = '#FFF8F4'
      b = '#FBDDD6'
      border = '#D99D91'
      colour = '#A65D50'
    }

    if (correct) {
      a = '#F4FFF9'
      b = '#CDEEDC'
      border = '#66B991'
      colour = '#28795A'
    }

    panel(
      card.x,
      card.y,
      card.w,
      card.h,
      18,
      a, b, border
    )

    const cx = card.x + card.w / 2

    label(
      card.value,
      cx,
      card.y + 43,
      37,
      colour,
      700
    )

    label(
      correct
        ? 'GEM EARNED!'
        : wrong
          ? 'TRY AGAIN'
          : 'SELECT',
      cx,
      card.y + 85,
      11,
      colour,
      700
    )

    if (correct) {
      gem(
        card.x + card.w - 19,
        card.y + 19,
        11,
        world().gem
      )
    }
  })
}

// ==========================================
// FEEDBACK
// ==========================================

function drawFeedback() {
  if (phase === 'next') {
    label(
      feedback,
      W / 2, 462, 15,
      feedbackColour, 700
    )

    button(
      NEXT,
      completed >= total
        ? 'UNLOCK TREASURE  →'
        : Math.floor(completed * 4 / total) > stage
          ? 'ENTER NEXT WORLD  →'
          : 'NEXT CHALLENGE  →',
      world().accent
    )
  } else {
    panel(210, 475, 540, 45, 14)

    label(
      feedback,
      W / 2, 497, 14,
      feedbackColour
    )
  }
}

// ==========================================
// FLYING GEM ANIMATION
// ==========================================

function drawFlyingGems() {
  for (const item of flyingGems) {
    const p = Math.min(1, item.progress)

    const x =
      item.x + (item.tx - item.x) * p

    const y =
      item.y + (item.ty - item.y) * p
      - Math.sin(p * Math.PI) * 65

    gem(
      x,
      y,
      15 - p * 5,
      item.colour
    )

    sparkle(
      x - 18, y - 10,
      5, '#FFFFFF'
    )
  }
}

// ==========================================
// COMBO CELEBRATION
// ==========================================

function drawCombo() {
  if (celebration <= 0) return

  X.save()

  X.globalAlpha = Math.min(
    1,
    celebration * 2
  )

  panel(
    335, 152, 290, 34,
    13,
    '#FFF4CC',
    '#FFE3A0',
    '#FFFFFF'
  )

  label(
    streak >= 5
      ? `★ MAGICAL STREAK ×${streak} ★`
      : '★ COMBO BONUS! ★',
    W / 2, 169, 14,
    '#9D6B29', 700
  )

  X.restore()
}

// ==========================================
// TREASURE SCREEN
// ==========================================

function drawTreasure() {
  panel(180, 100, 600, 430, 28)

  label(
    chestOpened
      ? 'TREASURE UNLOCKED!'
      : 'THE ROYAL TREASURE',
    W / 2, 140, 29,
    '#A16A31', 700
  )

  label(
    chestOpened
      ? 'You are a Candy Kingdom champion!'
      : 'You collected every magical gem!',
    W / 2, 177, 16,
    '#89643D'
  )

  if (chestOpened) {
    const glow = X.createRadialGradient(
      W / 2, 280, 10,
      W / 2, 280, 140
    )

    glow.addColorStop(0, '#FFF2AACC')
    glow.addColorStop(1, '#FFF2AA00')

    X.fillStyle = glow
    X.fillRect(320, 140, 320, 280)

    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6

      const r =
        105 + Math.sin(time * 2 + i) * 8

      sparkle(
        W / 2 + Math.cos(angle) * r,
        280 + Math.sin(angle) * r,
        8,
        '#E9B84E'
      )
    }
  }

  chest(
    W / 2,
    285,
    1.45,
    chestOpened
  )

  if (!chestOpened) {
    label(
      'Click the treasure chest to open it.',
      W / 2, 410, 17,
      '#A16A31', 700
    )

    button(
      { x: 330, y: 450, w: 300, h: 52 },
      'OPEN TREASURE',
      '#C38A3E'
    )
  } else {
    label(
      `${total} MAGICAL GEMS COLLECTED`,
      W / 2, 410, 17,
      '#A16A31', 700
    )

    button(
      { x: 330, y: 450, w: 300, h: 52 },
      'VIEW MY RESULTS  →',
      '#C38A3E'
    )
  }
}

// ==========================================
// OPEN TREASURE
// ==========================================

function openTreasure() {
  if (chestOpened) return

  chestOpened = true

  confetti(W / 2, 270, 80)

  burst(
    W / 2,
    270,
    '#FFD978',
    45
  )

  ring(
    W / 2,
    270,
    110,
    '#FFE7A0'
  )

  sfx(880, 0.25, 'triangle')
}

// ==========================================
// MAIN GAME
// ==========================================

const math = {
  untimed: true,
  goal: 200,
  trail: '#D69BCB',

  init() {
    total =
      G.diff === 'slow'
        ? 10
        : G.diff === 'fast'
          ? 16
          : 12

    this.goal = total * 20

    completed = 0
    stage = 0
    streak = 0

    time = 0
    celebration = 0

    question = null
    cards = []
    collectedGems = []
    flyingGems = []

    wrongAnswers = new Set()

    chestOpened = false

    phase = 'intro'

    feedback = ''
    feedbackColour = '#65447F'

    G.score = 0
  },

  update(dt) {
    time += dt

    celebration = Math.max(
      0,
      celebration - dt
    )

    for (const item of flyingGems) {
      item.progress += dt * 1.8
    }

    flyingGems = flyingGems.filter(
      item => item.progress < 1
    )
  },

  click(x, y) {

    // INTRO
    if (phase === 'intro') {
      G.clicks = Math.max(0, G.clicks - 1)

      if (inside(x, y, START)) {
        nextQuestion()
        sfx(660, 0.15, 'triangle')
      }

      return
    }

    // TREASURE SCREEN
    if (phase === 'treasure') {
      G.clicks = Math.max(0, G.clicks - 1)

      const action = {
        x: 330,
        y: 450,
        w: 300,
        h: 52
      }

      if (!chestOpened) {
        if (
          inside(x, y, TREASURE) ||
          inside(x, y, action)
        ) {
          openTreasure()
        }
      } else if (inside(x, y, action)) {
        finishGame()
      }

      return
    }

    // NEXT CHALLENGE
    if (phase === 'next') {
      G.clicks = Math.max(0, G.clicks - 1)

      if (inside(x, y, NEXT)) {
        if (completed >= total) {
          stage = 3
          phase = 'treasure'
        } else {
          const previousStage = stage

          nextQuestion()

          if (stage !== previousStage) {
            confetti(W / 2, 180, 30)
            sfx(720, 0.2, 'triangle')
          }
        }
      }

      return
    }

    // ANSWER SELECTION
    const card = cards.find(
      c => inside(x, y, c)
    )

    if (!card) {
      G.combo = 0
      streak = 0
      return
    }

    const cx = card.x + card.w / 2
    const cy = card.y + card.h / 2

    // CORRECT ANSWER
    if (card.value === question.answer) {
      G.hits++

      streak++

      let points =
        20 + Math.min(streak - 1, 5) * 5

      // Combo bonus
      if (streak % 3 === 0) {
        points += 15
        celebration = 2.5
      }

      if (streak % 5 === 0) {
        points += 25
        celebration = 3

        confetti(W / 2, 200, 50)
      }

      add(points, cx, cy)

      completed++

      const colour = world().gem

      collectedGems.push(colour)

      // Gem flies into collection bar
      const gap = 27

      const start =
        W / 2 - (total - 1) * gap / 2 + 20

      flyingGems.push({
        x: cx,
        y: cy,
        tx: start + (completed - 1) * gap,
        ty: 567,
        colour,
        progress: 0
      })

      feedback =
        streak % 5 === 0
          ? `Amazing! ${streak} correct in a row!`
          : streak % 3 === 0
            ? 'Combo bonus! Keep going!'
            : 'Wonderful! You earned a magical gem!'

      feedbackColour = '#28795A'

      phase = 'next'

      burst(cx, cy, colour, 22)
      confetti(cx, cy, 22)
      ring(cx, cy, 55, '#FFFFFF')

      sfx(880, 0.22, 'triangle')
    }

    // WRONG ANSWER
    else {
      wrongAnswers.add(card.value)

      streak = 0
      G.combo = 0

      feedback =
        'Almost there! Take your time and try again.'

      feedbackColour = '#A65D50'

      burst(cx, cy, '#E9B0A6', 8)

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

    if (phase === 'treasure') {
      drawTreasure()
      return
    }

    drawProgress()
    drawQuestion()
    drawAnswers()
    drawFeedback()
    drawCollection()
    drawFlyingGems()
    drawCombo()
  }
}

export default math
