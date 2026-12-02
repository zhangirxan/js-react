import { useRef } from 'react'
import { BALL_SPOT, GOAL, colOf, zoneCenter } from '../game/engine.js'

const KEEPER_HOME = { x: 400, y: GOAL.bottom }

// where the keeper's body ends up after diving to a zone
function keeperTransform(zone) {
  if (zone === null || zone === undefined) return 'translate(0px, 0px) rotate(0deg)'
  const target = zoneCenter(zone)
  const dx = target.x - KEEPER_HOME.x
  const dy = target.y - (KEEPER_HOME.y - 70)
  const col = colOf(zone)
  const angle = col === 0 ? -68 : col === 2 ? 68 : 0
  return `translate(${dx}px, ${dy}px) rotate(${angle}deg)`
}

function Keeper({ shirt, trim, dive }) {
  return (
    <g className="keeper" style={{ transform: keeperTransform(dive) }}>
      <g transform={`translate(${KEEPER_HOME.x} ${KEEPER_HOME.y})`}>
        {/* legs */}
        <rect x="-16" y="-48" width="12" height="48" rx="5" fill="#1b1b1b" />
        <rect x="4" y="-48" width="12" height="48" rx="5" fill="#1b1b1b" />
        {/* body */}
        <rect x="-22" y="-108" width="44" height="64" rx="12" fill={shirt} stroke={trim} strokeWidth="4" />
        {/* arms up */}
        <rect x="-44" y="-138" width="12" height="54" rx="6" fill={shirt} transform="rotate(-22 -38 -110)" />
        <rect x="32" y="-138" width="12" height="54" rx="6" fill={shirt} transform="rotate(22 38 -110)" />
        {/* gloves */}
        <circle cx="-50" cy="-140" r="9" fill="#c6ff3d" />
        <circle cx="50" cy="-140" r="9" fill="#c6ff3d" />
        {/* head */}
        <circle cx="0" cy="-124" r="16" fill="#e8b48a" />
        <path d="M-16 -128 a16 16 0 0 1 32 0 z" fill="#2b1a10" />
      </g>
    </g>
  )
}

function Taker({ shirt, trim, kicking }) {
  return (
    <g className={kicking ? 'taker kicking' : 'taker'} transform="translate(470 500)">
      <rect x="-12" y="-46" width="10" height="46" rx="4" fill="#1b1b1b" />
      <rect x="2" y="-46" width="10" height="46" rx="4" fill="#1b1b1b" className="taker-leg" />
      <rect x="-18" y="-100" width="36" height="58" rx="10" fill={shirt} stroke={trim} strokeWidth="3" />
      <circle cx="0" cy="-114" r="14" fill="#c99872" />
    </g>
  )
}

export default function Pitch({
  keeperTeam,
  takerTeam,
  keeperDive,
  ball,
  ballFlying,
  aim,
  onAimMove,
  onAimClick,
  zonePicking,
  pickedZone,
  onPickZone,
  banner,
}) {
  const svgRef = useRef(null)

  // screen pixels -> SVG coordinates
  function toSvgPoint(event) {
    const svg = svgRef.current
    const point = svg.createSVGPoint()
    point.x = event.clientX
    point.y = event.clientY
    return point.matrixTransform(svg.getScreenCTM().inverse())
  }

  const ballScale = ballFlying ? 0.55 : 1
  const ballStyle = {
    transform: `translate(${ball.x}px, ${ball.y}px) scale(${ballScale})`,
    transition: ballFlying ? 'transform 0.55s cubic-bezier(.2,.7,.3,1)' : 'none',
  }

  return (
    <svg
      ref={svgRef}
      className={onAimClick ? 'pitch aiming' : 'pitch'}
      viewBox="0 0 800 520"
      onPointerMove={onAimMove ? (e) => onAimMove(toSvgPoint(e)) : undefined}
      onClick={onAimClick ? (e) => onAimClick(toSvgPoint(e)) : undefined}
      role="img"
      aria-label="Penalty area"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#020a14" />
          <stop offset="1" stopColor="#0b2236" />
        </linearGradient>
        <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1f7a3a" />
          <stop offset="1" stopColor="#0f4d22" />
        </linearGradient>
        <pattern id="crowd" width="14" height="12" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="2.6" fill="#3b4a63" />
          <circle cx="11" cy="9" r="2.6" fill="#28344a" />
        </pattern>
        <pattern id="net" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M0 0L16 16M16 0L0 16" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
        </pattern>
        <radialGradient id="flood" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="rgba(255,250,220,0.9)" />
          <stop offset="1" stopColor="rgba(255,250,220,0)" />
        </radialGradient>
      </defs>

      {/* stadium */}
      <rect width="800" height="520" fill="url(#sky)" />
      <rect y="30" width="800" height="200" fill="url(#crowd)" opacity="0.9" />
      <rect y="30" width="800" height="200" fill="url(#crowd)" opacity="0.5" className="crowd-bounce" />
      <rect y="222" width="800" height="14" fill="#c81d25" />
      <text x="400" y="233" textAnchor="middle" className="ad-board">PENALTY LEGEND · WORLD CUP · PENALTY LEGEND · WORLD CUP</text>
      <circle cx="60" cy="20" r="70" fill="url(#flood)" />
      <circle cx="740" cy="20" r="70" fill="url(#flood)" />

      {/* grass with stripes */}
      <rect y="236" width="800" height="284" fill="url(#grass)" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} y={236 + i * 60} width="800" height="30" fill="rgba(255,255,255,0.04)" />
      ))}
      <path d="M90 520 L190 330 L610 330 L710 520" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="3" />
      <line x1="120" y1={GOAL.bottom} x2="680" y2={GOAL.bottom} stroke="rgba(255,255,255,0.75)" strokeWidth="3" />
      <ellipse cx={BALL_SPOT.x} cy={BALL_SPOT.y + 16} rx="6" ry="3" fill="#fff" />

      {/* goal: net, posts, crossbar */}
      <rect x={GOAL.left} y={GOAL.top} width={GOAL.right - GOAL.left} height={GOAL.bottom - GOAL.top} fill="rgba(0,0,0,0.35)" />
      <rect x={GOAL.left} y={GOAL.top} width={GOAL.right - GOAL.left} height={GOAL.bottom - GOAL.top} fill="url(#net)" />
      <rect x={GOAL.left - 9} y={GOAL.top - 9} width="9" height={GOAL.bottom - GOAL.top + 9} fill="#f4f4f4" />
      <rect x={GOAL.right} y={GOAL.top - 9} width="9" height={GOAL.bottom - GOAL.top + 9} fill="#f4f4f4" />
      <rect x={GOAL.left - 9} y={GOAL.top - 9} width={GOAL.right - GOAL.left + 18} height="9" fill="#f4f4f4" />

      {/* zones to dive to when the player keeps goal */}
      {zonePicking &&
        [0, 1, 2, 3, 4, 5].map((zone) => {
          const w = (GOAL.right - GOAL.left) / 3
          const h = (GOAL.bottom - GOAL.top) / 2
          return (
            <rect
              key={zone}
              className={pickedZone === zone ? 'zone picked' : 'zone'}
              x={GOAL.left + (zone % 3) * w + 3}
              y={GOAL.top + Math.floor(zone / 3) * h + 3}
              width={w - 6}
              height={h - 6}
              rx="10"
              onClick={(e) => {
                e.stopPropagation()
                onPickZone(zone)
              }}
            />
          )
        })}

      <Keeper shirt={keeperTeam.shirt} trim={keeperTeam.trim} dive={keeperDive} />
      <Taker shirt={takerTeam.shirt} trim={takerTeam.trim} kicking={ballFlying} />

      {/* aim */}
      {aim && (
        <g className="crosshair" transform={`translate(${aim.x} ${aim.y})`}>
          <circle r="18" />
          <line x1="-26" y1="0" x2="-10" y2="0" />
          <line x1="10" y1="0" x2="26" y2="0" />
          <line x1="0" y1="-26" x2="0" y2="-10" />
          <line x1="0" y1="10" x2="0" y2="26" />
        </g>
      )}

      {/* ball */}
      <g style={ballStyle}>
        <circle r="15" fill="#fff" stroke="#0b1d12" strokeWidth="2" />
        <path d="M0 -7 l7 5 -3 8 h-8 l-3 -8z" fill="#0b1d12" />
      </g>

      {banner && (
        <g className={`banner banner-${banner.tone}`}>
          <text x="400" y="200" textAnchor="middle">{banner.text}</text>
        </g>
      )}
    </svg>
  )
}
