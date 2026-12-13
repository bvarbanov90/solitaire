// Slow, overlapping chords and a sparse melody, synthesised entirely on device.
const soundtrack = (() => {
  const tracks = {
    dusk: {
      seconds: 6,
      chords: [[38,45,53,60,64],[34,41,53,57,62],[41,48,52,57,60],[36,43,52,55,62]],
      melody: [69,72,76,74,69,65,72,69,67,64,69,72,74,67,64,67]
    },
    tide: {
      seconds: 7.5,
      chords: [[36,43,52,59,62],[40,47,55,59,62],[33,40,52,55,60],[41,48,52,57,60]],
      melody: [76,71,67,74,76,79,74,71,72,69,64,67,69,72,67,64]
    }
  }
  let ctx, bus, current, timer, next, bar
  function unlock() {
    if (!window.AudioContext) return
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') ctx.resume().catch(()=>{})
    return ctx
  }
  function note(midi, start, attack, duration, volume, pan) {
    const osc = ctx.createOscillator()
    const env = ctx.createGain()
    const stereo = ctx.createStereoPanner()
    stereo.pan.value = pan
    osc.frequency.value = 440 * 2 ** ((midi-69)/12)
    env.gain.setValueAtTime(0,start)
    env.gain.linearRampToValueAtTime(volume,start+attack)
    env.gain.exponentialRampToValueAtTime(.0001,start+duration)
    osc.connect(env).connect(stereo).connect(bus)
    osc.start(start)
    osc.stop(start+duration+.05)
  }
  function schedule() {
    if (next > ctx.currentTime + .5) return
    next = Math.max(next,ctx.currentTime+.02)
    const {chords,melody,seconds} = tracks[current]
    const chord = chords[bar%chords.length]
    chord.forEach((m,i)=>{
      note(m,next+i*.035,1.6,seconds*2,.1-i*.012,(i-2)*.22)
      note(m+.055,next+i*.045,2,seconds*1.8,.024,(2-i)*.22)
    })
    for (let i=0; i<4; i++) {
      if ((bar+i)%3 === 2) continue
      const m = melody[(bar*4+i)%melody.length]
      const t = next + i*seconds/4 + .15
      const pan = i%2 ? .32 : -.32
      note(m,t,.09,4,.065,pan)
      note(m+12,t,.065,2,.009,pan)
      note(m,t+.55,.15,3,.018,-pan)
    }
    next += seconds
    bar++
  }
  function stop() {
    if (!bus) return
    clearInterval(timer)
    const old = bus
    old.gain.setTargetAtTime(0,ctx.currentTime,.05)
    setTimeout(()=>old.disconnect(),400)
    bus = current = null
  }
  function sync(enabled,track,volume) {
    if (!enabled || document.hidden || !volume || !window.AudioContext) return stop()
    unlock()
    if (current !== track) {
      stop()
      current = track
      bus = ctx.createGain()
      bus.gain.value = 0
      bus.connect(ctx.destination)
      next = ctx.currentTime
      bar = 0
      schedule()
      timer = setInterval(schedule,250)
    }
    bus.gain.setTargetAtTime(volume/100,ctx.currentTime,.05)
  }
  function effect(freq) {
    if (!unlock()) return
    const osc = ctx.createOscillator(), gain = ctx.createGain()
    osc.frequency.value = freq
    gain.gain.setValueAtTime(.06,ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.13)
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime+.14)
  }
  return {sync, effect, stop}
})()
