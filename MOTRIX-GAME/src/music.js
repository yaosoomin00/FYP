
/* ==========================================
   MOTRIX - CENTRAL BACKGROUND MUSIC SYSTEM
   One soundtrack at a time
   ========================================== */

let audioContext = null
let masterGain = null
let trackGain = null

let timer = null
let currentTrack = null
let muted = false

let step = 0
let nextTime = 0
let generation = 0
let unlockPromise = null

const activeSources = new Set()

const VOLUME = 0.20

// ==========================================
// ORIGINAL SOUNDTRACKS
// ==========================================

const TRACKS = {

  // LOGIN - Calm and welcoming

  login: {
    bpm: 68,
    wave: 'sine',
    volume: .15,

    melody: [
      72, 0, 76, 0, 79, 0, 76, 0,
      77, 0, 81, 0, 84, 0, 81, 0,
      76, 0, 72, 0, 69, 0, 72, 0,
      74, 0, 71, 0, 72, 0, 0, 0,

      76, 0, 79, 0, 84, 0, 79, 0,
      77, 0, 81, 0, 77, 0, 76, 0,
      72, 0, 76, 0, 79, 0, 76, 0,
      74, 0, 71, 0, 72, 0, 0, 0
    ],

    chords: [
      [60, 64, 67, 71],
      [65, 69, 72, 76],
      [57, 60, 64, 67],
      [55, 59, 62, 69],
      [60, 64, 67, 71],
      [65, 69, 72, 76],
      [57, 60, 64, 67],
      [55, 59, 62, 67]
    ],

    bass: [
      48, 53, 45, 43,
      48, 53, 45, 43
    ],

    drums: false,
    gentle: true
  },

 // HOMEPAGE - Cozy Garden

// HOMEPAGE - Happy Cozy Adventure

menu: {
  bpm: 118,
  wave: 'sine',
  volume: .21,
  gentle: false,

  melody: [
    72, 76, 79, 0, 81, 79, 76, 0,
    74, 77, 81, 0, 84, 81, 77, 0,
    76, 79, 84, 83, 81, 79, 76, 0,
    74, 77, 79, 0, 77, 74, 72, 0,

    79, 0, 79, 81, 84, 0, 81, 79,
    77, 0, 77, 81, 86, 0, 81, 77,
    76, 79, 81, 84, 88, 84, 81, 79,
    77, 74, 76, 79, 72, 0, 72, 0,

    84, 79, 76, 79, 81, 0, 84, 0,
    86, 81, 77, 81, 84, 0, 81, 0,
    88, 84, 79, 84, 83, 81, 79, 76,
    77, 79, 81, 79, 74, 0, 76, 0,

    72, 76, 79, 81, 84, 81, 79, 0,
    74, 77, 81, 84, 86, 84, 81, 0,
    76, 79, 84, 88, 84, 79, 76, 0,
    77, 79, 74, 71, 72, 0, 0, 0
  ],

  chords: [
    [60, 64, 67, 69],
    [62, 65, 69, 72],
    [64, 67, 71, 74],
    [55, 59, 62, 65],

    [60, 64, 67, 72],
    [65, 69, 72, 74],
    [57, 60, 64, 67],
    [55, 59, 62, 67],

    [60, 64, 67, 69],
    [62, 65, 69, 72],
    [64, 67, 71, 74],
    [55, 59, 62, 65],

    [60, 64, 67],
    [65, 69, 72],
    [57, 60, 64],
    [55, 59, 62, 67]
  ],

  bass: [
    48, 50, 52, 43,
    48, 53, 45, 43,
    48, 50, 52, 43,
    48, 53, 45, 43
  ],

  drums: true
},

// HUNGRY FISH - Ocean Breeze

fish: {
  bpm: 72,
  wave: 'sine',
  volume: .17,
  gentle: true,

  melody: [
    84, 0, 79, 0, 76, 0, 79, 0,
    83, 0, 81, 0, 76, 0, 72, 0,
    81, 0, 77, 0, 74, 0, 77, 0,
    79, 0, 76, 0, 72, 0, 0, 0,

    88, 0, 84, 0, 79, 0, 76, 0,
    86, 0, 81, 0, 77, 0, 74, 0,
    84, 0, 81, 0, 76, 0, 79, 0,
    76, 0, 74, 0, 72, 0, 0, 0
  ],

  chords: [
    [60, 64, 67, 74],
    [57, 60, 64, 71],
    [62, 65, 69, 76],
    [55, 60, 62, 67],
    [60, 64, 67, 71],
    [62, 65, 69, 72],
    [65, 69, 72, 76],
    [60, 64, 67]
  ],

  bass: [48, 45, 50, 43, 48, 50, 53, 48],

  drums: false
},

// SPACE MISSION - Cosmic Journey

space: {
  bpm: 112,
  wave: 'sine',
  volume: .19,

  melody: [
    69, 0, 76, 81, 0, 84, 81, 76,
    72, 0, 79, 84, 0, 88, 84, 79,
    65, 0, 72, 77, 0, 81, 84, 81,
    67, 74, 79, 0, 86, 79, 74, 0,

    81, 0, 84, 88, 84, 81, 76, 0,
    79, 0, 84, 91, 88, 84, 79, 0,
    77, 81, 84, 0, 89, 84, 81, 0,
    79, 76, 74, 76, 69, 0, 0, 0
  ],

  chords: [
    [57, 60, 64, 71],
    [60, 64, 67, 74],
    [53, 57, 60, 67],
    [55, 59, 62, 69],
    [57, 60, 64, 67],
    [60, 64, 67, 71],
    [53, 57, 60, 64],
    [55, 59, 62, 64]
  ],

  bass: [45, 48, 41, 43, 45, 48, 41, 43],

  drums: true
},

// LITTLE MARKET ACADEMY - Sunday Market

math: {
  bpm: 96,
  wave: 'sine',
  volume: .18,

  melody: [
    72, 76, 0, 79, 76, 0, 74, 72,
    74, 77, 0, 81, 77, 0, 76, 74,
    76, 79, 0, 84, 81, 79, 76, 0,
    74, 77, 79, 0, 76, 74, 72, 0,

    79, 0, 76, 79, 81, 0, 79, 76,
    77, 0, 74, 77, 81, 0, 77, 74,
    76, 79, 81, 84, 79, 0, 76, 0,
    74, 76, 77, 74, 72, 0, 0, 0
  ],

  chords: [
    [60, 64, 67, 69],
    [62, 65, 69, 72],
    [64, 67, 71, 74],
    [55, 59, 62, 65],
    [60, 64, 67],
    [65, 69, 72],
    [57, 60, 64],
    [55, 59, 62, 67]
  ],

  bass: [48, 50, 52, 43, 48, 53, 45, 43],

  drums: true
},

// LITTLE CHEF ACADEMY - Cozy Cafe Jazz

chef: {
  bpm: 92,
  wave: 'sine',
  volume: .18,

  melody: [
    76, 0, 79, 81, 0, 79, 76, 74,
    77, 0, 81, 84, 0, 81, 79, 77,
    76, 79, 83, 0, 81, 79, 76, 0,
    74, 77, 79, 0, 71, 74, 72, 0,

    79, 81, 84, 0, 83, 81, 79, 0,
    77, 79, 81, 0, 84, 81, 77, 0,
    76, 79, 81, 79, 76, 74, 72, 0,
    74, 77, 76, 74, 72, 0, 0, 0
  ],

  chords: [
    [60, 64, 67, 71],
    [65, 69, 72, 76],
    [64, 67, 71, 74],
    [55, 59, 62, 65],
    [57, 60, 64, 67],
    [62, 65, 69, 72],
    [55, 59, 62, 65],
    [60, 64, 67, 71]
  ],

  bass: [48, 53, 52, 43, 45, 50, 43, 48],

  drums: true
},

// LITTLE PET DAYCARE - Sweet Little Paws

treasure: {
  bpm: 80,
  wave: 'sine',
  volume: .17,
  gentle: true,

  melody: [
    84, 0, 81, 79, 76, 0, 79, 0,
    81, 0, 77, 74, 77, 0, 81, 0,
    79, 0, 76, 72, 76, 0, 79, 0,
    77, 74, 76, 74, 72, 0, 0, 0,

    88, 0, 84, 81, 84, 0, 79, 0,
    86, 0, 81, 77, 81, 0, 77, 0,
    84, 81, 79, 76, 79, 0, 76, 0,
    77, 76, 74, 0, 72, 0, 0, 0
  ],

  chords: [
    [60, 64, 67],
    [65, 69, 72],
    [57, 60, 64],
    [55, 59, 62],
    [60, 64, 67, 69],
    [65, 69, 72, 76],
    [57, 60, 64, 67],
    [60, 64, 67]
  ],

  bass: [48, 53, 45, 43, 48, 53, 45, 48],

  drums: false
},

// CANDY BOWLING - Candy Groove

dragon: {
  bpm: 114,
  wave: 'sine',
  volume: .19,

  melody: [
    72, 0, 76, 79, 0, 81, 79, 76,
    74, 0, 77, 81, 0, 84, 81, 77,
    76, 0, 79, 84, 0, 88, 84, 79,
    74, 77, 79, 0, 76, 74, 72, 0,

    79, 79, 0, 81, 84, 0, 81, 79,
    77, 77, 0, 81, 84, 0, 81, 77,
    76, 79, 81, 84, 0, 81, 79, 76,
    74, 77, 79, 74, 72, 0, 0, 0
  ],

  chords: [
    [60, 64, 67, 69],
    [62, 65, 69, 72],
    [64, 67, 71, 74],
    [55, 59, 62, 65],
    [60, 64, 67],
    [65, 69, 72],
    [57, 60, 64],
    [55, 59, 62, 67]
  ],

  bass: [48, 50, 52, 43, 48, 53, 45, 43],

  drums: true
},

// RESULT PAGE - Happy Achievement

victory: {
  bpm: 96,
  wave: 'sine',
  volume: .18,
  gentle: true,

  melody: [
    72, 76, 79, 84, 0, 81, 79, 0,
    77, 81, 84, 89, 0, 84, 81, 0,
    76, 79, 84, 88, 0, 84, 79, 0,
    77, 79, 83, 84, 0, 0, 0, 0
  ],

  chords: [
    [60, 64, 67],
    [65, 69, 72],
    [57, 60, 64],
    [60, 64, 67, 71]
  ],

  bass: [48, 53, 45, 48],

  drums: false
}
};
// ==========================================
// INITIALIZE AUDIO
// ==========================================

function initializeAudio() {
  if (
    audioContext &&
    audioContext.state !== 'closed'
  ) {
    return true
  }

  try {
    const AudioCtx =
      window.AudioContext ||
      window.webkitAudioContext

    if (!AudioCtx) return false

    audioContext = new AudioCtx()

    masterGain = audioContext.createGain()

    masterGain.gain.value =
      muted ? 0 : VOLUME

    const compressor =
      audioContext.createDynamicsCompressor()

    compressor.threshold.value = -18
    compressor.knee.value = 20
    compressor.ratio.value = 3

    masterGain.connect(compressor)

    compressor.connect(
      audioContext.destination
    )

    return true

  } catch (error) {
    console.warn(
      'MOTRIX music unavailable:',
      error
    )

    return false
  }
}

// ==========================================
// MIDI NOTE FREQUENCY
// ==========================================

function frequency(note) {
  return 440 * Math.pow(
    2,
    (note - 69) / 12
  )
}

// ==========================================
// TRACK ACTIVE AUDIO SOURCES
// ==========================================

function registerSource(source, nodes) {
  activeSources.add(source)

  source.onended = () => {
    activeSources.delete(source)

    try {
      source.disconnect()
    } catch {}

    for (const node of nodes) {
      try {
        node.disconnect()
      } catch {}
    }
  }
}

// ==========================================
// PLAY MUSICAL NOTE
// ==========================================

function playNote(
  note,
  time,
  duration,
  volume,
  wave = 'sine',
  gentle = false
) {
  if (!audioContext || !trackGain || !note) {
    return
  }

  const fundamental = frequency(note)

  const envelope = audioContext.createGain()
  const filter = audioContext.createBiquadFilter()

  filter.type = 'lowpass'
  filter.frequency.value = gentle ? 1800 : 3000
  filter.Q.value = .3

  envelope.connect(filter)
  filter.connect(trackGain)

  const attack = Math.min(
    gentle ? .045 : .018,
    duration * .2
  )

  envelope.gain.setValueAtTime(
    .0001,
    time
  )

  envelope.gain.exponentialRampToValueAtTime(
    Math.max(volume, .0002),
    time + attack
  )

  envelope.gain.exponentialRampToValueAtTime(
    .0001,
    time + duration
  )

  // Warm instrumental harmonics

  const harmonics = [
    { ratio: 1, gain: .78 },
    { ratio: 2, gain: .16 },
    { ratio: 3, gain: .045 },
    { ratio: 4, gain: .015 }
  ]

  let remaining = harmonics.length

  harmonics.forEach(harmonic => {
    const oscillator =
      audioContext.createOscillator()

    const harmonicGain =
      audioContext.createGain()

    oscillator.type = 'sine'

    oscillator.frequency.setValueAtTime(
      fundamental * harmonic.ratio,
      time
    )

    harmonicGain.gain.value = harmonic.gain

    oscillator.connect(harmonicGain)
    harmonicGain.connect(envelope)

    activeSources.add(oscillator)

    oscillator.onended = () => {
      activeSources.delete(oscillator)

      try {
        oscillator.disconnect()
        harmonicGain.disconnect()
      } catch {}

      remaining--

      if (remaining === 0) {
        try {
          envelope.disconnect()
          filter.disconnect()
        } catch {}
      }
    }

    oscillator.start(time)

    oscillator.stop(
      time + duration + .05
    )
  })
}

// ==========================================
// SOFT DRUM SOUND
// ==========================================

function playKick(time) {
  if (!audioContext || !trackGain) return

  const oscillator =
    audioContext.createOscillator()

  const gain =
    audioContext.createGain()

  oscillator.type = 'sine'

  oscillator.frequency.setValueAtTime(
    100,
    time
  )

  oscillator.frequency.exponentialRampToValueAtTime(
    42,
    time + .12
  )

  gain.gain.setValueAtTime(
    .075,
    time
  )

  gain.gain.exponentialRampToValueAtTime(
    .0001,
    time + .16
  )

  oscillator.connect(gain)
  gain.connect(trackGain)

  registerSource(
    oscillator,
    [gain]
  )

  oscillator.start(time)
  oscillator.stop(time + .18)
}

// ==========================================
// LIGHT PERCUSSION
// ==========================================

function playPercussion(time) {
  if (!audioContext || !trackGain) return

  const length = Math.floor(
    audioContext.sampleRate * .045
  )

  const buffer =
    audioContext.createBuffer(
      1,
      length,
      audioContext.sampleRate
    )

  const data = buffer.getChannelData(0)

  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1
  }

  const source =
    audioContext.createBufferSource()

  const filter =
    audioContext.createBiquadFilter()

  const gain =
    audioContext.createGain()

  source.buffer = buffer

  filter.type = 'highpass'
  filter.frequency.value = 5500

  gain.gain.setValueAtTime(
    .018,
    time
  )

  gain.gain.exponentialRampToValueAtTime(
    .0001,
    time + .045
  )

  source.connect(filter)
  filter.connect(gain)
  gain.connect(trackGain)

  registerSource(
    source,
    [filter, gain]
  )

  source.start(time)
}

// ==========================================
// MUSIC ARRANGEMENT
// ==========================================

// ==========================================
// HUNGRY FISH - UNDERWATER AMBIENCE
// ==========================================

function playWaterAmbience(time, duration) {
  if (!audioContext || !trackGain) return

  const length = Math.floor(
    audioContext.sampleRate * duration
  )

  const buffer = audioContext.createBuffer(
    1,
    length,
    audioContext.sampleRate
  )

  const data = buffer.getChannelData(0)

  let last = 0

  // Soft flowing water noise

  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1

    last = (last + .025 * white) / 1.025

    data[i] = last * 3.5
  }

  const source = audioContext.createBufferSource()
  const filter = audioContext.createBiquadFilter()
  const gain = audioContext.createGain()

  source.buffer = buffer

  filter.type = 'lowpass'
  filter.frequency.value = 650
  filter.Q.value = .7

  gain.gain.setValueAtTime(.0001, time)

  gain.gain.linearRampToValueAtTime(
    .32,
    time + duration * .3
  )

  gain.gain.linearRampToValueAtTime(
    .0001,
    time + duration
  )

  source.connect(filter)
  filter.connect(gain)
  gain.connect(trackGain)

  registerSource(source, [filter, gain])

  source.start(time)
}

// ==========================================
// SOFT UNDERWATER BUBBLES
// ==========================================

function playWaterBubble(time) {
  if (!audioContext || !trackGain) return

  const oscillator = audioContext.createOscillator()
  const gain = audioContext.createGain()

  const pitch = 350 + Math.random() * 450
  const duration = .15 + Math.random() * .18

  oscillator.type = 'sine'

  oscillator.frequency.setValueAtTime(
    pitch,
    time
  )

  oscillator.frequency.exponentialRampToValueAtTime(
    pitch * 1.65,
    time + duration
  )

  gain.gain.setValueAtTime(.0001, time)

  gain.gain.linearRampToValueAtTime(
    .075,
    time + .025
  )

  gain.gain.exponentialRampToValueAtTime(
    .0001,
    time + duration
  )

  oscillator.connect(gain)
  gain.connect(trackGain)

  registerSource(oscillator, [gain])

  oscillator.start(time)
  oscillator.stop(time + duration + .02)
}

function scheduleStep(track, time) {
  const beat = 60 / track.bpm
  const interval = beat / 2

  // Special underwater ambience for Hungry Fish

  if (currentTrack === 'fish') {

    // Continuous gentle water ambience

    if (step % 8 === 0) {
      playWaterAmbience(time, interval * 10)
    }

    // Random soft underwater bubbles

    if (Math.random() < .35) {
      playWaterBubble(
        time + Math.random() * .15
      )
    }

    // Occasional dreamy underwater notes

    if (step % 8 === 4) {
      const notes = [60, 64, 67, 72, 76]

      const note = notes[
        Math.floor(Math.random() * notes.length)
      ]

      playNote(
        note,
        time,
        1.8,
        .035,
        'sine',
        true
      )
    }

    step++
    return
  }

  const index =
    step % track.melody.length

  const chordIndex =
    Math.floor(step / 8) %
    track.chords.length

  const chord =
    track.chords[chordIndex]

  const note =
    track.melody[index]

  const gentle =
    Boolean(track.gentle)

  // Main melody

  if (note) {
    playNote(
      note,
      time,
      interval * (gentle ? 2.2 : 1.15),
      track.volume || .16,
      track.wave,
      gentle
    )
  }

  // Soft background chords

  if (step % 8 === 0) {
    chord.forEach((chordNote, i) => {
      playNote(
        chordNote,
        time + i * .04,
        beat * 3.6,
        gentle ? .028 : .035,
        'sine',
        true
      )
    })
  }

  // Bass rhythm

  if (step % 4 === 0) {
    playNote(
      track.bass[chordIndex],
      time,
      beat * 1.5,
      gentle ? .065 : .10,
      'sine',
      gentle
    )
  }

  // Light accompaniment
  // Disabled for calm soundtracks

 if (!gentle && step % 8 === 6) {
    playNote(
      chord[
        Math.floor(step / 2) %
        chord.length
      ],
      time,
      interval * .8,
      .035,
      'triangle'
    )
  }

  // Soft percussion

  if (track.drums) {
    if (step % 4 === 0) {
      playKick(time)
    }

    if (step % 2 === 1) {
      playPercussion(time)
    }
  }

  step++
}

// ==========================================
// SINGLE MUSIC SCHEDULER
// ==========================================

function scheduleMusic(token) {
  // Ignore old scheduler callbacks.

  if (token !== generation) return

  if (
    !audioContext ||
    !currentTrack ||
    !trackGain ||
    audioContext.state !== 'running'
  ) return

  const track = TRACKS[currentTrack]

  if (!track) return

  const interval =
    60 / track.bpm / 2

  // Prevent accumulated music notes.

  if (nextTime < audioContext.currentTime) {
    nextTime =
      audioContext.currentTime + .05
  }

  while (
    nextTime <
    audioContext.currentTime + .15
  ) {
    scheduleStep(track, nextTime)

    nextTime += interval
  }
}

// ==========================================
// STOP PREVIOUS MUSIC COMPLETELY
// ==========================================

function stopActiveTrack() {
  // Invalidate previous scheduler.

  generation++

  // Remove previous music timer.

  if (timer !== null) {
    clearInterval(timer)

    timer = null
  }

  // Disconnect old soundtrack.

  if (trackGain) {
    try {
      const now =
        audioContext.currentTime

      trackGain.gain.cancelScheduledValues(
        now
      )

      trackGain.gain.setValueAtTime(
        0,
        now
      )

      trackGain.disconnect()

    } catch {}

    trackGain = null
  }

  // Cancel all old musical notes.

  for (const source of activeSources) {
    try {
      source.stop()
    } catch {}

    try {
      source.disconnect()
    } catch {}
  }

  activeSources.clear()

  step = 0
  nextTime = 0
}

// ==========================================
// START ONE SOUNDTRACK
// ==========================================

function startTrack() {
  if (
    !audioContext ||
    !currentTrack ||
    audioContext.state !== 'running'
  ) return

  // Prevent duplicate timers.

  if (timer !== null) return

  stopActiveTrack()

  const token = generation

  trackGain =
    audioContext.createGain()

  const now =
    audioContext.currentTime

  trackGain.gain.setValueAtTime(
    0,
    now
  )

  // Gentle entrance for new music.

  trackGain.gain.linearRampToValueAtTime(
    1,
    now + .35
  )

  trackGain.connect(masterGain)

  step = 0

  nextTime = now + .05

  scheduleMusic(token)

  timer = setInterval(() => {
    scheduleMusic(token)
  }, 25)

  console.log(
    '[MOTRIX Music] Playing:',
    currentTrack
  )
}

// ==========================================
// SWITCH SOUNDTRACK
// ==========================================

export function playMusic(name = 'login') {
  const selected =
    TRACKS[name] ? name : 'login'

  // Do not restart an active soundtrack.

  if (currentTrack === selected) {
    if (timer === null) {
      startTrack()
    }

    return
  }

  // Stop old music before new music.

  stopActiveTrack()

  currentTrack = selected

  if (
    audioContext &&
    audioContext.state === 'running'
  ) {
    startTrack()
  }
}

// ==========================================
// UNLOCK AUDIO AFTER USER INTERACTION
// ==========================================

export async function unlockMusic() {
  if (unlockPromise) {
    return unlockPromise
  }

  if (!initializeAudio()) return

  unlockPromise = (async () => {
    try {
      if (
        audioContext.state !== 'running'
      ) {
        await audioContext.resume()
      }

      if (
        audioContext.state === 'running' &&
        currentTrack &&
        timer === null
      ) {
        startTrack()
      }

    } catch (error) {
      console.warn(
        'Unable to start music:',
        error
      )
    }
  })()

  try {
    await unlockPromise

  } finally {
    unlockPromise = null
  }
}

// ==========================================
// GLOBAL MUTE CONTROL
// ==========================================

export function setMusicMuted(value) {
  muted = Boolean(value)

  if (audioContext && masterGain) {
    const now =
      audioContext.currentTime

    masterGain.gain.cancelScheduledValues(
      now
    )

    masterGain.gain.setTargetAtTime(
      muted ? 0 : VOLUME,
      now,
      .035
    )
  }
}

// ==========================================
// STOP ALL BACKGROUND MUSIC
// ==========================================

export function stopMusic() {
  stopActiveTrack()

  currentTrack = null
}

// ==========================================
// GET CURRENT SOUNDTRACK
// ==========================================

export function getCurrentMusic() {
  return currentTrack
}

// ==========================================
// CLEANUP DURING VITE HOT RELOAD
// ==========================================

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    stopMusic()

    if (
      audioContext &&
      audioContext.state !== 'closed'
    ) {
      audioContext.close().catch(() => {})
    }
  })
}
