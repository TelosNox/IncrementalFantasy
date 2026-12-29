// The journey through Disc 1 as a time loop: data and texts only.

export type Kind = 'guards' | 'fights' | 'terrain' | 'errands' | 'talk'
export const KINDS: Kind[] = ['guards', 'fights', 'terrain', 'errands', 'talk']

export const KIND_INFO: Record<Kind, { name: string; color: string }> = {
  guards: { name: 'Guards', color: '#6fa8ff' },
  fights: { name: 'Fights', color: '#ff7f6b' },
  terrain: { name: 'Terrain', color: '#8fd16a' },
  errands: { name: 'Errands', color: '#ffc45a' },
  talk: { name: 'Talk', color: '#cf9bff' },
}

export type HeroId = 'claude' | 'barrel' | 'tofa' | 'airis' | 'herring' | 'wifi' | 'vincent' | 'cider'

export interface HeroDef {
  id: HeroId
  name: string
  /** What this hero is good at, on the road and inside the reactor. */
  skills: [Kind, Kind]
}

/** In the order they show up: five from the start, one more at every reunion. */
export const HEROES: HeroDef[] = [
  { id: 'claude', name: 'Claude', skills: ['fights', 'talk'] },
  { id: 'barrel', name: 'Barrel', skills: ['guards', 'terrain'] },
  { id: 'tofa', name: 'Tofa', skills: ['fights', 'errands'] },
  { id: 'airis', name: 'Air is...', skills: ['terrain', 'talk'] },
  { id: 'herring', name: 'Red Herring', skills: ['guards', 'talk'] },
  { id: 'wifi', name: 'Wi-Fi', skills: ['errands', 'talk'] },
  { id: 'vincent', name: 'Vin Cent', skills: ['guards', 'fights'] },
  { id: 'cider', name: 'Cider', skills: ['terrain', 'errands'] },
]
export const hero = (id: HeroId): HeroDef => HEROES.find((h) => h.id === id)!

export type StationId = 'raid' | 'forge' | 'fort' | 'ranch' | 'bar' | 'stage'

export interface StationDef {
  id: StationId
  name: string
  /** The obstacle it makes shorter. The fort slows the Meteor instead. */
  helps: Kind | 'time'
  /** What every round delivers to the next station in the ring. */
  goods: string
  /** Steps that must have been passed once before it opens. */
  opens: number
  /** Levels it is worth from the moment it opens, so that a late station helps at once. */
  start: number
  color: string
  /** One line: what to do in there. */
  task: string
}

/** The ring: every station delivers to the next one, the last one to the first. */
export const RING: StationId[] = ['raid', 'forge', 'fort', 'ranch', 'bar', 'stage']

export const STATIONS: Record<StationId, StationDef> = {
  raid: { id: 'raid', name: 'Reactor', helps: 'guards', goods: 'Materia', opens: 1, start: 0, color: '#58d98c', task: 'You cannot open every door. Which ones are worth it?' },
  forge: { id: 'forge', name: 'Forge', helps: 'fights', goods: 'Old sword', opens: 3, start: 0, color: '#ff9a5a', task: 'Put three Materia in the best order.' },
  fort: { id: 'fort', name: 'Fort Condo', helps: 'time', goods: 'Egg', opens: 18, start: 3, color: '#ff6f8f', task: 'Place the throwers along the path of the Meteor.' },
  ranch: { id: 'ranch', name: 'Choco Ranch', helps: 'terrain', goods: 'Messenger', opens: 12, start: 6, color: '#f0c33c', task: 'Which two parents make the missing bird?' },
  bar: { id: 'bar', name: 'Bar', helps: 'errands', goods: 'Cloth', opens: 4, start: 0, color: '#c98b5a', task: 'Take one of three jobs.' },
  stage: { id: 'stage', name: 'Theater', helps: 'talk', goods: 'Uniform', opens: 24, start: 10, color: '#e07ab8', task: 'A duel of words. Who has the better comeback?' },
}

export interface BossDef {
  name: string
  art: string
  hint: string
  /** Three attacks, `right` is the index of the one that works. */
  attacks: [string, string, string]
  right: number
  /** What happens with a wrong attack, by attack. */
  fails: [string, string, string]
}

export interface PlaceDef {
  id: string
  name: string
  color: string
  ways: Record<Kind, string>
  choke: { kind: Kind; name: string }
  boss: BossDef
}

export const PLACES: PlaceDef[] = [
  {
    id: 'reactor_row', name: 'Reactor Row', color: '#4f9d70',
    ways: { guards: 'The front gate', fights: 'Rat alley', terrain: 'Cooling pipes', errands: 'Deliver a pizza', talk: 'Barrel’s speech' },
    choke: { kind: 'guards', name: 'The night shift' },
    boss: {
      name: 'Vaultron, Landlord', art: 'vaultron', hint: 'His tail is up. It hums.', right: 1,
      attacks: ['Attack right now', 'Wait until it drops', 'Offer to pay rent'],
      fails: ['The tail was a laser.', '', 'He wants a deposit too.'],
    },
  },
  {
    id: 'bargain_bazaar', name: 'Bargain Bazaar', color: '#c9558f',
    ways: { guards: 'The bouncer', fights: 'Discount brawl', terrain: 'Over the awnings', errands: 'Fetch three wigs', talk: 'A pushy salesman' },
    choke: { kind: 'errands', name: 'The dress code' },
    boss: {
      name: 'Fort Knoxious', art: 'fort_knoxious', hint: 'Steel all over. One tiny keyhole.', right: 2,
      attacks: ['The biggest sword', 'Shout a password', 'Tofa’s hairpin'],
      fails: ['Clang.', 'It was “password”. They changed it.', ''],
    },
  },
  {
    id: 'megacorp_tower', name: 'MegaCorp Tower', color: '#4b7fd4',
    ways: { guards: 'The lobby', fights: 'The express lift', terrain: '59 floors of stairs', errands: 'Deliver the mail', talk: 'A quick meeting' },
    choke: { kind: 'fights', name: 'Human Resources' },
    boss: {
      name: 'Blandzilla', art: 'blandzilla', hint: 'So dull that Barrel nods off.', right: 0,
      attacks: ['Coffee first', 'Stare it down', 'Ask about its job'],
      fails: ['', 'Zzz.', 'Forty slides.'],
    },
  },
  {
    id: 'quaintsville', name: 'Quaintsville', color: '#a8854a',
    ways: { guards: 'Neighborhood watch', fights: 'Angry geese', terrain: 'The scenic route', errands: 'Grandma’s groceries', talk: 'Claude’s flashback' },
    choke: { kind: 'guards', name: 'Ticket inspectors' },
    boss: {
      name: 'Baron Bale', art: 'kindlebale', hint: 'He is bone dry.', right: 1,
      attacks: ['Water magic', 'A single match', 'Pull out a straw'],
      fails: ['Now he is bigger.', '', 'It was the wrong straw.'],
    },
  },
  {
    id: 'squelchlands', name: 'The Squelchlands', color: '#7d9a55',
    ways: { guards: 'The toll frog', fights: 'Mud crabs', terrain: 'Straight through', errands: 'Find a lost boot', talk: 'A chatty ferryman' },
    choke: { kind: 'terrain', name: 'The deep swamp' },
    boss: {
      name: 'The Toll Worm', art: 'worm', hint: 'It hears every step.', right: 2,
      attacks: ['Run', 'Tiptoe', 'Swing on a vine'],
      fails: ['It runs better.', 'It heard that.', ''],
    },
  },
  {
    id: 'ore_snore', name: 'The Ore Snore', color: '#8d74ad',
    ways: { guards: 'The picket line', fights: 'Bats on a break', terrain: 'The mine cart', errands: 'A lost pickaxe', talk: 'The guided tour' },
    choke: { kind: 'fights', name: 'Very big dust bunnies' },
    boss: {
      name: 'Big Funkus', art: 'funkus', hint: 'It sleeps right in the exit.', right: 0,
      attacks: ['Step over it', 'Wake it politely', 'Attack'],
      fails: ['', 'It was not polite.', 'Awake. And paid overtime.'],
    },
  },
  {
    id: 'port_bombast', name: 'Port Bombast', color: '#4fa3a5',
    ways: { guards: 'Join the parade', fights: 'Bored sailors', terrain: 'Climb the cannon', errands: 'Polish the cannon', talk: 'The admiral’s toast' },
    choke: { kind: 'guards', name: 'Boarding control' },
    boss: {
      name: 'Captain Kaboom', art: 'shortfuse', hint: 'His fuse is lit. It is very short.', right: 2,
      attacks: ['Charge', 'A big hug', 'Step back first'],
      fails: ['Boom.', 'Warm. Then boom.', ''],
    },
  },
  {
    id: 'costa_del_sofa', name: 'Costa del Sofa', color: '#e9c280',
    ways: { guards: 'The lifeguards', fights: 'Seagull gang', terrain: 'Very hot sand', errands: 'Fetch ice cream', talk: 'A time-share offer' },
    choke: { kind: 'errands', name: 'Reserve eight towels' },
    boss: {
      name: 'Her Jelliness', art: 'jellyphase', hint: 'She stings whatever touches her.', right: 1,
      attacks: ['Punch her', 'Throw sand from afar', 'Shake her hand'],
      fails: ['Ow.', '', 'Ow, but polite.'],
    },
  },
  {
    id: 'fizz_saucer', name: 'Fizz Saucer', color: '#a26fe0',
    ways: { guards: 'Ticket control', fights: 'The arena', terrain: 'The roller coaster', errands: 'Win a plush toy', talk: 'A date with a mascot' },
    choke: { kind: 'talk', name: 'The opening show' },
    boss: {
      name: 'Espresso Express', art: 'caffiend', hint: 'It is far too awake.', right: 2,
      attacks: ['Race it', 'Wait until it sleeps', 'Serve it decaf'],
      fails: ['It lapped you.', 'It never does.', ''],
    },
  },
  {
    id: 'stargazer_gulch', name: 'Stargazer Gulch', color: '#cf6c3f',
    ways: { guards: 'The bonfire watch', fights: 'Cactus corner', terrain: 'The red cliffs', errands: 'Firewood duty', talk: 'An elder’s life story' },
    choke: { kind: 'fights', name: 'The coyote choir' },
    boss: {
      name: 'The Grand Pilferret', art: 'pilferret', hint: 'It takes whatever you hold.', right: 0,
      attacks: ['Fight bare-handed', 'Swing the big sword', 'Offer it some Gil'],
      fails: ['', 'Its sword now.', 'It took the wallet.'],
    },
  },
  {
    id: 'mount_nibble', name: 'Mount Nibble', color: '#cfdfee',
    ways: { guards: 'The goat patrol', fights: 'Frost pigeons', terrain: 'The rope bridge', errands: 'Carry a yak', talk: 'A yodeling duel' },
    choke: { kind: 'terrain', name: 'The other rope bridge' },
    boss: {
      name: 'Slime of the Times', art: 'mitoslime', hint: 'Cut it, and there are two.', right: 1,
      attacks: ['Cut it', 'Freeze it', 'Cut both'],
      fails: ['Now there are two.', '', 'Four.'],
    },
  },
  {
    id: 'blastoff_burg', name: 'Blastoff Burg', color: '#a34d3a',
    ways: { guards: 'Launch security', fights: 'Loose robots', terrain: 'The launch tower', errands: 'Find a rocket bolt', talk: 'Tea with a pilot' },
    choke: { kind: 'talk', name: 'A very long countdown' },
    boss: {
      name: 'Houston, a Problem', art: 'safeguard', hint: 'A cable runs to the wall.', right: 0,
      attacks: ['Pull the plug', 'Count along', 'Press the red button'],
      fails: ['', '…three, two, ouch.', 'That was the launch.'],
    },
  },
  {
    id: 'ancient_attic', name: 'Ancient Attic', color: '#5fb58b',
    ways: { guards: 'Dusty statues', fights: 'Moths of doom', terrain: 'Sideways stairs', errands: 'Move eleven boxes', talk: 'Talking portraits' },
    choke: { kind: 'guards', name: 'The clock guards' },
    boss: {
      name: 'The Thing in the Attic', art: 'boolinen', hint: 'Something wears a bed sheet.', right: 2,
      attacks: ['Say boo', 'Hide under a bed', 'Pull off the sheet'],
      fails: ['It says it better.', 'It lives there.', ''],
    },
  },
]

/** Where Disc 1 ends. */
export const FINAL = { id: 'ghosttown_estates', name: 'Ghosttown Estates', color: '#bdb4ee' }

export type ItemId = 'cap' | 'sword' | 'choco' | 'skates' | 'stache'

/** Things to find at the end of a detour. They help as soon as somebody has them. */
export interface ItemDef {
  id: ItemId
  name: string
  art: string
  kind: Kind
  /** Obstacles of this kind take this many times less. Bosses are fights too, so the sword cuts less. */
  cut: number
  /** The prize of a side quest: stays with you for good. The others are gone when the Meteor falls. */
  stays?: true
}

export const ITEMS: ItemDef[] = [
  { id: 'cap', name: 'MegaCorp cap', art: 'cap', kind: 'guards', cut: 4 },
  { id: 'sword', name: 'Bigger sword', art: 'sword', kind: 'fights', cut: 2, stays: true },
  { id: 'choco', name: 'Lost Choco', art: 'choco_milk', kind: 'terrain', cut: 4 },
  { id: 'skates', name: 'Roller skates', art: 'skates', kind: 'errands', cut: 4, stays: true },
  { id: 'stache', name: 'Fake mustache', art: 'stache', kind: 'talk', cut: 4 },
]
export const item = (id: ItemId): ItemDef => ITEMS.find((i) => i.id === id)!

export const ROUTES: Record<'road' | 'side' | 'detour' | 'quest' | 'short', { name: string; about: string }> = {
  road: { name: 'Main road', about: 'Two obstacles, ten hours of walking, and crates' },
  side: { name: 'Side road', about: 'Two other obstacles, ten hours of walking, and more crates' },
  detour: { name: 'Detour', about: 'The longest walk, but there is something to find' },
  quest: { name: 'Side quest', about: 'Very hard, but only once: what you find stays with you for good, and the way turns into a side road with crates' },
  short: { name: 'Shortcut', about: 'One hard obstacle, no walking, nothing to pick up' },
}

// --- Forge ------------------------------------------------------------------

export type OrbType = 'fire' | 'double' | 'echo' | 'opener' | 'finale' | 'ice' | 'poison' | 'rainbow'
export const ORBS: Record<OrbType, { name: string; color: string; text: (n: number) => string }> = {
  fire: { name: 'Fire', color: '#ff6a5a', text: (n) => `+${n}` },
  double: { name: 'Double', color: '#62b6ff', text: () => 'next one ×2' },
  echo: { name: 'Echo', color: '#58d98c', text: () => 'repeats the last' },
  opener: { name: 'Opener', color: '#ffd34f', text: (n) => `+${n} if first` },
  finale: { name: 'Finale', color: '#cf9bff', text: (n) => `+${n} if last` },
  ice: { name: 'Ice', color: '#b6f0ff', text: (n) => `+${n}, ×2 after Fire` },
  poison: { name: 'Poison', color: '#7fae3a', text: (n) => `+${n}, next one −5` },
  rainbow: { name: 'Rainbow', color: '#ff8fc7', text: (n) => `+${n} if all differ` },
}

// --- Fort Condo -------------------------------------------------------------

export type ThrowerId = 'cider' | 'barrel' | 'vincent'
export const THROWERS: { id: ThrowerId; name: string; reach: string }[] = [
  { id: 'cider', name: 'Cider', reach: 'far' },
  { id: 'barrel', name: 'Barrel', reach: 'close' },
  { id: 'vincent', name: 'Vin Cent', reach: 'straight up' },
]

// --- Choco Ranch ------------------------------------------------------------

export type BreedId = string
export interface BreedDef {
  id: BreedId
  name: string
  /** Wild birds join at this place, bred ones have parents. */
  place?: number
  parents?: [BreedId, BreedId]
}

export const BREEDS: BreedDef[] = [
  { id: 'milk', name: 'Milk', place: 0 },
  { id: 'dark', name: 'Dark', place: 0 },
  { id: 'white', name: 'White', place: 0 },
  { id: 'mint', name: 'Mint', place: 4 },
  { id: 'nut', name: 'Nut', place: 5 },
  { id: 'salt', name: 'Salt', place: 6 },
  { id: 'orange', name: 'Orange', place: 7 },
  { id: 'fizz', name: 'Fizz', place: 8 },
  { id: 'chili', name: 'Chili', place: 9 },
  { id: 'berry', name: 'Berry', place: 10 },
  { id: 'zebra', name: 'Zebra', parents: ['dark', 'white'] },
  { id: 'toothpaste', name: 'Toothpaste', parents: ['white', 'mint'] },
  { id: 'after_nine', name: 'After Nine', parents: ['dark', 'mint'] },
  { id: 'squirrel', name: 'Squirrel Bait', parents: ['milk', 'nut'] },
  { id: 'mouthwash', name: 'Mouthwash', parents: ['mint', 'salt'] },
  { id: 'bar_snack', name: 'Bar Snack', parents: ['nut', 'salt'] },
  { id: 'halloween', name: 'Halloween', parents: ['dark', 'orange'] },
  { id: 'ice_lolly', name: 'Ice Lolly', parents: ['white', 'orange'] },
  { id: 'milkshake', name: 'Milkshake', parents: ['milk', 'fizz'] },
  { id: 'soda_pop', name: 'Soda Pop', parents: ['orange', 'fizz'] },
  { id: 'movie_night', name: 'Movie Night', parents: ['bar_snack', 'soda_pop'] },
  { id: 'hot_cocoa', name: 'Hot Cocoa', parents: ['milk', 'chili'] },
  { id: 'volcano', name: 'Volcano', parents: ['chili', 'fizz'] },
  { id: 'trail_mix', name: 'Trail Mix', parents: ['nut', 'berry'] },
  { id: 'valentine', name: 'Valentine', parents: ['white', 'berry'] },
]
export const breed = (id: BreedId): BreedDef => BREEDS.find((b) => b.id === id)!

// --- Bar --------------------------------------------------------------------

export const JOBS = {
  quick: ['Water the plants', 'Taste the stew', 'Fix a bar stool', 'Find a left sock', 'Walk a very old dog', 'Open a jar'],
  long: ['Escort a snail', 'Move a piano', 'Find somebody’s uncle', 'Count all the sheep', 'Guard the cheese', 'Deliver a love letter'],
  rare: ['A stranger with a crate', 'A map with a coffee stain', 'A wet envelope', 'A crate that ticks', 'A lady without a face', 'Something under a sheet'],
}

// --- Story ------------------------------------------------------------------

/** Barrel's speech at the train, shorter every time. */
export const SPEECH = [
  'The planet is dying, kid! MegaCorp drinks it dry, and what do people do? They go shopping!',
  'The planet is dying! MegaCorp! Shopping!',
  'Planet. Dying. Move.',
  'Go.',
]
