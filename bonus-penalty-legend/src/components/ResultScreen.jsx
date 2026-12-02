import { ROUNDS } from '../game/teams.js'
import { Crest } from './Widgets.jsx'

const CONFETTI_COLORS = ['#facc15', '#22c55e', '#38bdf8', '#f472b6', '#fb923c', '#ffffff']

function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 70 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${Math.random() * 100}%`,
            background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            animationDelay: `${Math.random() * 2.5}s`,
            animationDuration: `${2.5 + Math.random() * 2}s`,
            transform: `rotate(${Math.random() * 360}deg)`,
          }}
        />
      ))}
    </div>
  )
}

export default function ResultScreen({ champion, playerTeam, reachedRound, eliminatedBy, tournamentStats, onAgain, onMenu }) {
  const accuracy = tournamentStats.shots ? Math.round((tournamentStats.goals / tournamentStats.shots) * 100) : 0

  return (
    <div className="result">
      {champion && <Confetti />}
      <section className="card result-card">
        {champion ? (
          <>
            <div className="trophy" aria-hidden="true">🏆</div>
            <h1>World Champions!</h1>
            <p>
              <b>{playerTeam.name}</b> win the cup on penalties. The keeper's notebook was useless against you.
            </p>
          </>
        ) : (
          <>
            <Crest team={eliminatedBy} size={64} />
            <h1>Out in the {ROUNDS[reachedRound].toLowerCase()}</h1>
            <p>
              {eliminatedBy.name} knock out {playerTeam.name}. Tip: check the notebook — he probably knew where you
              were going.
            </p>
          </>
        )}

        <div className="career-stats">
          <div><span>{tournamentStats.goals}/{tournamentStats.shots}</span>penalties scored</div>
          <div><span>{accuracy}%</span>accuracy</div>
          <div><span>{tournamentStats.saves}</span>saves made</div>
        </div>

        <div className="round-actions">
          <button type="button" className="btn ghost" onClick={onMenu}>
            Menu
          </button>
          <button type="button" className="btn primary big" onClick={onAgain}>
            {champion ? 'Defend the title' : 'Try again'}
          </button>
        </div>
      </section>
    </div>
  )
}
