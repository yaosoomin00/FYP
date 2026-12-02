
import { X, W, H } from '../engine/engine'

import {
  createQuizGame,
  circle,
  rounded,
  text,
  shuffle
} from './quiz'

const ANIMALS = {
  Elephant: '🐘',
  Lion: '🦁',
  Giraffe: '🦒',
  Panda: '🐼',
  Monkey: '🐒',
  Tiger: '🐯',
  Zebra: '🦓',
  Penguin: '🐧',
  Dolphin: '🐬',
  Rabbit: '🐰',
  Turtle: '🐢',
  Frog: '🐸',
  Owl: '🦉',
  Butterfly: '🦋',
  Bee: '🐝',
  Crocodile: '🐊',
  Kangaroo: '🦘',
  Camel: '🐪',
  Shark: '🦈',
  Octopus: '🐙',
  Eagle: '🦅',
  Bear: '🐻',
  Koala: '🐨',
  Whale: '🐋'
}

// ==========================================
// EASY QUESTIONS
// ==========================================

const EASY = [
  ['Which animal has a long trunk?',
    'Elephant', ['Lion', 'Rabbit'],
    'Elephants use their trunks to drink and smell.'],

  ['Which animal has a very long neck?',
    'Giraffe', ['Panda', 'Tiger'],
    'Giraffes are the tallest living land animals.'],

  ['Which animal has black and white stripes?',
    'Zebra', ['Monkey', 'Lion'],
    'Every zebra has its own stripe pattern.'],

  ['Which animal has a large mane?',
    'Lion', ['Elephant', 'Rabbit'],
    'Adult male lions usually have a mane.'],

  ['Which animal loves eating bamboo?',
    'Panda', ['Tiger', 'Dolphin'],
    'Giant pandas spend many hours eating bamboo.'],

  ['Which animal has long ears?',
    'Rabbit', ['Frog', 'Turtle'],
    'Rabbits use their ears to detect sounds.'],

  ['Which animal carries a shell?',
    'Turtle', ['Monkey', 'Penguin'],
    'A turtle’s shell protects its body.'],

  ['Which animal has colourful wings?',
    'Butterfly', ['Elephant', 'Zebra'],
    'Butterflies have tiny scales on their wings.'],

  ['Which animal makes honey?',
    'Bee', ['Owl', 'Frog'],
    'Honeybees collect nectar to make honey.'],

  ['Which animal has orange and black stripes?',
    'Tiger', ['Panda', 'Giraffe'],
    'Tiger stripes help them blend into vegetation.'],

  ['Which animal carries its baby in a pouch?',
    'Kangaroo', ['Lion', 'Zebra'],
    'Baby kangaroos are called joeys.'],

  ['Which animal has eight arms?',
    'Octopus', ['Shark', 'Dolphin'],
    'Octopuses have eight flexible arms.']
]

// ==========================================
// NORMAL QUESTIONS
// ==========================================

const NORMAL = [
  ['Which animal lives in the ocean?',
    'Dolphin', ['Lion', 'Rabbit'],
    'Dolphins are marine mammals.'],

  ['Which animal is adapted to desert life?',
    'Camel', ['Penguin', 'Frog'],
    'Camels store fat in their humps.'],

  ['Which animal eats eucalyptus leaves?',
    'Koala', ['Tiger', 'Crocodile'],
    'Koalas mainly eat eucalyptus leaves.'],

  ['Which animal is active mostly at night?',
    'Owl', ['Butterfly', 'Bee'],
    'Many owls hunt at night.'],

  ['Which animal can live in water and on land?',
    'Frog', ['Lion', 'Giraffe'],
    'Frogs are amphibians.'],

  ['Which animal breathes through gills?',
    'Shark', ['Dolphin', 'Whale'],
    'Sharks use gills to obtain oxygen from water.'],

  ['Which bird cannot fly?',
    'Penguin', ['Eagle', 'Owl'],
    'Penguins use their wings to swim.'],

  ['Which animal mainly eats grass?',
    'Zebra', ['Tiger', 'Lion'],
    'Zebras are herbivores.'],

  ['Which animal hunts other animals for food?',
    'Tiger', ['Panda', 'Rabbit'],
    'Tigers are carnivores.'],

  ['Which animal has powerful jaws and scales?',
    'Crocodile', ['Rabbit', 'Panda'],
    'Crocodiles are reptiles.'],

  ['Which animal helps pollinate flowers?',
    'Bee', ['Penguin', 'Shark'],
    'Bees carry pollen between flowers.'],

  ['Which animal can change its skin colour?',
    'Octopus', ['Zebra', 'Elephant'],
    'Many octopuses change colour for camouflage.'],

  ['Which animal is a marine mammal?',
    'Whale', ['Shark', 'Crocodile'],
    'Whales breathe air using lungs.'],

  ['Which animal uses a pouch for its young?',
    'Kangaroo', ['Monkey', 'Tiger'],
    'Kangaroos belong to a group called marsupials.']
]

// ==========================================
// HARD QUESTIONS
// ==========================================

const HARD = [
  ['Which of these animals is an amphibian?',
    'Frog', ['Turtle', 'Shark', 'Owl'],
    'Amphibians include frogs and salamanders.'],

  ['Which of these animals is a reptile?',
    'Crocodile', ['Dolphin', 'Penguin', 'Rabbit'],
    'Crocodiles have scales and breathe with lungs.'],

  ['Which of these animals is an invertebrate?',
    'Octopus', ['Tiger', 'Shark', 'Frog'],
    'Invertebrates do not have backbones.'],

  ['Which animal uses echolocation?',
    'Dolphin', ['Zebra', 'Rabbit', 'Panda'],
    'Dolphins use echoes to locate objects.'],

  ['Which animal undergoes metamorphosis?',
    'Butterfly', ['Lion', 'Elephant', 'Zebra'],
    'A caterpillar transforms into a butterfly.'],

  ['Which animal is a marsupial?',
    'Koala', ['Panda', 'Bear', 'Tiger'],
    'Koalas carry their young in a pouch.'],

  ['Which animal is a herbivore?',
    'Giraffe', ['Tiger', 'Lion', 'Shark'],
    'Herbivores mainly eat plants.'],

  ['Which animal is typically an omnivore?',
    'Bear', ['Zebra', 'Giraffe', 'Lion'],
    'Many bears eat both plants and animals.'],

  ['Which animal has feathers?',
    'Penguin', ['Dolphin', 'Turtle', 'Frog'],
    'All living birds have feathers.'],

  ['Which animal has an exoskeleton?',
    'Bee', ['Elephant', 'Tiger', 'Rabbit'],
    'Insects have a protective external skeleton.'],

  ['Which animal is a cephalopod?',
    'Octopus', ['Shark', 'Dolphin', 'Turtle'],
    'Octopuses belong to the cephalopod group.'],

  ['Which animal feeds its young with milk?',
    'Whale', ['Shark', 'Crocodile', 'Turtle'],
    'Mammals produce milk for their young.'],

  ['Which animal stores fat in its hump?',
    'Camel', ['Giraffe', 'Zebra', 'Elephant'],
    'Stored fat helps camels survive food shortages.'],

  ['Which animal begins life as a tadpole?',
    'Frog', ['Rabbit', 'Turtle', 'Penguin'],
    'Tadpoles develop into adult frogs.'],

  ['Which animal is a primate?',
    'Monkey', ['Tiger', 'Panda', 'Kangaroo'],
    'Monkeys belong to the primate group.'],

  ['Which animal has a cartilaginous skeleton?',
    'Shark', ['Whale', 'Dolphin', 'Crocodile'],
    'Shark skeletons are mainly made of cartilage.']
]

function animalQuestion(diff, game) {
  const bank =
    diff === 'slow' ? EASY :
    diff === 'fast' ? HARD : NORMAL

  // Start each session with a shuffled question bank.
  if (
    game.completed === 0 ||
    !game.questionBank ||
    game.questionBank.length === 0
  ) {
    game.questionBank = shuffle(bank)
  }

  const [question, answer, incorrect, fact] =
    game.questionBank.pop()

  return {
    question,
    answer,
    fact,
    reward: ANIMALS[answer],
    options: shuffle([answer, ...incorrect]).map(name => ({
      label: name,
      icon: ANIMALS[name]
    }))
  }
}

// ==========================================
// TROPICAL ISLAND BACKGROUND
// ==========================================

function palm(x, y, scale) {
  X.save()
  X.translate(x, y)
  X.scale(scale, scale)

  X.strokeStyle = '#9c7149'
  X.lineWidth = 15
  X.lineCap = 'round'

  X.beginPath()
  X.moveTo(0, 140)
  X.quadraticCurveTo(-18, 60, 0, 0)
  X.stroke()

  for (let i = 0; i < 7; i++) {
    X.save()
    X.rotate(i * Math.PI * 2 / 7)

    X.fillStyle = i % 2 ? '#319b66' : '#54b97a'

    X.beginPath()
    X.ellipse(32, 0, 45, 13, 0, 0, Math.PI * 2)
    X.fill()

    X.restore()
  }

  circle(-8, 8, 9, '#a46c3c')
  circle(8, 10, 9, '#89592f')

  X.restore()
}

function islandBackground(t) {
  const sky = X.createLinearGradient(0, 0, 0, H)

  sky.addColorStop(0, '#9fe6ed')
  sky.addColorStop(0.55, '#dcf6d2')
  sky.addColorStop(1, '#a6db9a')

  X.fillStyle = sky
  X.fillRect(0, 0, W, H)

  circle(820, 110, 55, '#fff4ba')

  // Soft clouds
  for (let i = 0; i < 4; i++) {
    const x = i * 270 + Math.sin(t * 0.3 + i) * 15

    circle(x, 105, 30, '#ffffffaa')
    circle(x + 30, 90, 40, '#ffffffaa')
    circle(x + 65, 105, 30, '#ffffffaa')
  }

  // Mountain layers
  for (let i = 0; i < 6; i++) {
    circle(
      i * 200,
      440,
      190,
      i % 2 ? '#8ccda0' : '#a9dfb2'
    )
  }

  // Waterfall
  rounded(795, 175, 70, 255, 30, '#6db7ac')
  rounded(811, 175, 38, 255, 18, '#bdf7ff')

  for (let i = 0; i < 8; i++) {
    rounded(
      818 + i % 2 * 15,
      180 + (i * 40 + t * 65) % 230,
      5, 23, 3, '#ffffffaa'
    )
  }

  // Island ground
  rounded(-20, 475, W + 40, 160, 60, '#d6eab2')

  palm(55, 320, 1.2)
  palm(915, 295, 1.35)
  palm(755, 235, 0.75)

  // Tropical flowers
  for (let i = 0; i < 16; i++) {
    const x = 20 + i * 65
    const y = 535 + Math.sin(i * 2) * 12

    circle(x, y, 11, '#8acb83')
    circle(x, y - 8, 6, i % 2 ? '#ffca75' : '#f69cb5')
    circle(x, y - 8, 2, '#ffffff')
  }

  // Floating fireflies
  for (let i = 0; i < 12; i++) {
    circle(
      (i * 91 + Math.sin(t + i) * 20) % W,
      150 + (i * 47) % 350,
      3,
      '#fff9beaa'
    )
  }
}

// ==========================================
// ANIMATED EXPLORER MASCOT
// ==========================================

function explorer(t, happy) {
  X.save()

  X.translate(
    125,
    225 + Math.sin(t * 2.2) * 6
  )

  circle(0, 53, 45, '#346c4930')

  // Body
  rounded(-32, 10, 64, 48, 22, '#e5b978')

  // Ears
  circle(-38, -18, 16, '#bc895c')
  circle(38, -18, 16, '#bc895c')

  circle(-38, -18, 9, '#f3c8a3')
  circle(38, -18, 9, '#f3c8a3')

  // Face
  circle(0, -13, 43, '#bc895c')
  circle(0, -4, 32, '#ffe0b5')

  circle(-14, -14, 5, '#34433a')
  circle(14, -14, 5, '#34433a')
  circle(-15, -16, 2, '#ffffff')
  circle(13, -16, 2, '#ffffff')

  circle(-23, 2, 7, '#f2aa96')
  circle(23, 2, 7, '#f2aa96')
  circle(0, 0, 5, '#795039')

  X.strokeStyle = '#795039'
  X.lineWidth = 3
  X.beginPath()
  X.arc(0, 5, happy ? 13 : 9, 0, Math.PI)
  X.stroke()

  // Explorer hat
  rounded(-30, -70, 60, 32, 13, '#d6a35f')
  rounded(-48, -47, 96, 13, 6, '#ebc58b')
  rounded(-30, -48, 60, 7, 3, '#936b43')

  // Explorer scarf
  rounded(-27, 28, 54, 13, 5, '#48a68a')

  text('🌿', 0, 45, 24)

  X.restore()
}

// ==========================================
// ANIMAL DISCOVERY ISLAND
// ==========================================

export default createQuizGame({
  title: 'ANIMAL DISCOVERY ISLAND',
  welcome: 'Welcome, explorer! Discover amazing animals!',
  accent: '#32966b',
  dark: '#235b43',
  soft: '#ccebd6',
  reward: '🐾',
  questionSize: 25,
  answerSize: 21,
  question: animalQuestion,
  background: islandBackground,
  mascot: explorer
})
