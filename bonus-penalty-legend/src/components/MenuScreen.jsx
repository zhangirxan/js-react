import { useState } from 'react'
import { TEAMS } from '../game/teams.js'
import { Crest } from './Widgets.jsx'

export default function MenuScreen({ career, onStart, onResetCareer }) {
  const [teamId, setTeamId] = useState('kaz')
  const accuracy = career.shots ? Math.round((career.goals / career.shots) * 100) : 0
  const saveRate = career.faced ? Math.round((career.saves / career.faced) * 100) : 0

  return (
    <div className="menu">
      <section className="hero">
        <p className="eyebrow">World Cup · Penalty shootouts only</p>
        <h1>
          Penalty <span>Legend</span>
        </h1>
        <p className="tagline">
          Three knockout rounds, nothing but penalties. The twist: <b>the goalkeeper keeps a notebook</b> on you.
          Shoot the same corner twice and he will be waiting there. Then swap the gloves on and stop theirs.
        </p>
      </section>

      <section className="card">
        <h2>Pick your nation</h2>
        <div className="team-grid">
          {TEAMS.map((team) => (
            <button
              key={team.id}
              type="button"
              className={team.id === teamId ? 'team active' : 'team'}
              onClick={() => setTeamId(team.id)}
            >
              <Crest team={team} size={38} />
              <span>{team.name}</span>
            </button>
          ))}
        </div>
        <button type="button" className="btn primary big" onClick={() => onStart(teamId)}>
          Start the World Cup
        </button>
      </section>

      <section className="how">
        <div>
          <b>1 · Aim</b>
          <p>Tap the goal where you want the ball to go.</p>
        </div>
        <div>
          <b>2 · Power</b>
          <p>Stop the bar in the green zone. Red = into the stands.</p>
        </div>
        <div>
          <b>3 · Keep</b>
          <p>Read the scouting report and pick your dive before the countdown ends.</p>
        </div>
      </section>

      <section className="card career">
        <h2>Your career</h2>
        <div className="career-stats">
          <div><span>{career.trophies}</span>trophies</div>
          <div><span>{career.tournaments}</span>tournaments</div>
          <div><span>{accuracy}%</span>penalties scored</div>
          <div><span>{saveRate}%</span>penalties saved</div>
        </div>
        {career.bestRun && <p className="muted">Best run: {career.bestRun}</p>}
        {career.tournaments > 0 && (
          <button type="button" className="btn ghost small" onClick={onResetCareer}>
            Reset career
          </button>
        )}
      </section>
    </div>
  )
}
