import { ZONE_NAMES } from '../game/teams.js'

export function Crest({ team, size = 44 }) {
  return (
    <span className="crest" style={{ width: size, height: size, background: team.shirt, borderColor: team.trim }}>
      <span style={{ color: team.trim }}>{team.short}</span>
    </span>
  )
}

// ● goal  ✕ missed  ○ still to take
export function KickDots({ kicks }) {
  const slots = Math.max(5, kicks.length)
  return (
    <div className="kick-dots">
      {Array.from({ length: slots }, (_, i) => {
        const kick = kicks[i]
        const state = kick === undefined ? 'empty' : kick === 'goal' ? 'scored' : 'missed'
        return <span key={i} className={`dot ${state}`}>{state === 'missed' ? '✕' : ''}</span>
      })}
    </div>
  )
}

export function PowerMeter({ power, active }) {
  return (
    <div className={active ? 'power active' : 'power'}>
      <div className="power-track">
        <div className="power-sweet" />
        <div className="power-danger" />
        <div className="power-fill" style={{ width: `${power}%` }} />
      </div>
      <div className="power-labels">
        <span>soft</span>
        <span>sweet spot</span>
        <span>too hard</span>
      </div>
    </div>
  )
}

// the keeper's notebook: what he thinks about your shooting
export function Notebook({ beliefs, total }) {
  const max = Math.max(...beliefs)
  return (
    <div className="notebook">
      <div className="notebook-head">
        <b>Keeper's notebook</b>
        <span>{total === 0 ? 'No notes yet' : `${total} shot${total === 1 ? '' : 's'} studied`}</span>
      </div>
      <div className="notebook-grid">
        {beliefs.map((value, zone) => (
          <div
            key={zone}
            className="notebook-cell"
            title={`He expects ${ZONE_NAMES[zone]}: ${value}%`}
            style={{ background: `rgba(239, 68, 68, ${0.08 + (value / (max || 1)) * 0.75})` }}
          >
            {value}%
          </div>
        ))}
      </div>
      <p>He dives where you usually shoot. Surprise him.</p>
    </div>
  )
}
