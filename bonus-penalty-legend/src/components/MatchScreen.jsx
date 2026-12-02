import { useCallback, useEffect, useRef, useState } from 'react'
import Pitch from './Pitch.jsx'
import { Crest, KickDots, Notebook, PowerMeter } from './Widgets.jsx'
import {
  BALL_SPOT,
  GOAL,
  isSuddenDeath,
  keeperBeliefs,
  keeperGuess,
  opponentShot,
  pointToZone,
  resolvePlayerSave,
  resolvePlayerShot,
  shootoutWinner,
} from '../game/engine.js'
import { ROUNDS, ZONE_NAMES } from '../game/teams.js'
import { comment } from '../game/commentary.js'

const DIFFICULTY = [0.3, 0.65, 1]
const KEEP_SECONDS = 3
const ZONE_KEYS = { q: 0, w: 1, e: 2, a: 3, s: 4, d: 5 }

const goalsOf = (kicks) => kicks.filter((k) => k === 'goal').length

export default function MatchScreen({ playerTeam, opponent, round, notebook, onShotTaken, sound, onFinish }) {
  const difficulty = DIFFICULTY[round]

  const [playerKicks, setPlayerKicks] = useState([])
  const [opponentKicks, setOpponentKicks] = useState([])
  const [turn, setTurn] = useState('player')
  const [phase, setPhase] = useState('intro') // intro aim power flight keep keepFlight over
  const [aim, setAim] = useState({ x: 400, y: 200 })
  const [target, setTarget] = useState(null)
  const [power, setPower] = useState(0)
  const [ball, setBall] = useState(BALL_SPOT)
  const [ballFlying, setBallFlying] = useState(false)
  const [keeperDive, setKeeperDive] = useState(null)
  const [banner, setBanner] = useState(null)
  const [line, setLine] = useState(`${ROUNDS[round]} against ${opponent.name}. You shoot first!`)
  const [pickedZone, setPickedZone] = useState(null)
  const [countdown, setCountdown] = useState(KEEP_SECONDS)

  const pickedRef = useRef(null)
  const timers = useRef([])
  const powerRef = useRef(0)

  // every delayed step goes through here, so leaving the screen cancels everything
  const later = useCallback((fn, ms) => {
    timers.current.push(setTimeout(fn, ms))
  }, [])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // ---------- turns ----------

  const resetKick = useCallback(() => {
    setBall(BALL_SPOT)
    setBallFlying(false)
    setKeeperDive(null)
    setBanner(null)
  }, [])

  const startPlayerTurn = useCallback(() => {
    resetKick()
    setTurn('player')
    setTarget(null)
    setPhase('aim')
    setLine('Your kick. Move over the goal and tap where you want to shoot.')
  }, [resetKick])

  const startOpponentTurn = useCallback(() => {
    resetKick()
    setTurn('opponent')
    pickedRef.current = null
    setPickedZone(null)
    setCountdown(KEEP_SECONDS)
    setPhase('keep')

    const total = opponent.tendency.reduce((s, w) => s + w, 0)
    const favourite = opponent.tendency.indexOf(Math.max(...opponent.tendency))
    const percent = Math.round((opponent.tendency[favourite] / total) * 100)
    setLine(`Scouting: ${opponent.short} takers go ${ZONE_NAMES[favourite]} ${percent}% of the time. Pick your dive!`)
  }, [opponent, resetKick])

  // after every kick: finished? otherwise the other side shoots
  const afterKick = useCallback(
    (pKicks, oKicks, nextTurn) => {
      const winner = shootoutWinner(pKicks, oKicks)
      if (winner) {
        setPhase('over')
        setBanner(winner === 'player' ? { text: 'YOU WIN!', tone: 'good' } : { text: 'KNOCKED OUT', tone: 'bad' })
        setLine(winner === 'player' ? `${playerTeam.name} go through! ${goalsOf(pKicks)}–${goalsOf(oKicks)} on penalties.` : `${opponent.name} win the shootout ${goalsOf(oKicks)}–${goalsOf(pKicks)}.`)
        sound.play(winner === 'player' ? 'cheer' : 'groan')
        later(() => {
          onFinish({
            won: winner === 'player',
            score: [goalsOf(pKicks), goalsOf(oKicks)],
            goals: goalsOf(pKicks),
            shots: pKicks.length,
            saves: oKicks.filter((k) => k === 'saved').length,
            faced: oKicks.length,
          })
        }, 2600)
        return
      }
      later(nextTurn === 'player' ? startPlayerTurn : startOpponentTurn, 1700)
    },
    [later, onFinish, opponent.name, playerTeam.name, sound, startOpponentTurn, startPlayerTurn]
  )

  // whistle and go
  useEffect(() => {
    sound.play('whistle')
    later(startPlayerTurn, 1400)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- player shoots ----------

  // power bar goes up and down until the player taps
  useEffect(() => {
    if (phase !== 'power') return
    const speed = 95 + difficulty * 70 // % per second
    let direction = 1
    let last = performance.now()
    let frame

    function tick(now) {
      let next = powerRef.current + direction * speed * ((now - last) / 1000)
      last = now
      if (next >= 100) {
        next = 100
        direction = -1
      }
      if (next <= 0) {
        next = 0
        direction = 1
      }
      powerRef.current = next
      setPower(next)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [phase, difficulty])

  function lockAim(point) {
    const clamped = {
      x: Math.min(GOAL.right + 40, Math.max(GOAL.left - 40, point.x)),
      y: Math.min(GOAL.bottom - 10, Math.max(GOAL.top - 40, point.y)),
    }
    setTarget(clamped)
    setAim(clamped)
    powerRef.current = 0
    setPower(0)
    setPhase('power')
    setLine('Now the power — tap again (or press Space) inside the green zone.')
  }

  function shoot() {
    const shotPower = powerRef.current
    const keeperZone = keeperGuess(notebook, difficulty)
    const pressure = isSuddenDeath(playerKicks, opponentKicks) ? 1 : playerKicks.length === 4 ? 0.5 : 0
    const outcome = resolvePlayerShot({ target, power: shotPower, keeperZone, difficulty, pressure })

    // the keeper writes down where you aimed
    onShotTaken(pointToZone(target.x, target.y))

    sound.play('kick')
    setBall(outcome.ball)
    setBallFlying(true)
    setKeeperDive(keeperZone)
    setPhase('flight')

    later(() => {
      const scored = outcome.result === 'goal'
      const texts = { goal: 'GOAL!', saved: 'SAVED!', over: 'OVER!', wide: 'WIDE!', post: 'POST!' }
      setBanner({ text: texts[outcome.result], tone: scored ? 'good' : 'bad' })
      setLine(comment(outcome.result))
      if (outcome.result === 'post') sound.play('post')
      sound.play(scored ? 'cheer' : 'groan')

      const nextPlayerKicks = [...playerKicks, outcome.result]
      setPlayerKicks(nextPlayerKicks)
      afterKick(nextPlayerKicks, opponentKicks, 'opponent')
    }, 620)
  }

  // ---------- player keeps goal ----------

  function pickZone(zone) {
    pickedRef.current = zone
    setPickedZone(zone)
  }

  useEffect(() => {
    if (phase !== 'keep') return
    if (countdown === 0) {
      opponentKick(pickedRef.current)
      return
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [phase, countdown]) // eslint-disable-line react-hooks/exhaustive-deps

  function opponentKick(chosenZone) {
    const pressure = isSuddenDeath(playerKicks, opponentKicks) ? 1 : opponentKicks.length === 4 ? 0.5 : 0
    const shot = opponentShot(opponent, pressure)
    const result = resolvePlayerSave(shot, chosenZone, opponent)

    sound.play('kick')
    setBall(shot.ball)
    setBallFlying(true)
    setKeeperDive(chosenZone ?? 4)
    setPhase('keepFlight')

    later(() => {
      if (result === 'goal') {
        setBanner({ text: 'GOAL', tone: 'bad' })
        setLine(shot.isPanenka ? comment('panenka') : comment('keeperGoal'))
        sound.play('groan')
      } else if (result === 'saved') {
        setBanner({ text: 'SAVED!', tone: 'good' })
        setLine(comment('keeperSave'))
        sound.play('cheer')
      } else {
        setBanner({ text: 'MISSED!', tone: 'good' })
        setLine(comment('keeperMiss'))
        sound.play('cheer')
      }
      const nextOpponentKicks = [...opponentKicks, result]
      setOpponentKicks(nextOpponentKicks)
      afterKick(playerKicks, nextOpponentKicks, 'player')
    }, 620)
  }

  // ---------- keyboard ----------

  useEffect(() => {
    function onKey(event) {
      if (event.code === 'Space' && phase === 'power') {
        event.preventDefault()
        shoot()
      }
      if (event.code === 'Enter' && phase === 'aim') lockAim(aim)
      if (phase === 'keep' && ZONE_KEYS[event.key.toLowerCase()] !== undefined) pickZone(ZONE_KEYS[event.key.toLowerCase()])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // ---------- render ----------

  const shooting = turn === 'player'
  const beliefs = keeperBeliefs(notebook, difficulty)
  const notesTotal = notebook.reduce((s, n) => s + n, 0)
  const sudden = isSuddenDeath(playerKicks, opponentKicks)

  return (
    <div className="match">
      <header className="scoreboard">
        <div className="side">
          <Crest team={playerTeam} />
          <div>
            <b>{playerTeam.name}</b>
            <KickDots kicks={playerKicks} />
          </div>
        </div>
        <div className="score">
          <span className="round-name">{sudden ? 'Sudden death' : ROUNDS[round]}</span>
          <span className="digits">
            {goalsOf(playerKicks)}<i>–</i>{goalsOf(opponentKicks)}
          </span>
        </div>
        <div className="side right">
          <div>
            <b>{opponent.name}</b>
            <KickDots kicks={opponentKicks} />
          </div>
          <Crest team={opponent} />
        </div>
      </header>

      <div className="match-body">
        <div className="pitch-wrap">
          <Pitch
            keeperTeam={shooting ? opponent : playerTeam}
            takerTeam={shooting ? playerTeam : opponent}
            keeperDive={keeperDive}
            ball={ball}
            ballFlying={ballFlying}
            aim={phase === 'aim' || phase === 'power' ? aim : null}
            onAimMove={phase === 'aim' ? setAim : null}
            onAimClick={phase === 'aim' ? lockAim : phase === 'power' ? shoot : null}
            zonePicking={phase === 'keep'}
            pickedZone={pickedZone}
            onPickZone={pickZone}
            banner={banner}
          />
          <p className="commentary">🎙 {line}</p>
        </div>

        <aside className="match-side">
          {phase === 'keep' || phase === 'keepFlight' ? (
            <div className="panel keep-panel">
              <b>You are in goal</b>
              <div className="countdown">{phase === 'keep' ? countdown : '⚽'}</div>
              <p>Tap a part of the goal before the kick (or Q W E / A S D). No choice = you stay in the middle.</p>
              <p className="picked">{pickedZone === null ? 'Staying in the middle' : `Diving ${ZONE_NAMES[pickedZone]}`}</p>
            </div>
          ) : (
            <div className="panel">
              <b>{phase === 'power' ? 'Power' : 'Your kick'}</b>
              <PowerMeter power={power} active={phase === 'power'} />
              {phase === 'power' && (
                <button type="button" className="btn shoot-btn" onClick={shoot}>
                  SHOOT
                </button>
              )}
              {phase === 'aim' && <p className="hint">Tap the goal to aim · Enter</p>}
            </div>
          )}

          <Notebook beliefs={beliefs} total={notesTotal} />
        </aside>
      </div>
    </div>
  )
}
