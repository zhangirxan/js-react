import { ROUNDS, ZONE_NAMES } from '../game/teams.js'
import { Crest } from './Widgets.jsx'

function favouriteZones(team) {
  const total = team.tendency.reduce((s, w) => s + w, 0)
  return team.tendency
    .map((weight, zone) => ({ zone, percent: Math.round((weight / total) * 100) }))
    .sort((a, b) => b.percent - a.percent)
    .slice(0, 2)
}

export default function RoundScreen({ playerTeam, opponents, round, results, onPlay, onQuit }) {
  const opponent = opponents[round]
  const tips = favouriteZones(opponent)

  return (
    <div className="round">
      <div className="bracket">
        {ROUNDS.map((name, i) => {
          const result = results[i]
          let state = i === round ? 'current' : i < round ? 'done' : 'next'
          return (
            <div key={name} className={`bracket-step ${state}`}>
              <span className="bracket-name">{name}</span>
              <span className="bracket-match">
                {playerTeam.short} vs {opponents[i].short}
              </span>
              <span className="bracket-score">{result ? `${result[0]}–${result[1]} pens` : i === round ? 'Next up' : '—'}</span>
            </div>
          )
        })}
      </div>

      <section className="versus card">
        <div className="versus-team">
          <Crest team={playerTeam} size={72} />
          <b>{playerTeam.name}</b>
        </div>
        <div className="versus-mid">
          <span className="eyebrow">{ROUNDS[round]}</span>
          <span className="vs">VS</span>
        </div>
        <div className="versus-team">
          <Crest team={opponent} size={72} />
          <b>{opponent.name}</b>
        </div>
      </section>

      <section className="card scouting">
        <h2>Scouting report</h2>
        <p>
          {opponent.name} takers prefer <b>{ZONE_NAMES[tips[0].zone]}</b> ({tips[0].percent}%) and{' '}
          <b>{ZONE_NAMES[tips[1].zone]}</b> ({tips[1].percent}%).
          {opponent.panenka >= 0.06 && ' Watch out — they like a cheeky Panenka down the middle.'}
        </p>
        <p className="muted">
          Their keeper: {round === 0 ? 'still learning — easy to fool.' : round === 1 ? 'studies your notes carefully.' : 'a final boss who remembers everything.'}
        </p>
      </section>

      <div className="round-actions">
        <button type="button" className="btn ghost" onClick={onQuit}>
          Back to menu
        </button>
        <button type="button" className="btn primary big" onClick={onPlay}>
          Walk to the spot
        </button>
      </div>
    </div>
  )
}
