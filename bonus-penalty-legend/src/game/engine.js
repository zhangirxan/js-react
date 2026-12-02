// All the football maths. Pure functions, no React here.

// goal frame in SVG coordinates (the pitch viewBox is 800 x 520)
export const GOAL = { left: 170, right: 630, top: 110, bottom: 320 }
export const BALL_SPOT = { x: 400, y: 470 }

const ZONE_W = (GOAL.right - GOAL.left) / 3
const ZONE_H = (GOAL.bottom - GOAL.top) / 2

export function zoneCenter(zone) {
  const col = zone % 3
  const row = Math.floor(zone / 3)
  return { x: GOAL.left + ZONE_W * (col + 0.5), y: GOAL.top + ZONE_H * (row + 0.5) }
}

export function pointToZone(x, y) {
  const col = Math.min(2, Math.max(0, Math.floor((x - GOAL.left) / ZONE_W)))
  const row = y < GOAL.top + ZONE_H ? 0 : 1
  return row * 3 + col
}

export const colOf = (zone) => zone % 3
export const rowOf = (zone) => Math.floor(zone / 3)

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

// roughly bell-shaped random number between -1 and 1
function wobble() {
  return (Math.random() + Math.random() + Math.random()) / 1.5 - 1
}

function pickWeighted(weights) {
  const total = weights.reduce((sum, w) => sum + w, 0)
  let roll = Math.random() * total
  for (let i = 0; i < weights.length; i++) {
    roll -= weights[i]
    if (roll <= 0) return i
  }
  return weights.length - 1
}

// ---------------- the keeper that learns ----------------

// notebook[zone] = how many times the player shot there. The keeper dives more often
// to the player's favourite zones; in later rounds he trusts his notes more.
export function keeperGuess(notebook, difficulty) {
  const learning = 0.6 + difficulty * 1.4
  const weights = notebook.map((count) => 1 + count * learning)
  weights[1] *= 0.5 // keepers rarely expect a shot right under the bar
  return pickWeighted(weights)
}

// percentages the keeper "believes", used for the heatmap
export function keeperBeliefs(notebook, difficulty) {
  const learning = 0.6 + difficulty * 1.4
  const weights = notebook.map((count, zone) => (1 + count * learning) * (zone === 1 ? 0.5 : 1))
  const total = weights.reduce((sum, w) => sum + w, 0)
  return weights.map((w) => Math.round((w / total) * 100))
}

// ---------------- player shoots ----------------

// target = where the player aimed, power = 0..100 from the meter
export function resolvePlayerShot({ target, power, keeperZone, difficulty, pressure }) {
  // the harder you hit, the less accurate; sudden death makes legs shake
  const spread = 8 + Math.max(0, power - 72) * 1.7 + pressure * 12
  const ball = {
    x: target.x + wobble() * spread,
    y: target.y + wobble() * spread * 0.7 - Math.max(0, power - 88) * 7, // too hard -> it rises
  }

  const nearPost =
    Math.abs(ball.x - GOAL.left) < 9 || Math.abs(ball.x - GOAL.right) < 9 || Math.abs(ball.y - GOAL.top) < 9
  const outside = ball.x < GOAL.left || ball.x > GOAL.right || ball.y < GOAL.top

  if (outside || (nearPost && Math.random() < 0.5)) {
    if (nearPost) return { result: 'post', ball, zone: null }
    return { result: ball.y < GOAL.top ? 'over' : 'wide', ball, zone: null }
  }

  const zone = pointToZone(ball.x, ball.y)
  const sameColumn = colOf(zone) === colOf(keeperZone)

  if (!sameColumn) return { result: 'goal', ball, zone }

  let saveChance = rowOf(zone) === rowOf(keeperZone) ? 0.78 : 0.42
  saveChance -= (power - 55) / 110 // a strong shot is harder to stop
  if (zone === 0 || zone === 2) saveChance -= 0.18 // top corners — postage stamp
  if (power < 35) saveChance += 0.3 // a weak roller
  saveChance *= 0.8 + difficulty * 0.2

  const saved = Math.random() < clamp(saveChance, 0.05, 0.95)
  return { result: saved ? 'saved' : 'goal', ball, zone }
}

// ---------------- player keeps goal ----------------

export function opponentShot(team, pressure) {
  // a little miss chance, bigger under pressure
  const missChance = 0.14 - team.skill * 0.09 + pressure * 0.05
  const isPanenka = Math.random() < team.panenka
  const zone = isPanenka ? 1 : pickWeighted(team.tendency)
  const power = isPanenka ? 30 : 60 + Math.random() * 35

  const center = zoneCenter(zone)
  const ball = { x: center.x + wobble() * 50, y: center.y + wobble() * 35 }

  if (!isPanenka && Math.random() < missChance) {
    const high = Math.random() < 0.5
    return {
      zone,
      power,
      isPanenka,
      missed: high ? 'over' : 'wide',
      ball: high ? { x: ball.x, y: GOAL.top - 30 } : { x: ball.x < 400 ? GOAL.left - 30 : GOAL.right + 30, y: ball.y },
    }
  }
  return { zone, power, isPanenka, missed: null, ball }
}

// chosenZone = null when the player didn't move
export function resolvePlayerSave(shot, chosenZone, team) {
  if (shot.missed) return shot.missed

  const dive = chosenZone ?? 4 // standing still = staying in the middle
  if (shot.isPanenka) return colOf(dive) === 1 ? 'saved' : 'goal'
  if (colOf(dive) !== colOf(shot.zone)) return 'goal'

  let saveChance = dive === shot.zone ? 0.82 : 0.33
  saveChance -= (shot.power - 60) / 140
  saveChance -= team.skill * 0.08
  return Math.random() < clamp(saveChance, 0.05, 0.92) ? 'saved' : 'goal'
}

// ---------------- shootout rules ----------------

const goals = (kicks) => kicks.filter((kick) => kick === 'goal').length

// returns 'player', 'opponent' or null (not decided yet)
export function shootoutWinner(playerKicks, opponentKicks) {
  const p = goals(playerKicks)
  const o = goals(opponentKicks)

  // first 5 each: stop as soon as one side can't catch up
  if (playerKicks.length <= 5 && opponentKicks.length <= 5) {
    const playerLeft = 5 - playerKicks.length
    const opponentLeft = 5 - opponentKicks.length
    if (p + playerLeft < o) return 'opponent'
    if (o + opponentLeft < p) return 'player'
    if (playerLeft === 0 && opponentLeft === 0 && p !== o) return p > o ? 'player' : 'opponent'
    return null
  }

  // sudden death: after each pair
  if (playerKicks.length === opponentKicks.length && p !== o) return p > o ? 'player' : 'opponent'
  return null
}

export function isSuddenDeath(playerKicks, opponentKicks) {
  return playerKicks.length >= 5 && opponentKicks.length >= 5
}
