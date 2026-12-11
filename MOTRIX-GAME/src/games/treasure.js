
import {
  X, W, H, M, G,
  add, burst, confetti, ring,
  sfx, finishGame, isMuted
} from '../engine/engine'

// ==================================================
// MOTRIX - LITTLE PET DAYCARE
// PROCEDURAL ANIMAL SOUND EDITION
// ==================================================

const C = {
  ink: '#354B43',
  muted: '#74867D',
  green: '#65977C',
  darkGreen: '#426D57',
  mint: '#E2F0E5',
  cream: '#FFF9F1',
  white: '#FFFFFF',
  pink: '#E8A6B8',
  blue: '#A4D5E5',
  gold: '#E9BF73',
  red: '#C86C72',
  border: '#DCE6DD',
  wood: '#DFC0A5'
}

const PETS = [
  {
    name: 'Milo',
    type: 'Puppy',
    fur: '#D7A779',
    light: '#F4DBBC',
    dark: '#AA7954',
    room: '#E1EEE4'
  },
  {
    name: 'Habuk',
    type: 'Kitten',
    fur: '#B8B1CB',
    light: '#EEE8F3',
    dark: '#9389AE',
    room: '#EEE5F3'
  },
  {
    name: 'Lily',
    type: 'Rabbit',
    fur: '#F1DDD0',
    light: '#FFF5EB',
    dark: '#D7ADAA',
    room: '#F4E6E3'
  },
  {
    name: 'Kacang',
    type: 'Hamster',
    fur: '#D9AD75',
    light: '#FFF0D2',
    dark: '#B98754',
    room: '#E8EDDA'
  }
]

const TOOLS = [
  {
    id: 'soap',
    name: 'Soap',
    instruction: 'Give your pet a bubble bath!',
    color: '#F3DDE7'
  },
  {
    id: 'shower',
    name: 'Shower',
    instruction: 'Wash away the bubbles!',
    color: '#DFEEF5'
  },
  {
    id: 'dryer',
    name: 'Dryer',
    instruction: 'Dry your pet’s fluffy fur!',
    color: '#F8E6D3'
  },
  {
    id: 'food',
    name: 'Food',
    instruction: 'Feed your hungry pet!',
    color: '#F6EBCD'
  },
  {
    id: 'brush',
    name: 'Brush',
    instruction: 'Brush your pet’s beautiful fur!',
    color: '#E7E1F3'
  },
  {
    id: 'bow',
    name: 'Bow',
    instruction: 'Give your pet a cute accessory!',
    color: '#F5DFE4'
  }
]

// ==================================================
// GAME STATE
// ==================================================

let settings
let petIndex
let step
let tasks
let shuffledTools = []
let message
let error
let clock
let effect
let effectTime
let buttons
let complete
let finished
let happiness
let dirt
let soapy
let wet
let fed
let groomed
let decorated

// ==================================================
// ANIMAL AUDIO SYSTEM
// NO MP3 OR EXTERNAL FILES REQUIRED
// ==================================================

let audioContext = null
let audioMaster = null
let animalTimer = 2
let soundBusyUntil = 0

const puppyAudio = new Audio('/sounds/puppy.mp3')
const kittenAudio = new Audio('/sounds/kitten.mp3')

puppyAudio.volume = 0.35
kittenAudio.volume = 0.45

puppyAudio.preload = 'auto'
kittenAudio.preload = 'auto'

puppyAudio.loop = false
kittenAudio.loop = false

function initAudio() {
  if (isMuted()) return false

  try {
    if (!audioContext) {
      const AudioClass =
        window.AudioContext ||
        window.webkitAudioContext

      if (!AudioClass) return false

      audioContext = new AudioClass()

      audioMaster = audioContext.createGain()
      audioMaster.gain.value = 0.45

      audioMaster.connect(
        audioContext.destination
      )
    }

    if (audioContext.state === 'suspended') {
      audioContext.resume().catch(() => {})
    }

    return true

  } catch {
    return false
  }
}

function stopAnimalSound() {
  // Stop real animal sounds

  puppyAudio.pause()
  puppyAudio.currentTime = 0

  kittenAudio.pause()
  kittenAudio.currentTime = 0

  // Stop generated sounds

  const ctx = audioContext

  if (audioMaster) {
    audioMaster.disconnect()
  }

  audioContext = null
  audioMaster = null
  soundBusyUntil = 0

  if (ctx && ctx.state !== 'closed') {
    ctx.close().catch(() => {})
  }
}

// ==================================================
// VOCAL SOUND GENERATOR
// ==================================================

function voice(
  frequencies,
  duration,
  delay = 0,
  volume = 0.15,
  type = 'triangle',
  formant = 1000
) {
  if (!audioContext || !audioMaster) return

  const ctx = audioContext
  const start = ctx.currentTime + delay
  const end = start + duration

  const osc = ctx.createOscillator()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()

  osc.type = type

  frequencies.forEach((freq, i) => {
    const t =
      start +
      duration * i /
      Math.max(1, frequencies.length - 1)

    if (i === 0) {
      osc.frequency.setValueAtTime(freq, t)
    } else {
      osc.frequency.exponentialRampToValueAtTime(
        freq, t
      )
    }
  })

  filter.type = 'lowpass'
  filter.frequency.value = formant
  filter.Q.value = 1.4

  gain.gain.setValueAtTime(0.001, start)

  gain.gain.exponentialRampToValueAtTime(
    volume,
    start + Math.min(0.04, duration / 3)
  )

  gain.gain.exponentialRampToValueAtTime(
    0.001, end
  )

  osc.connect(filter)
  filter.connect(gain)
  gain.connect(audioMaster)

  osc.start(start)
  osc.stop(end + 0.01)

  osc.onended = () => {
    osc.disconnect()
    filter.disconnect()
    gain.disconnect()
  }
}

// ==================================================
// NATURAL BREATH / WATER / TEXTURE SOUND
// ==================================================

function noiseSound(
  duration = 0.2,
  delay = 0,
  volume = 0.1,
  frequency = 1200
) {
  if (!audioContext || !audioMaster) return

  const ctx = audioContext
  const length = Math.max(
    1,
    Math.floor(ctx.sampleRate * duration)
  )

  const buffer = ctx.createBuffer(
    1, length, ctx.sampleRate
  )

  const data = buffer.getChannelData(0)

  let previous = 0

  for (let i = 0; i < length; i++) {
    const random = Math.random() * 2 - 1

    previous =
      previous * 0.65 + random * 0.35

    data[i] = previous
  }

  const source = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()

  source.buffer = buffer

  filter.type = 'bandpass'
  filter.frequency.value = frequency
  filter.Q.value = 0.7

  const start = ctx.currentTime + delay

  gain.gain.setValueAtTime(0.001, start)

  gain.gain.linearRampToValueAtTime(
    volume,
    start + duration * 0.2
  )

  gain.gain.exponentialRampToValueAtTime(
    0.001,
    start + duration
  )

  source.connect(filter)
  filter.connect(gain)
  gain.connect(audioMaster)

  source.start(start)
  source.stop(start + duration)

  source.onended = () => {
    source.disconnect()
    filter.disconnect()
    gain.disconnect()
  }
}

// ==================================================
// PUPPY BARK
// ==================================================
function puppySound() {
  if (isMuted()) return

  if (!puppyAudio.paused && !puppyAudio.ended) {
    return
  }

  puppyAudio.currentTime = 0

  puppyAudio.play().catch(() => {})
}

// ==================================================
// KITTEN MEOW
// ==================================================

function kittenSound() {
  if (isMuted()) return

  if (!kittenAudio.paused && !kittenAudio.ended) {
    return
  }

  kittenAudio.currentTime = 0

  kittenAudio.play().catch(() => {})
}
// ==================================================
// RABBIT SNIFFING
// ==================================================

function rabbitSound() {
  for (let i = 0; i < 3; i++) {
    noiseSound(
      0.13,
      i * 0.22,
      0.13,
      1500 + i * 150
    )
  }
}

// ==================================================
// HAMSTER SQUEAK
// ==================================================

function hamsterSound() {
  for (let i = 0; i < 3; i++) {
    voice(
      [1100, 1800, 1350, 900],
      0.14,
      i * 0.23,
      0.09,
      'sine',
      2400
    )
  }
}

// ==================================================
// PLAY CURRENT ANIMAL
// ==================================================

function playAnimalSound() {
  if (finished || isMuted()) return

  const pet = PETS[petIndex]

  if (!pet || !initAudio()) return

  if (audioContext.state !== 'running') {
    animalTimer = 1
    return
  }

  if (audioContext.currentTime < soundBusyUntil) {
    return
  }

  soundBusyUntil =
    audioContext.currentTime + 1.1

  switch (pet.type) {
    case 'Puppy':
      puppySound()
      break

    case 'Kitten':
      kittenSound()
      break

    case 'Rabbit':
      rabbitSound()
      break

    case 'Hamster':
      hamsterSound()
      break
  }

  animalTimer = 3 + Math.random() * 3
}

function updateAnimalSound(dt) {
  if (finished || isMuted()) return

  animalTimer -= dt

  if (animalTimer <= 0) {
    animalTimer = 1
    playAnimalSound()
  }
}

// ==================================================
// CARE TOOL SOUND EFFECTS
// ==================================================

function playCareSound(id) {
  if (isMuted() || !initAudio()) return

  if (audioContext.state !== 'running') return

  if (id === 'soap') {
    for (let i = 0; i < 5; i++) {
      voice(
        [450 + i * 130, 950 + i * 100],
        0.1,
        i * 0.11,
        0.06,
        'sine',
        2500
      )
    }
  }

  else if (id === 'shower') {
    noiseSound(
      0.85, 0,
      0.16, 2200
    )
  }

  else if (id === 'dryer') {
    noiseSound(
      0.8, 0,
      0.12, 450
    )
  }

  else if (id === 'food') {
    for (let i = 0; i < 4; i++) {
      noiseSound(
        0.12,
        i * 0.16,
        0.13,
        850
      )
    }
  }

  else if (id === 'brush') {
    for (let i = 0; i < 3; i++) {
      noiseSound(
        0.18,
        i * 0.24,
        0.09,
        1100
      )
    }
  }

  else if (id === 'bow') {
    voice(
      [650, 950, 1300],
      0.25, 0,
      0.08, 'sine'
    )
  }
}

// ==================================================
// DIFFICULTY
// ==================================================

function difficulty() {
  if (G.diff === 'slow' || G.diff === 'easy') {
    return {
      name: 'Easy',
      pets: 2,
      tasks: ['soap', 'shower', 'food'],
      guidance: true
    }
  }

  if (G.diff === 'fast' || G.diff === 'hard') {
    return {
      name: 'Hard',
      pets: 4,
      tasks: [
        'soap', 'shower',
        'dryer', 'brush', 'food'
      ],
      guidance: false
    }
  }

  return {
    name: 'Normal',
    pets: 3,
    tasks: [
      'soap', 'shower',
      'dryer', 'food'
    ],
    guidance: false
  }
}

// ==================================================
// DRAWING UTILITIES
// ==================================================

function round(x, y, w, h, r, fill, stroke) {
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
  X.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  X.fillStyle = fill
  X.fill()
}

function circle(x, y, r, fill) {
  oval(x, y, r, r, fill)
}

function line(points, color, width = 2) {
  X.beginPath()

  points.forEach(([x, y], i) => {
    if (i === 0) X.moveTo(x, y)
    else X.lineTo(x, y)
  })

  X.strokeStyle = color
  X.lineWidth = width
  X.lineCap = 'round'
  X.lineJoin = 'round'
  X.stroke()
}

function poly(points, fill) {
  X.beginPath()

  points.forEach(([x, y], i) => {
    if (i === 0) X.moveTo(x, y)
    else X.lineTo(x, y)
  })

  X.closePath()
  X.fillStyle = fill
  X.fill()
}

function text(
  value, x, y,
  size = 16,
  color = C.ink,
  weight = 600,
  align = 'center'
) {
  X.save()

  X.font =
    `${weight} ${size}px "Trebuchet MS", Arial, sans-serif`

  X.textAlign = align
  X.textBaseline = 'middle'
  X.fillStyle = color
  X.fillText(String(value), x, y)

  X.restore()
}

function panel(x, y, w, h, fill = C.white) {
  round(x, y + 3, w, h, 15, '#0000000D')
  round(x, y, w, h, 15, fill, C.border)
}

function inside(x, y, b) {
  return (
    x >= b.x &&
    x <= b.x + b.w &&
    y >= b.y &&
    y <= b.y + b.h
  )
}

function hover(b) {
  return inside(M.sx, M.sy, b)
}

function heart(x, y, s, color = C.pink) {
  X.save()
  X.translate(x, y)
  X.scale(s, s)

  X.beginPath()
  X.moveTo(0, 8)
  X.bezierCurveTo(-30, -10, -13, -28, 0, -14)
  X.bezierCurveTo(13, -28, 30, -10, 0, 8)
  X.fillStyle = color
  X.fill()

  X.restore()
}

function sparkle(x, y, r, color = C.gold) {
  poly([
    [x, y - r],
    [x + r * .25, y - r * .25],
    [x + r, y],
    [x + r * .25, y + r * .25],
    [x, y + r],
    [x - r * .25, y + r * .25],
    [x - r, y],
    [x - r * .25, y - r * .25]
  ], color)
}

function button(id, label, x, y, w, h) {
  const b = { id, x, y, w, h }

  round(x, y + 3, w, h, 10, C.darkGreen)

  round(
    x, y, w, h, 10,
    hover(b) ? C.darkGreen : C.green
  )

  text(
    label,
    x + w / 2,
    y + h / 2,
    15, C.white, 800
  )

  buttons.push(b)
}

// ==================================================
// SOAP
// ==================================================

function drawSoap(x, y, s) {
  X.save()
  X.translate(x, y)
  X.scale(s, s)

  round(-30, -10, 60, 38, 14, '#D88FA9')
  round(-30, -15, 60, 36, 14, '#F0B8CD')
  round(-21, -7, 42, 20, 9, '#F8D3E0')

  circle(-20, -25, 10, '#D4EDF5')
  circle(6, -30, 13, '#E3F4F8')
  circle(26, -19, 8, '#C4E4EF')
  circle(2, -34, 4, C.white)

  X.restore()
}

// ==================================================
// SHOWER
// ==================================================

function drawShower(x, y, s) {
  X.save()
  X.translate(x, y)
  X.scale(s, s)

  X.beginPath()
  X.moveTo(-22, 35)
  X.lineTo(-22, -13)
  X.quadraticCurveTo(-22, -40, 10, -29)

  X.strokeStyle = '#8BA9AD'
  X.lineWidth = 9
  X.lineCap = 'round'
  X.stroke()

  X.save()
  X.translate(12, -19)
  X.rotate(-.4)

  oval(0, 0, 23, 10, '#9DBCC2')
  oval(0, 5, 21, 7, '#CDE1E4')

  X.restore()

  for (let i = 0; i < 4; i++) {
    line([
      [i * 11 - 3, -4],
      [i * 11 - 7, 14]
    ], '#79BFE0', 3)
  }

  X.restore()
}

// ==================================================
// DRYER
// ==================================================

function drawDryer(x, y, s) {
  X.save()
  X.translate(x, y)
  X.scale(s, s)

  round(-13, 8, 19, 35, 6, '#BB7D87')
  round(-30, -25, 52, 36, 14, '#E8A5B0')

  poly([
    [15, -22],
    [38, -17],
    [38, 3],
    [15, 9]
  ], '#D38D9A')

  circle(-16, -7, 10, '#F5CAD1')
  round(-12, 15, 9, 8, 3, C.white)

  line([[43, -12], [53, -12]], '#A4C9CF', 2)
  line([[43, 0], [57, 0]], '#A4C9CF', 2)

  X.restore()
}

// ==================================================
// FOOD
// ==================================================

function drawFood(x, y, s) {
  X.save()
  X.translate(x, y)
  X.scale(s, s)

  oval(0, 24, 36, 7, '#00000012')

  poly([
    [-35, -5],
    [35, -5],
    [26, 24],
    [-26, 24]
  ], '#D5A458')

  oval(0, -5, 35, 12, '#A77C4C')

  for (let i = 0; i < 8; i++) {
    circle(
      -24 + i % 4 * 16,
      -9 - Math.floor(i / 4) * 8,
      8,
      i % 2 ? '#C18A53' : '#B77C45'
    )
  }

  circle(0, 11, 5, '#FFF0C6')
  circle(-7, 4, 3, '#FFF0C6')
  circle(0, 2, 3, '#FFF0C6')
  circle(7, 4, 3, '#FFF0C6')

  X.restore()
}

// ==================================================
// BRUSH
// ==================================================

function drawBrush(x, y, s) {
  X.save()
  X.translate(x, y)
  X.scale(s, s)
  X.rotate(-.45)

  round(-8, 0, 16, 43, 7, '#A58DC3')
  round(-25, -36, 50, 49, 14, '#C7B4DE')
  round(-19, -30, 38, 37, 10, '#E9DDF4')

  for (let i = 0; i < 12; i++) {
    circle(
      -12 + i % 3 * 12,
      -23 + Math.floor(i / 3) * 9,
      2.5,
      '#9D88BA'
    )
  }

  X.restore()
}

// ==================================================
// BOW
// ==================================================

function drawBow(x, y, s) {
  X.save()
  X.translate(x, y)
  X.scale(s, s)

  poly([
    [0, 0],
    [-30, -20],
    [-30, 20]
  ], '#E5A0B5')

  poly([
    [0, 0],
    [30, -20],
    [30, 20]
  ], '#E5A0B5')

  circle(0, 0, 10, '#C97F98')

  X.restore()
}

function drawTool(id, x, y, s = 1) {
  if (id === 'soap') drawSoap(x, y, s)
  else if (id === 'shower') drawShower(x, y, s)
  else if (id === 'dryer') drawDryer(x, y, s)
  else if (id === 'food') drawFood(x, y, s)
  else if (id === 'brush') drawBrush(x, y, s)
  else drawBow(x, y, s)
}

// ==================================================
// PET ILLUSTRATION
// ==================================================

function drawPet(x, y, s = 1) {
  const pet = PETS[petIndex]
  const happy = complete || happiness >= 75

  X.save()

  X.translate(
    x,
    y + Math.sin(clock * 2) * 2
  )

  X.scale(s, s)

  oval(0, 106, 100, 13, '#00000012')

  // Animated tail

  X.save()
  X.translate(58, 54)

  X.rotate(
    Math.sin(clock * (happy ? 7 : 2)) * .18
  )

  if (pet.type === 'Rabbit') {
    circle(15, 0, 23, pet.light)
  }

  else if (pet.type === 'Hamster') {
    circle(10, 10, 9, pet.dark)
  }

  else {
    X.beginPath()
    X.moveTo(0, 0)
    X.quadraticCurveTo(70, -20, 53, -65)

    X.strokeStyle = pet.fur
    X.lineWidth = 23
    X.lineCap = 'round'
    X.stroke()
  }

  X.restore()

  // Body

  oval(0, 49, 67, 58, pet.fur)
  oval(0, 58, 40, 42, pet.light)

  oval(-43, 94, 29, 17, pet.light)
  oval(43, 94, 29, 17, pet.light)

  // Puppy ears

  if (pet.type === 'Puppy') {
    X.save()
    X.translate(-65, -40)
    X.rotate(.28)
    oval(0, 0, 28, 54, pet.dark)
    X.restore()

    X.save()
    X.translate(65, -40)
    X.rotate(-.28)
    oval(0, 0, 28, 54, pet.dark)
    X.restore()
  }

  // Kitten ears

  else if (pet.type === 'Kitten') {
    poly([
      [-67, -52],
      [-72, -123],
      [-15, -84]
    ], pet.fur)

    poly([
      [67, -52],
      [72, -123],
      [15, -84]
    ], pet.fur)

    poly([
      [-59, -75],
      [-61, -106],
      [-34, -83]
    ], C.pink)

    poly([
      [59, -75],
      [61, -106],
      [34, -83]
    ], C.pink)
  }

  // Rabbit ears

  else if (pet.type === 'Rabbit') {
    X.save()
    X.translate(-32, -101)
    X.rotate(-.16)

    oval(0, -20, 20, 57, pet.fur)
    oval(0, -20, 10, 43, '#E7B6BE')

    X.restore()

    X.save()
    X.translate(32, -101)
    X.rotate(.16)

    oval(0, -20, 20, 57, pet.fur)
    oval(0, -20, 10, 43, '#E7B6BE')

    X.restore()
  }

  // Hamster ears

  else {
    circle(-56, -86, 25, pet.dark)
    circle(56, -86, 25, pet.dark)

    circle(-56, -86, 15, C.pink)
    circle(56, -86, 15, C.pink)
  }

  // Head

  oval(0, -38, 79, 69, pet.fur)
  oval(0, -11, 45, 32, pet.light)

  if (pet.type === 'Hamster') {
    oval(-48, -8, 29, 27, pet.light)
    oval(48, -8, 29, 27, pet.light)
  }

  // Eyes

  const blink = clock % 4.5 > 4.35

  if (happy || blink) {
    for (const px of [-31, 31]) {
      X.beginPath()
      X.moveTo(px - 10, -43)

      X.quadraticCurveTo(
        px, -59,
        px + 10, -43
      )

      X.strokeStyle = '#51453E'
      X.lineWidth = 4
      X.lineCap = 'round'
      X.stroke()
    }
  }

  else {
    for (const px of [-31, 31]) {
      oval(px, -44, 10, 14, '#51453E')
      circle(px + 3, -49, 3.5, C.white)
    }
  }

  // Nose

  oval(0, -21, 12, 8, '#62504A')

  // Mouth

  X.beginPath()
  X.moveTo(0, -13)
  X.lineTo(0, -5)
  X.quadraticCurveTo(-10, 8, -19, -3)

  X.moveTo(0, -5)
  X.quadraticCurveTo(10, 8, 19, -3)

  X.strokeStyle = '#62504A'
  X.lineWidth = 3
  X.stroke()

  // Animate mouth during animal sounds

  const speaking =
    audioContext &&
    audioContext.state === 'running' &&
    audioContext.currentTime < soundBusyUntil

  if (speaking) {
    const mouthSize =
      5 + Math.abs(Math.sin(clock * 15)) * 7

    oval(0, 8, 11, mouthSize, '#A86670')
    oval(0, 12, 6, 4, '#EBA7B3')
  }

  else if (happy) {
    oval(0, 8, 12, 9, '#A86670')
    oval(0, 12, 8, 5, '#EBA7B3')
  }

  // Rosy cheeks

  oval(-53, -19, 13, 7, '#E9A6A5')
  oval(53, -19, 13, 7, '#E9A6A5')

  // Whiskers

  if (pet.type !== 'Puppy') {
    for (let i = 0; i < 3; i++) {
      line([
        [-48, -10 + i * 7],
        [-83, -16 + i * 12]
      ], pet.dark, 1.5)

      line([
        [48, -10 + i * 7],
        [83, -16 + i * 12]
      ], pet.dark, 1.5)
    }
  }

  // Dirty fur

  if (dirt) {
    const spots = [
      [-49, -65],
      [45, -26],
      [-33, 43],
      [29, 65],
      [-51, 91]
    ]

    spots.forEach(([px, py], i) => {
      oval(px, py, 13, 8, '#9F795B')

      circle(
        px + 8,
        py - 7,
        4 + i % 3,
        '#B18B6D'
      )
    })
  }

  // Soap bubbles

  if (soapy) {
    for (let i = 0; i < 24; i++) {
      const px = -64 + (i * 37) % 130
      const py = 12 + (i * 29) % 80
      const r = 9 + i % 4 * 4

      circle(px, py, r, '#BFDDE8')
      circle(px, py - 1, r - 1.5, '#F4FCFF')
      circle(px - 3, py - 5, 3, C.white)
    }

    circle(-20, -100, 16, '#E8F8FC')
    circle(0, -107, 20, '#F4FCFF')
    circle(20, -100, 14, '#E8F8FC')
  }

  // Water droplets

  if (wet) {
    for (let i = 0; i < 8; i++) {
      const px = -55 + (i * 29) % 110
      const py = -70 + (i * 43) % 150

      poly([
        [px, py - 10],
        [px - 5, py],
        [px + 5, py]
      ], '#82C7E1')

      circle(px, py, 5, '#82C7E1')
    }
  }

  if (decorated || complete) {
    drawBow(0, 27, .65)
  }

  if (groomed) {
    sparkle(-72, -65, 8)
    sparkle(76, 25, 7)
  }

  X.restore()
}

// ==================================================
// DAYCARE ROOM
// ==================================================

function drawRoom() {
  const pet = PETS[petIndex]

  X.fillStyle = pet.room
  X.fillRect(0, 0, W, H)

  X.fillStyle = '#F6F1E8'
  X.fillRect(0, 0, W, 65)

  for (let i = 0; i < 12; i++) {
    round(
      i * 90, 65,
      2, 365, 1,
      '#FFFFFF50'
    )
  }

  X.fillStyle = C.wood
  X.fillRect(0, 430, W, H - 430)

  for (let i = 0; i < 10; i++) {
    line([
      [i * 110, 430],
      [i * 110 - 40, H]
    ], '#C9AA91', 1)
  }

  round(0, 422, W, 9, 0, '#C5AB93')
}

function drawWindow(x, y) {
  round(x, y, 105, 123, 38, '#C6D8CC')

  round(
    x + 6, y + 6,
    93, 111, 33,
    '#C4E4EE'
  )

  circle(x + 73, y + 31, 15, '#FFF1B9')

  oval(x + 33, y + 75, 27, 11, '#F5FCFF')
  oval(x + 49, y + 67, 18, 15, '#F5FCFF')

  line([
    [x + 52, y + 8],
    [x + 52, y + 115]
  ], C.white, 5)

  line([
    [x + 7, y + 63],
    [x + 98, y + 63]
  ], C.white, 5)

  round(x - 7, y + 117, 119, 9, 4, '#B6A28D')
}

function drawShelf(x, y) {
  round(x, y + 51, 108, 9, 4, '#C3A185')

  round(x + 12, y + 12, 22, 39, 6, '#E8A7BC')
  round(x + 17, y + 4, 12, 11, 3, '#D38BA6')
  round(x + 16, y + 25, 14, 12, 3, C.white)

  round(x + 45, y + 22, 24, 29, 5, '#A5C9B2')
  round(x + 48, y + 17, 18, 7, 3, '#80A98F')

  round(x + 79, y + 29, 21, 22, 5, '#EACD91')
}

// ==================================================
// HEADER
// ==================================================

function drawHeader() {
  panel(32, 72, 896, 62)

  text(
    'Little Pet Daycare',
    50, 93, 23,
    C.ink, 800, 'left'
  )

  text(
    `${settings.name} mode  /  Pet ${petIndex + 1} of ${settings.pets}`,
    50, 117, 12,
    C.muted, 600, 'left'
  )

  const start = 690

  for (let i = 0; i < settings.pets; i++) {
    const px = start + i * 58

    circle(
      px, 102, 20,
      i < petIndex
        ? C.mint
        : i === petIndex
          ? '#F7E3C2'
          : '#F0F2EF'
    )

    if (i < petIndex) {
      text('✓', px, 102, 20, C.green, 800)
    }

    else {
      text(i + 1, px, 102, 15, C.ink, 800)
    }
  }

  round(32, 142, 896, 6, 3, '#D6E2D7')

  const progress =
    (petIndex + step / tasks.length) /
    settings.pets

  if (progress > 0) {
    round(
      32, 142,
      896 * Math.min(1, progress),
      6, 3, C.green
    )
  }
}

// ==================================================
// CHECKLIST
// ==================================================

function drawChecklist() {
  const pet = PETS[petIndex]

  panel(32, 160, 250, 273, '#FFFDF8')

  text(
    pet.name,
    50, 182, 24,
    C.ink, 800, 'left'
  )

  text(
    `Your little ${pet.type.toLowerCase()}`,
    50, 207, 12,
    C.muted, 600, 'left'
  )

  heart(252, 191, .6)

  text(
    'Happiness',
    50, 237, 12,
    C.muted, 700, 'left'
  )

  text(
    `${happiness}%`,
    264, 237, 12,
    C.green, 800, 'right'
  )

  round(50, 250, 214, 10, 5, '#E5EDE4')

  if (happiness > 0) {
    round(
      50, 250,
      214 * happiness / 100,
      10, 5, C.green
    )
  }

  text(
    'CARE CHECKLIST',
    50, 279, 11,
    C.muted, 800, 'left'
  )

  tasks.forEach((id, i) => {
    const tool = TOOLS.find(t => t.id === id)
    const y = 292 + i * 26

    const done = i < step
    const active = i === step && !complete

    round(
      48, y, 218, 23, 6,
      done
        ? C.mint
        : active
          ? '#FAE8C9'
          : '#F3F3EF'
    )

    circle(
      61, y + 11.5, 7,
      done ? C.green : C.white
    )

    text(
      done ? '✓' : i + 1,
      61, y + 11.5, 9,
      done ? C.white : C.muted, 800
    )

    text(
      tool.name,
      76, y + 11.5, 12,
      C.ink, 700, 'left'
    )

    if (active) {
      text(
        'NOW',
        252, y + 11.5, 9,
        '#B78B43', 800, 'right'
      )
    }
  })
}

// ==================================================
// CARE STATION
// ==================================================

function drawStation() {
  const pet = PETS[petIndex]

  panel(298, 160, 630, 273, '#FFFDF8')

  X.save()

  X.beginPath()
  X.roundRect(308, 170, 610, 253, 11)
  X.clip()

  X.fillStyle = pet.room
  X.fillRect(308, 170, 610, 253)

  X.fillStyle = '#E8CEB6'
  X.fillRect(308, 371, 610, 52)

  drawWindow(328, 205)
  drawShelf(794, 231)

  oval(613, 394, 142, 22, '#D1B7A6')
  oval(613, 390, 140, 21, '#F6E9DB')

  drawPet(613, 312, .76)

  if (fed) {
    drawFood(745, 387, .65)
  }

  round(320, 180, 118, 25, 8, C.white)

  text(
    complete
      ? 'Happy pet!'
      : dirt
        ? 'Needs a bath'
        : soapy
          ? 'Soapy fur'
          : wet
            ? 'Wet fur'
            : 'Feeling good',

    379, 192.5, 11,
    C.darkGreen, 700
  )

  drawEffects()

  X.restore()

  if (complete) {
    button(
      'next',
      petIndex === settings.pets - 1
        ? 'View results'
        : 'Meet next pet',
      754, 386, 158, 29
    )
  }
}

// ==================================================
// ANIMATED CARE EFFECTS
// ==================================================

function drawEffects() {
  if (effectTime <= 0) return

  const p = 1 - effectTime / 1.1

  if (effect === 'soap') {
    for (let i = 0; i < 15; i++) {
      const px = 555 + i * 29 % 120
      const py = 350 - p * 120 - i % 4 * 12
      const r = 5 + i % 4 * 3

      circle(px, py, r, '#C2E5EF')
      circle(px - 2, py - 2, r * .65, '#F7FFFF')
    }
  }

  else if (effect === 'shower') {
    for (let i = 0; i < 18; i++) {
      const px = 550 + i * 31 % 130
      const py = 210 + (p * 190 + i * 17) % 170

      line([
        [px, py],
        [px - 4, py + 12]
      ], '#78BFE1', 3)
    }
  }

  else if (effect === 'dryer') {
    for (let i = 0; i < 7; i++) {
      const px = 720 - p * 120
      const py = 250 + i * 15

      line([
        [px, py],
        [px - 25, py + 4],
        [px - 45, py]
      ], '#FFFFFF', 3)
    }
  }

  else {
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3

      const px =
        613 + Math.cos(a) * (65 + p * 40)

      const py =
        295 + Math.sin(a) * 45 - p * 25

      if (effect === 'food') {
        heart(px, py, .5, C.pink)
      } else {
        sparkle(px, py, 7)
      }
    }
  }
}

// ==================================================
// TOOL CARDS
// ==================================================

function drawTools() {
  const current = tasks[step]

  const gap = 10
  const cardW = (896 - gap * 5) / 6

  shuffledTools.forEach((tool, i) => {
    const x = 32 + i * (cardW + gap)
    const y = 450

    const b = {
      id: tool.id,
      x,
      y,
      w: cardW,
      h: 100
    }

    const used =
      tasks.slice(0, step).includes(tool.id)

    const active =
      !complete &&
      current === tool.id &&
      settings.guidance

    round(
      x, y + 3,
      cardW, 100, 12,
      '#C8B6A5'
    )

    round(
      x, y, cardW, 100, 12,

      used
        ? C.mint
        : active
          ? '#FFF1D6'
          : hover(b) && !complete
            ? tool.color
            : C.white,

      active ? '#D9B46C' : C.border
    )

    drawTool(
      tool.id,
      x + cardW / 2,
      y + 36,
      .65
    )

    text(
      tool.name,
      x + cardW / 2,
      y + 72,
      13, C.ink, 800
    )

    text(
      used
        ? 'DONE ✓'
        : active
          ? 'USE THIS'
          : 'SELECT',

      x + cardW / 2,
      y + 89,
      9,
      used || active ? C.green : C.muted,
      800
    )

    if (!complete) {
      buttons.push(b)
    }
  })
}

// ==================================================
// FEEDBACK BAR
// ==================================================

function drawFeedback() {
  const w = 580
  const h = 30

  const x = (W - w) / 2
  const y = 562

  round(
    x, y, w, h, 10,
    error ? '#FBE4E3' : C.white
  )

  circle(
    x + 16,
    y + h / 2,
    4,
    error ? C.red : C.green
  )

  text(
    message,
    W / 2,
    y + h / 2,
    13,
    error ? C.red : C.darkGreen,
    700
  )
}

// ==================================================
// START PET
// ==================================================

function startPet() {
  stopAnimalSound()

  animalTimer = 1.5

  tasks = [...settings.tasks]

  shuffledTools = [...TOOLS]

  for (let i = shuffledTools.length - 1; i > 0; i--) {
    const j = Math.floor(
      Math.random() * (i + 1)
    )

    ;[shuffledTools[i], shuffledTools[j]] = [
      shuffledTools[j],
      shuffledTools[i]
    ]
  }

  step = 0
  happiness = 0

  dirt = true
  soapy = false
  wet = false
  fed = false
  groomed = false
  decorated = false

  complete = false
  effect = ''
  effectTime = 0
  error = false

  message =
    `${PETS[petIndex].name} needs your help! ${
      TOOLS.find(t => t.id === tasks[0]).instruction
    }`
}

// ==================================================
// USE CARE TOOL
// ==================================================

function useTool(id, x, y) {
  if (complete) return

  const required = tasks[step]

  if (id !== required) {
    error = true

    message =
      `Try the ${
        TOOLS.find(t => t.id === required)
          .name.toLowerCase()
      } first!`

    sfx(250, .12)

    return
  }

  error = false
  effect = id
  effectTime = 1.1

  // Play care tool audio

  playCareSound(id)

  if (id === 'soap') {
    dirt = false
    soapy = true
  }

  else if (id === 'shower') {
    dirt = false
    soapy = false
    wet = tasks.includes('dryer')
  }

  else if (id === 'dryer') {
    wet = false
  }

  else if (id === 'food') {
    fed = true

    // Happy reaction after feeding

    animalTimer = 0.8
  }

  else if (id === 'brush') {
    groomed = true
    animalTimer = 0.8
  }

  else if (id === 'bow') {
    decorated = true
  }

  G.hits++

  add(20, x, y)

  burst(613, 300, C.pink, 14)
  ring(613, 300, 45, C.white)

  sfx(
    750 + step * 100,
    .15,
    'triangle'
  )

  step++

  happiness = Math.round(
    step / tasks.length * 100
  )

  if (step >= tasks.length) {
    complete = true
    happiness = 100
    decorated = true

    add(30, 613, 300)

    confetti(613, 260, 45)

    sfx(1200, .35, 'triangle')

    // Happy animal reaction

    animalTimer = 0.5

    message =
      `Wonderful! ${PETS[petIndex].name} is clean, full and happy!`

    return
  }

  const next = TOOLS.find(
    t => t.id === tasks[step]
  )

  message =
    `Great job! ${next.instruction}`
}

// ==================================================
// MAIN GAME
// ==================================================

const treasure = {
  untimed: true,

  goal: 180,

  trail: '#E8A6B8',

  pname: 'LITTLE PET DAYCARE',

  hint: 'Choose the correct tools and care for your adorable pets!',

  init() {
    settings = difficulty()

    petIndex = 0
    clock = 0
    buttons = []
    finished = false

    this.goal =
      settings.pets *
      (settings.tasks.length * 20 + 30)

    startPet()

    initAudio()
  },

  update(dt) {
    clock += dt

    effectTime = Math.max(
      0,
      effectTime - dt
    )

    // Automatic animal sound throughout gameplay

    updateAnimalSound(dt)
  },

  stopAudio() {
    stopAnimalSound()
  },

  click(x, y) {
    if (finished) return

    // Enable browser audio through user interaction

    initAudio()

    const target = buttons.find(
      b => inside(x, y, b)
    )

    if (!target) {
      G.clicks = Math.max(
        0,
        G.clicks - 1
      )

      return
    }

    // NEXT ANIMAL

    if (target.id === 'next') {
      G.clicks = Math.max(
        0,
        G.clicks - 1
      )

      if (!complete) return

      stopAnimalSound()

      if (petIndex >= settings.pets - 1) {
        finished = true

        finishGame()
      }

      else {
        petIndex++

        startPet()

        buttons = []

        initAudio()

        animalTimer = 0.5

        sfx(700, .15, 'triangle')
      }

      return
    }

    if (complete || effectTime > .75) {
      G.clicks = Math.max(
        0,
        G.clicks - 1
      )

      return
    }

    useTool(
      target.id,
      target.x + target.w / 2,
      target.y + target.h / 2
    )
  },

  bg() {
    drawRoom()
  },

  draw() {
    X.save()

    buttons = []

    drawHeader()
    drawChecklist()
    drawStation()
    drawTools()
    drawFeedback()

    X.restore()
  }
}

export default treasure
