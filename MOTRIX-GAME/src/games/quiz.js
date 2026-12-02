
import {
  X, W, H, M, G,
  add, burst, confetti, ring, sfx, finishGame
} from '../engine/engine'

// ==========================================
// SHARED DRAWING HELPERS
// ==========================================

export function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export function shuffle(array) {
  const result = [...array]

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))

    ;[result[i], result[j]] = [result[j], result[i]]
  }

  return result
}

export function circle(x, y, r, colour) {
  X.save()
  X.fillStyle = colour
  X.beginPath()
  X.arc(x, y, r, 0, Math.PI * 2)
  X.fill()
  X.restore()
}

export function rounded(x, y, w, h, r, colour) {
  X.save()
  X.fillStyle = colour
  X.beginPath()
  X.roundRect(x, y, w, h, r)
  X.fill()
  X.restore()
}

export function text(
  value,
  x,
  y,
  size = 20,
  colour = '#65467C'
) {
  X.save()

  X.font = `bold ${size}px "Trebuchet MS", "Segoe UI Emoji", sans-serif`
  X.textAlign = 'center'
  X.textBaseline = 'middle'
  X.fillStyle = colour

  X.fillText(String(value), x, y)

  X.restore()
}

// ==========================================
// PREMIUM UI PANEL
// ==========================================

function panel(
  x, y, w, h,
  radius = 18,
  top = '#FFFFFF',
  bottom = '#F9F5FC',
  border = '#FFFFFF'
) {
  X.save()

  const gradient = X.createLinearGradient(
    x, y, x, y + h
  )

  gradient.addColorStop(0, top)
  gradient.addColorStop(1, bottom)

  X.shadowColor = 'rgba(78, 48, 110, 0.12)'
  X.shadowBlur = 14
  X.shadowOffsetY = 5

  X.fillStyle = gradient

  X.beginPath()
  X.roundRect(x, y, w, h, radius)
  X.fill()

  X.shadowBlur = 0
  X.shadowOffsetY = 0

  X.strokeStyle = border
  X.lineWidth = 1.5
  X.stroke()

  X.restore()
}

// ==========================================
// MODERN PASTEL BACKGROUND
// ==========================================

function candyBackground(t) {
  X.save()

  const gradient = X.createLinearGradient(
    0, 0, W, H
  )

  gradient.addColorStop(0, '#D5C3F5')
  gradient.addColorStop(0.35, '#F9D5E8')
  gradient.addColorStop(0.65, '#FFE5CD')
  gradient.addColorStop(1, '#BCE5DC')

  X.fillStyle = gradient
  X.fillRect(0, 0, W, H)

  function orb(x, y, radius, colour) {
    const glow = X.createRadialGradient(
      x, y, 0,
      x, y, radius
    )

    glow.addColorStop(0, colour + 'AA')
    glow.addColorStop(0.5, colour + '44')
    glow.addColorStop(1, colour + '00')

    X.fillStyle = glow

    X.fillRect(
      x - radius,
      y - radius,
      radius * 2,
      radius * 2
    )
  }

  orb(80, 100, 340, '#B79BEF')
  orb(850, 80, 320, '#FFC49F')
  orb(790, 550, 350, '#86D8CA')
  orb(100, 530, 300, '#F3A6CE')

  // Minimal abstract circles

  circle(-70, 480, 230, '#FFFFFF20')
  circle(960, 40, 180, '#FFFFFF30')
  circle(920, 630, 220, '#FFFFFF22')

  // Decorative wave

  X.fillStyle = '#FFFFFF25'

  X.beginPath()
  X.moveTo(0, 440)

  X.bezierCurveTo(
    250, 300,
    650, 650,
    W, 420
  )

  X.lineTo(W, H)
  X.lineTo(0, H)
  X.closePath()
  X.fill()

  // Elegant curved line

  X.strokeStyle = '#FFFFFF66'
  X.lineWidth = 2

  X.beginPath()
  X.moveTo(0, 490)

  X.bezierCurveTo(
    280, 350,
    650, 690,
    W, 470
  )

  X.stroke()

  // Small subtle sparkles

  for (let i = 0; i < 18; i++) {
    const x = (i * 157 + 35) % W

    const y =
      (i * 93 + 20) % H +
      Math.sin(t * 0.5 + i) * 5

    X.globalAlpha =
      0.35 + Math.sin(t + i) * 0.15

    circle(x, y, 2 + i % 3, '#FFFFFF')
  }

  X.globalAlpha = 1
  X.restore()
}

// ==========================================
// MATH QUESTION GENERATOR
// ==========================================

function mathQuestion(diff) {
  let a
  let b
  let answer
  let question

  // EASY

  if (diff === 'slow') {
    a = rand(1, 9)
    b = rand(1, 9)

    answer = a + b
    question = `${a} + ${b} = ?`
  }

  // NORMAL

  else if (diff === 'medium') {
    a = rand(5, 20)
    b = rand(1, 15)

    if (Math.random() < 0.5) {
      answer = a + b
      question = `${a} + ${b} = ?`
    } else {
      if (b > a) {
        ;[a, b] = [b, a]
      }

      answer = a - b
      question = `${a} − ${b} = ?`
    }
  }

  // HARD

  else {
    const type = rand(1, 3)

    if (type === 1) {
      a = rand(2, 12)
      b = rand(2, 12)

      answer = a * b
      question = `${a} × ${b} = ?`
    }

    else if (type === 2) {
      b = rand(2, 12)
      answer = rand(2, 12)
      a = b * answer

      question = `${a} ÷ ${b} = ?`
    }

    else {
      a = rand(15, 50)
      b = rand(10, 40)

      answer = a + b
      question = `${a} + ${b} = ?`
    }
  }

  const count = diff === 'fast' ? 4 : 3
  const choices = new Set([answer])

  while (choices.size < count) {
    const wrong = answer + rand(-8, 8)

    if (wrong >= 0 && wrong !== answer) {
      choices.add(wrong)
    }
  }

  return {
    question,
    answer: String(answer),

    options: shuffle([...choices]).map(value => ({
      label: String(value),
      icon: '🍬'
    })),

    fact: `Excellent! The correct answer is ${answer}.`,
    reward: '🍬'
  }
}

// ==========================================
// SHARED QUIZ GAME ENGINE
// ==========================================

export function createQuizGame(config = {}) {
  const theme = {
    title: 'CANDY MATH KINGDOM',
    welcome: 'Ready? Choose the correct answer!',
    accent: '#A779CF',
    dark: '#65447F',
    soft: '#E8D9F5',
    reward: '🍬',
    questionSize: 38,
    answerSize: 38,
    question: mathQuestion,
    background: candyBackground,
    mascot: null,
    ...config
  }

  const isMath =
    theme.title === 'CANDY MATH KINGDOM'

  return {
    untimed: true,
    goal: 200,
    trail: theme.accent,

    // ======================================
    // INITIALISE GAME
    // ======================================

    init() {
      this.total =
        G.diff === 'slow'
          ? 10
          : G.diff === 'fast'
            ? 15
            : 12

      this.goal = this.total * 20

      this.completed = 0
      this.correctFirst = 0
      this.question = null
      this.cards = []
      this.feedback = theme.welcome
      this.feedbackColour = theme.dark
      this.phase = 'answer'
      this.wrongAnswers = new Set()
      this.rewards = []
      this.time = 0
      this.happy = false
      this.streak = 0

      G.score = 0

      this.nextQuestion()
    },

    // ======================================
    // NEXT QUESTION
    // ======================================

    nextQuestion() {
      this.question = theme.question(
        G.diff,
        this
      )

      this.wrongAnswers = new Set()
      this.phase = 'answer'
      this.happy = false

      const count = this.question.options.length

      const gap = 18

      const width = isMath
        ? Math.min(
            205,
            (760 - gap * (count - 1)) / count
          )
        : Math.min(
            240,
            (840 - gap * (count - 1)) / count
          )

      const totalWidth =
        width * count + gap * (count - 1)

      const start = (W - totalWidth) / 2

      this.cards = this.question.options.map(
        (option, i) => ({
          ...option,

          x: start + i * (width + gap),

          y: isMath ? 300 : 315,

          w: width,

          h: isMath ? 128 : 155
        })
      )
    },

    // ======================================
    // UPDATE
    // ======================================

    update(dt) {
      this.time += dt
    },

    // ======================================
    // CLICK INTERACTION
    // ======================================

    click(x, y) {

      // Continue / finish button

      if (this.phase === 'next') {
        G.clicks = Math.max(0, G.clicks - 1)

        const nextY = isMath ? 475 : 490
        const nextH = isMath ? 50 : 60

        const insideNext =
          x >= 330 &&
          x <= 630 &&
          y >= nextY &&
          y <= nextY + nextH

        if (insideNext) {
          if (this.completed >= this.total) {
            finishGame()
            return
          }

          this.feedback =
            'Choose the correct answer!'

          this.feedbackColour = theme.dark

          this.nextQuestion()
        }

        return
      }

      // Detect stationary answer cards

      const card = this.cards.find(c =>
        x >= c.x &&
        x <= c.x + c.w &&
        y >= c.y &&
        y <= c.y + c.h
      )

      if (!card) {
        G.combo = 0
        this.streak = 0
        return
      }

      const cx = card.x + card.w / 2
      const cy = card.y + card.h / 2

      // CORRECT ANSWER

      if (
        String(card.label) ===
        String(this.question.answer)
      ) {
        G.hits++

        if (this.wrongAnswers.size === 0) {
          this.correctFirst++
        }

        this.streak++

        const points =
          20 +
          Math.min(this.streak - 1, 5) * 5

        add(points, cx, cy)

        this.completed++

        this.rewards.push(
          this.question.reward || theme.reward
        )

        this.feedback = this.question.fact
        this.feedbackColour = '#27815E'

        this.phase = 'next'
        this.happy = true

        burst(cx, cy, theme.accent, 22)
        confetti(cx, cy, 30)
        ring(cx, cy, 55, '#FFFFFF')

        sfx(880, 0.22, 'triangle')
      }

      // WRONG ANSWER

      else {
        this.wrongAnswers.add(card.label)

        G.combo = 0
        this.streak = 0

        this.feedback =
          'Not quite! Take your time and try again.'

        this.feedbackColour = '#B76A55'

        burst(cx, cy, '#F4B6A6', 8)

        sfx(260, 0.15, 'sine')
      }
    },

    // ======================================
    // BACKGROUND
    // ======================================

    bg(t) {
      theme.background(t)
    },

    // ======================================
    // DRAW GAME INTERFACE
    // ======================================

    draw() {

      // ====================================
      // PROGRESS PANEL
      // ====================================

      const headerX = isMath ? 110 : 30
      const headerY = isMath ? 90 : 70
      const headerW = isMath ? 740 : 900
      const headerH = isMath ? 58 : 72

      panel(
        headerX,
        headerY,
        headerW,
        headerH,
        16
      )

      text(
        isMath ? 'YOUR PROGRESS' : theme.title,
        isMath ? 220 : 250,
        headerY + 18,
        isMath ? 15 : 23,
        theme.dark
      )

      text(
        `${this.completed} / ${this.total} completed`,
        isMath ? 745 : 730,
        headerY + 18,
        isMath ? 15 : 19,
        theme.dark
      )

      const progress =
        this.completed / this.total

      const barX = headerX + 24
      const barY = headerY + headerH - 19
      const barW = headerW - 48

      rounded(
        barX,
        barY,
        barW,
        8,
        4,
        theme.soft
      )

      if (progress > 0) {
        const fill = X.createLinearGradient(
          barX, 0,
          barX + barW, 0
        )

        fill.addColorStop(0, theme.accent)
        fill.addColorStop(1, '#E5A4CE')

        rounded(
          barX,
          barY,
          barW * progress,
          8,
          4,
          fill
        )
      }

      // ====================================
      // MASCOT
      // ====================================

      // Candy Math has no floating mascot.
      // Animal Discovery keeps its mascot.

      if (
        !isMath &&
        typeof theme.mascot === 'function'
      ) {
        theme.mascot(
          this.time,
          this.happy
        )
      }

      // ====================================
      // QUESTION PANEL
      // ====================================

      const questionX = isMath ? 180 : 220
      const questionY = isMath ? 165 : 158
      const questionW = isMath ? 600 : 650
      const questionH = isMath ? 115 : 135

      const questionCentre =
        questionX + questionW / 2

      panel(
        questionX,
        questionY,
        questionW,
        questionH,
        22
      )

      const questionNumber = Math.min(
        this.completed +
          (this.phase === 'answer' ? 1 : 0),
        this.total
      )

      text(
        `QUESTION ${questionNumber} OF ${this.total}`,
        questionCentre,
        questionY + 22,
        isMath ? 13 : 16,
        theme.accent
      )

      const questionText =
        String(this.question.question)

      const fontSize = isMath
        ? 38
        : questionText.length > 34
          ? 22
          : theme.questionSize

      text(
        questionText,
        questionCentre,
        questionY + (isMath ? 57 : 65),
        fontSize,
        theme.dark
      )

      text(
        isMath
          ? 'Choose the correct answer'
          : 'Move your cursor to an answer and click.',
        questionCentre,
        questionY + questionH - 19,
        isMath ? 13 : 15,
        '#81758E'
      )

      // ====================================
      // STATIONARY ANSWER CARDS
      // ====================================

      for (const card of this.cards) {
        const hovered =
          M.sx >= card.x &&
          M.sx <= card.x + card.w &&
          M.sy >= card.y &&
          M.sy <= card.y + card.h

        const correct =
          this.phase === 'next' &&
          String(card.label) ===
          String(this.question.answer)

        const wrong =
          this.wrongAnswers.has(card.label)

        let top = '#FFFFFF'
        let bottom = '#F8F3FC'
        let border = '#FFFFFF'
        let labelColour = theme.dark

        if (hovered && this.phase === 'answer') {
          top = '#FFFFFF'
          bottom = theme.soft
          border = theme.accent
        }

        if (wrong) {
          top = '#FFF7F4'
          bottom = '#FFE5DF'
          border = '#E5A79B'
          labelColour = '#B76A55'
        }

        if (correct) {
          top = '#F2FFF8'
          bottom = '#D8F4E5'
          border = '#70C69C'
          labelColour = '#27815E'
        }

        panel(
          card.x,
          card.y,
          card.w,
          card.h,
          20,
          top,
          bottom,
          border
        )

        const cx = card.x + card.w / 2

        // CANDY MATH ANSWERS

        if (isMath) {
          text(
            card.label,
            cx,
            card.y + 49,
            42,
            labelColour
          )

          text(
            correct
              ? 'CORRECT!'
              : wrong
                ? 'TRY AGAIN'
                : 'SELECT ANSWER',
            cx,
            card.y + 94,
            11,
            labelColour
          )
        }

        // ANIMAL DISCOVERY ANSWERS

        else {
          text(
            card.icon || theme.reward,
            cx,
            card.y + 52,
            47
          )

          text(
            card.label,
            cx,
            card.y + 115,
            theme.answerSize,
            labelColour
          )
        }

        // Small feedback indicator

        if (correct || wrong) {
          circle(
            card.x + card.w - 17,
            card.y + 17,
            10,
            correct
              ? '#70C69C'
              : '#E5A79B'
          )

          text(
            correct ? '✓' : '×',
            card.x + card.w - 17,
            card.y + 17,
            13,
            '#FFFFFF'
          )
        }
      }

      // ====================================
      // FEEDBACK & NEXT BUTTON
      // ====================================

      if (this.phase === 'next') {

        text(
          this.feedback,
          W / 2,
          isMath ? 451 : 482,
          isMath ? 15 : 17,
          this.feedbackColour
        )

        const nextY = isMath ? 475 : 490
        const nextH = isMath ? 50 : 60

        const hovered =
          M.sx >= 330 &&
          M.sx <= 630 &&
          M.sy >= nextY &&
          M.sy <= nextY + nextH

        const gradient = X.createLinearGradient(
          330, nextY,
          630, nextY + nextH
        )

        gradient.addColorStop(
          0,
          hovered ? '#9664C3' : theme.accent
        )

        gradient.addColorStop(
          1,
          hovered ? '#B67BCF' : '#C394DC'
        )

        X.save()

        X.shadowColor = '#79539B44'
        X.shadowBlur = 12
        X.shadowOffsetY = 4

        rounded(
          330,
          nextY,
          300,
          nextH,
          15,
          gradient
        )

        X.restore()

        text(
          this.completed >= this.total
            ? 'VIEW RESULTS  →'
            : 'NEXT QUESTION  →',
          W / 2,
          nextY + nextH / 2,
          isMath ? 17 : 19,
          '#FFFFFF'
        )
      }

      else {
        const feedbackX = isMath ? 220 : 190
        const feedbackY = isMath ? 455 : 490
        const feedbackW = isMath ? 520 : 580
        const feedbackH = isMath ? 44 : 52

        panel(
          feedbackX,
          feedbackY,
          feedbackW,
          feedbackH,
          14
        )

        text(
          this.feedback,
          W / 2,
          feedbackY + feedbackH / 2,
          isMath ? 15 : 18,
          this.feedbackColour
        )
      }

      // ====================================
      // REWARD COLLECTION
      // ====================================

      const collectionX = isMath ? 110 : 30
      const collectionY = isMath ? 548 : 558
      const collectionW = isMath ? 740 : 900
      const collectionH = isMath ? 34 : 34

      panel(
        collectionX,
        collectionY,
        collectionW,
        collectionH,
        13
      )

      text(
        'COLLECTION',
        isMath ? 180 : 100,
        collectionY + 17,
        11,
        theme.dark
      )

      if (isMath) {

        // Minimal collection indicators

        const gap = 26

        const start =
          W / 2 -
          ((this.total - 1) * gap) / 2

        for (let i = 0; i < this.total; i++) {
          const collected = i < this.completed

          const x = start + i * gap
          const y = collectionY + 17

          circle(
            x,
            y,
            8,
            collected
              ? '#C58DDB'
              : '#E9DFF1'
          )

          if (collected) {
            circle(
              x - 2,
              y - 2,
              2.5,
              '#FFFFFFAA'
            )
          }
        }
      }

      else {
        this.rewards.forEach((reward, i) => {
          text(
            reward,
            190 + i * 36,
            collectionY + 17,
            20
          )
        })
      }

      text(
        `${this.completed}/${this.total}`,
        isMath ? 805 : 875,
        collectionY + 17,
        13,
        theme.dark
      )
    }
  }
}

// ==========================================
// CANDY MATH KINGDOM
// ==========================================

const math = createQuizGame({
  title: 'CANDY MATH KINGDOM',

  welcome: 'Ready? Let’s solve some maths!',

  accent: '#A779CF',
  dark: '#65447F',
  soft: '#E8D9F5',

  reward: '🍬',

  questionSize: 38,
  answerSize: 42,

  question: mathQuestion,
  background: candyBackground,

  mascot: null
})

export default math
