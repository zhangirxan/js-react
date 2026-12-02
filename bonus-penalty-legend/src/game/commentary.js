const LINES = {
  goal: [
    'GOOOAL! Into the net like a pizza delivery!',
    'The keeper went for a walk. Goal!',
    'Ice in the veins. That is a goal.',
    'Top bins? Close enough. GOAL!',
    'The net is still shaking. What a hit!',
  ],
  saved: [
    'SAVED! The keeper read that like a bedtime story.',
    'Denied! He knew exactly where you were going.',
    'The keeper flies… and parries it away!',
    'Saved! Somebody check his notebook.',
  ],
  over: ['Over the bar! That ball is now in orbit.', 'Way too much power — row Z says thank you.', 'Skyed it. The pigeons are nervous.'],
  wide: ['Wide! The post didn\'t even get a chance.', 'Off target. The cameraman ducks.', 'Wide of the mark. Ouch.'],
  post: ['OFF THE POST! The whole stadium gasps.', 'Clang! The woodwork says no.', 'The post saves it. Painful.'],
  keeperSave: [
    'WHAT A SAVE! Your gloves are on fire!',
    'You guessed right — big save!',
    'Saved! The scouting report paid off.',
    'You stood tall and stopped it!',
  ],
  keeperGoal: [
    'They score. Nothing you could do.',
    'Wrong way! The ball goes in.',
    'Calm finish from the spot.',
    'Goal for them. Shake it off.',
  ],
  keeperMiss: ['They miss! Pressure is a funny thing.', 'Over the bar from them! Lucky escape.', 'Wide! You didn\'t even need to dive.'],
  panenka: ['A PANENKA?! The audacity!', 'He chipped it down the middle — cheeky!'],
}

export function comment(type) {
  const options = LINES[type]
  return options[Math.floor(Math.random() * options.length)]
}
