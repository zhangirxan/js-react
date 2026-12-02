import { useState } from 'react'
import MenuScreen from './components/MenuScreen.jsx'
import RoundScreen from './components/RoundScreen.jsx'
import MatchScreen from './components/MatchScreen.jsx'
import ResultScreen from './components/ResultScreen.jsx'
import useSound from './hooks/useSound.js'
import useCareer from './hooks/useCareer.js'
import { ROUNDS, drawOpponents, getTeam } from './game/teams.js'

const EMPTY_NOTEBOOK = [0, 0, 0, 0, 0, 0]
const EMPTY_STATS = { goals: 0, shots: 0, saves: 0, faced: 0 }

export default function App() {
  const sound = useSound()
  const { career, update: updateCareer, reset: resetCareer } = useCareer()

  const [screen, setScreen] = useState('menu') // menu | round | match | result
  const [playerTeam, setPlayerTeam] = useState(null)
  const [opponents, setOpponents] = useState([])
  const [round, setRound] = useState(0)
  const [results, setResults] = useState([])
  // the keepers share their notes for the whole tournament
  const [notebook, setNotebook] = useState(EMPTY_NOTEBOOK)
  const [stats, setStats] = useState(EMPTY_STATS)
  const [outcome, setOutcome] = useState(null)

  function startTournament(teamId) {
    setPlayerTeam(getTeam(teamId))
    setOpponents(drawOpponents(teamId))
    setRound(0)
    setResults([])
    setNotebook(EMPTY_NOTEBOOK)
    setStats(EMPTY_STATS)
    setOutcome(null)
    setScreen('round')
  }

  function recordShot(zone) {
    setNotebook((prev) => prev.map((count, i) => (i === zone ? count + 1 : count)))
  }

  function finishMatch(match) {
    const newStats = {
      goals: stats.goals + match.goals,
      shots: stats.shots + match.shots,
      saves: stats.saves + match.saves,
      faced: stats.faced + match.faced,
    }
    setStats(newStats)
    setResults([...results, match.score])

    const champion = match.won && round === ROUNDS.length - 1
    const tournamentOver = !match.won || champion

    if (!tournamentOver) {
      setRound(round + 1)
      setScreen('round')
      return
    }

    const reached = champion ? 'Champions' : ROUNDS[round]
    updateCareer((prev) => ({
      tournaments: prev.tournaments + 1,
      trophies: prev.trophies + (champion ? 1 : 0),
      goals: prev.goals + newStats.goals,
      shots: prev.shots + newStats.shots,
      saves: prev.saves + newStats.saves,
      faced: prev.faced + newStats.faced,
      bestRun: champion ? `Champions with ${playerTeam.name}` : prev.bestRun || `${reached} with ${playerTeam.name}`,
    }))

    setOutcome({ champion, reachedRound: round, eliminatedBy: match.won ? null : opponents[round] })
    setScreen('result')
  }

  return (
    <div className="app">
      <button type="button" className="mute" onClick={sound.toggleMute} aria-label={sound.muted ? 'Sound on' : 'Mute'}>
        {sound.muted ? '🔇' : '🔊'}
      </button>

      {screen === 'menu' && <MenuScreen career={career} onStart={startTournament} onResetCareer={resetCareer} />}

      {screen === 'round' && (
        <RoundScreen
          playerTeam={playerTeam}
          opponents={opponents}
          round={round}
          results={results}
          onPlay={() => setScreen('match')}
          onQuit={() => setScreen('menu')}
        />
      )}

      {screen === 'match' && (
        <MatchScreen
          key={round}
          playerTeam={playerTeam}
          opponent={opponents[round]}
          round={round}
          notebook={notebook}
          onShotTaken={recordShot}
          sound={sound}
          onFinish={finishMatch}
        />
      )}

      {screen === 'result' && (
        <ResultScreen
          champion={outcome.champion}
          playerTeam={playerTeam}
          reachedRound={outcome.reachedRound}
          eliminatedBy={outcome.eliminatedBy}
          tournamentStats={stats}
          onAgain={() => startTournament(playerTeam.id)}
          onMenu={() => setScreen('menu')}
        />
      )}
    </div>
  )
}
