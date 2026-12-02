import { useCallback, useRef, useState } from 'react'

// Tiny synthesized sound effects — no audio files needed.
export default function useSound() {
  const contextRef = useRef(null)
  const [muted, setMuted] = useState(false)

  const getContext = useCallback(() => {
    if (!contextRef.current) {
      const AudioContext = window.AudioContext || window.webkitAudioContext
      if (!AudioContext) return null
      contextRef.current = new AudioContext()
    }
    if (contextRef.current.state === 'suspended') contextRef.current.resume()
    return contextRef.current
  }, [])

  const noise = useCallback((ctx, duration, { from, to, volume, type = 'lowpass' }) => {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

    const source = ctx.createBufferSource()
    source.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.setValueAtTime(from, ctx.currentTime)
    filter.frequency.linearRampToValueAtTime(to, ctx.currentTime + duration)
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + duration * 0.25)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration)

    source.connect(filter).connect(gain).connect(ctx.destination)
    source.start()
  }, [])

  const play = useCallback(
    (name) => {
      if (muted) return
      const ctx = getContext()
      if (!ctx) return
      const now = ctx.currentTime

      if (name === 'whistle') {
        const osc = ctx.createOscillator()
        const lfo = ctx.createOscillator()
        const lfoGain = ctx.createGain()
        const gain = ctx.createGain()
        osc.frequency.value = 2600
        lfo.frequency.value = 28
        lfoGain.gain.value = 140
        lfo.connect(lfoGain).connect(osc.frequency)
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.exponentialRampToValueAtTime(0.12, now + 0.03)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45)
        osc.connect(gain).connect(ctx.destination)
        osc.start(now)
        lfo.start(now)
        osc.stop(now + 0.5)
        lfo.stop(now + 0.5)
      }

      if (name === 'kick') {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.frequency.setValueAtTime(140, now)
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.15)
        gain.gain.setValueAtTime(0.5, now)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18)
        osc.connect(gain).connect(ctx.destination)
        osc.start(now)
        osc.stop(now + 0.2)
      }

      if (name === 'cheer') noise(ctx, 1.8, { from: 600, to: 2400, volume: 0.18, type: 'bandpass' })
      if (name === 'groan') noise(ctx, 1.2, { from: 700, to: 250, volume: 0.12 })
      if (name === 'post') {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'triangle'
        osc.frequency.value = 880
        gain.gain.setValueAtTime(0.25, now)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6)
        osc.connect(gain).connect(ctx.destination)
        osc.start(now)
        osc.stop(now + 0.6)
      }
    },
    [muted, getContext, noise]
  )

  return { play, muted, toggleMute: () => setMuted((m) => !m) }
}
