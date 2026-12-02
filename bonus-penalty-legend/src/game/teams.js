// Zones of the goal: 0 1 2 = top-left, top-center, top-right
//                    3 4 5 = bottom-left, bottom-center, bottom-right
// tendency = how often this team's takers shoot into each zone
// skill    = 0..1, better teams miss less and their keepers react better
// panenka  = chance of a cheeky chip down the middle

export const TEAMS = [
  { id: 'kaz', name: 'Kazakhstan', short: 'KAZ', shirt: '#00a6d6', trim: '#ffd400', skill: 0.55, panenka: 0.04, tendency: [1, 0.5, 2, 2.5, 1, 3] },
  { id: 'bra', name: 'Brazil', short: 'BRA', shirt: '#ffdf00', trim: '#009c3b', skill: 0.9, panenka: 0.08, tendency: [2.5, 0.5, 1.5, 2, 0.5, 3] },
  { id: 'arg', name: 'Argentina', short: 'ARG', shirt: '#75aadb', trim: '#ffffff', skill: 0.92, panenka: 0.06, tendency: [1, 0.5, 3, 3, 0.5, 1.5] },
  { id: 'fra', name: 'France', short: 'FRA', shirt: '#1f3a93', trim: '#ef4135', skill: 0.88, panenka: 0.05, tendency: [2, 0.5, 2, 2, 1, 2] },
  { id: 'eng', name: 'England', short: 'ENG', shirt: '#f5f5f5', trim: '#cf081f', skill: 0.8, panenka: 0.02, tendency: [1.5, 0.5, 1, 3, 0.5, 3] },
  { id: 'esp', name: 'Spain', short: 'ESP', shirt: '#c60b1e', trim: '#ffc400', skill: 0.86, panenka: 0.07, tendency: [3, 0.5, 1, 1.5, 1, 2] },
  { id: 'ger', name: 'Germany', short: 'GER', shirt: '#111111', trim: '#dd0000', skill: 0.87, panenka: 0.01, tendency: [2, 0.5, 2.5, 2, 0.5, 2] },
  { id: 'por', name: 'Portugal', short: 'POR', shirt: '#b5121b', trim: '#006600', skill: 0.85, panenka: 0.03, tendency: [1, 1, 3, 1.5, 0.5, 2.5] },
  { id: 'ita', name: 'Italy', short: 'ITA', shirt: '#0066b3', trim: '#ffffff', skill: 0.84, panenka: 0.1, tendency: [2, 0.5, 1, 2.5, 1, 2] },
  { id: 'ned', name: 'Netherlands', short: 'NED', shirt: '#f36c21', trim: '#21468b', skill: 0.82, panenka: 0.02, tendency: [1.5, 0.5, 2, 3, 0.5, 2] },
  { id: 'mar', name: 'Morocco', short: 'MAR', shirt: '#c1272d', trim: '#006233', skill: 0.78, panenka: 0.05, tendency: [1, 0.5, 1.5, 2.5, 1.5, 2.5] },
  { id: 'jpn', name: 'Japan', short: 'JPN', shirt: '#0b2a6f', trim: '#ffffff', skill: 0.76, panenka: 0.03, tendency: [2, 1, 2, 2, 1, 2] },
]

export const ROUNDS = ['Quarter-final', 'Semi-final', 'Final']

export const ZONE_NAMES = ['top left', 'top center', 'top right', 'bottom left', 'bottom center', 'bottom right']

export function getTeam(id) {
  return TEAMS.find((team) => team.id === id)
}

// three random opponents, the strongest one waits in the final
export function drawOpponents(playerTeamId) {
  const others = TEAMS.filter((team) => team.id !== playerTeamId)
  const shuffled = [...others].sort(() => Math.random() - 0.5).slice(0, 3)
  return shuffled.sort((a, b) => a.skill - b.skill)
}
