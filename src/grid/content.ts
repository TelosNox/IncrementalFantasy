// The chapters as maps: every node, what it costs, what it brings, and the few scenes. The city is right here, the others have a file of their own. All names are our own.
import { SHORE, SHORE_SCENES } from './farshore'
import { LAND, LAND_SCENES, LAND_TRIALS } from './squelchlands'
import type { HeroId, MarbleId, Puzzle } from './puzzles'
import type { Kind } from '../journey/content'

/** What waits at a node. */
export type Type = 'reactor' | 'boss' | 'bar' | 'forge' | 'story' | 'worm' | 'lure' | 'fire' | 'attic' | 'claw' | 'square' | 'bird' | 'quest' | 'shop' | 'way'
export const HEROES: Record<HeroId, { name: string }> = { claude: { name: 'Claude' }, barrel: { name: 'Barrel' }, tofa: { name: 'Tofa' }, airis: { name: 'Air is...' }, herring: { name: 'Red Herring' }, wifi: { name: 'Wi-Fi' }, vincent: { name: 'Vin Cent' }, cider: { name: 'Cider' } }
export const TYPES: Record<Type, { name: string; color: string }> = {
  reactor: { name: 'Reactor', color: '#6ee7a0' },
  boss: { name: 'Boss', color: '#ff7f6a' },
  bar: { name: 'Bar', color: '#ffc861' },
  forge: { name: 'Forge', color: '#ffa45c' },
  story: { name: 'Tall story', color: '#ffb0d8' },
  worm: { name: 'Snake', color: '#c3ec6c' },
  lure: { name: 'Loose bird', color: '#ffe27a' },
  fire: { name: 'Fire', color: '#ff9b3f' },
  attic: { name: 'Rotten floor', color: '#d9b08a' },
  claw: { name: 'Claw machine', color: '#ff9fd0' },
  square: { name: 'Battle Square', color: '#ff8f8f' },
  bird: { name: 'A bird to ride', color: '#7fd8ff' },
  quest: { name: 'Side quest', color: '#d79bff' },
  shop: { name: 'Shop', color: '#ffd15c' },
  way: { name: 'On the way', color: '#9fb4d8' },
}

export type ItemId = 'planks' | 'cart' | 'opener' | 'suit' | 'clerk' | 'ladder' | 'sandwich' | 'badge' | Bird | 'egg1' | 'egg2' | 'ore' | 'uniform' | 'boots' | 'whistle' | 'key' | 'pass' | 'chart' | 'buggy' | 'plug'
export type Bird = 'banana' | 'mint' | 'mouthwash'
export const BIRDS: ItemId[] = ['banana', 'mint', 'mouthwash']
/** Yours for good, once found. */
export const LASTING: ItemId[] = ['suit', 'egg1', 'egg2', 'pass', 'chart']
/** Everything else is gone when the Meteor falls. Planks are gone as soon as something is built from them. */
export const ITEMS: Record<ItemId, { name: string; about: string }> = {
  planks: { name: 'Planks', about: 'get you across once, and spare one for a cart' },
  cart: { name: 'Handcart', about: 'ways take 25 % less time' },
  opener: { name: 'Can opener', about: 'swings go through steel' },
  suit: { name: 'Diving suit', about: 'opens the canal, for good' },
  clerk: { name: 'A clerk', about: 'has a key for the staff lift' },
  ladder: { name: 'Ladder', about: 'reaches one window of the tower' },
  badge: { name: 'Visitor badge', about: 'opens the executive lift' },
  sandwich: { name: 'Club sandwich', about: '12 more hours. The Meteor waits until Claude has eaten' },
  banana: { name: 'Banana', about: 'roads take half the time' },
  mint: { name: 'Mint', about: 'climbs over hills and trees' },
  mouthwash: { name: 'Mouthwash', about: 'swims through water' },
  egg1: { name: 'Green egg', about: 'Mint is in the stable, for good' },
  egg2: { name: 'Blue egg', about: 'Mouthwash is in the stable, for good' },
  ore: { name: 'Ore', about: 'heavy. The goods lift takes it, and it breaks glass' },
  uniform: { name: 'Uniform', about: 'opens the gangway' },
  boots: { name: 'Hiking boots', about: 'roads take 25 % less time' },
  whistle: { name: 'Dolphin whistle', about: 'calls the dolphin' },
  key: { name: 'Strange key', about: 'opens the attic, whatever that is' },
  pass: { name: 'Golden ticket', about: 'opens the golden cabin, for good' },
  chart: { name: 'Grandpa’s map', about: 'shows the way through the mountain, for good' },
  buggy: { name: 'Buggy', about: 'dunes take half the time' },
  plug: { name: 'Spark plug', about: 'starts the Tiny Bronze' },
}

/** What somebody can teach the others for all ways of that kind. Fighting helps on none. */
export const SKILLS: Partial<Record<Kind, string>> = { guards: 'Getting past guards', terrain: 'Rough terrain', talk: 'Talking', errands: 'Errands' }

/** Challenges: a chapter once more from level 0, with a rule on top. What there is to win is in the bag on every run through that chapter from then on.
 *  Other chapters have places for these things, too. Nobody brings them there yet, because they would leave nothing to decide in a new chapter. */
export type TrialId = 'broke' | 'few' | 'three' | 'walk' | 'alone' | 'first'
export interface TrialDef {
  chapter: ChapterId
  name: string
  rule: string
  gives: ItemId
  /** What happens at the end. */
  won: string
  /** Nothing that costs Bills. */
  free?: true
  /** So many Meteors may fall. The next one ends it. */
  limit?: number
  /** So many heroes. */
  crew?: number
  /** Exactly these heroes. */
  only?: HeroId[]
  /** Nothing of that kind. */
  closes?: Type
  /** Every task is done once, and never better. */
  strict?: true
}
export const TRIALS: Record<TrialId, TrialDef> = {
  broke: { chapter: 1, name: 'Not a single Bill', rule: 'No toll and no shops.', gives: 'planks', free: true, won: 'All the way up without spending a Bill. A carpenter feels sorry for you.' },
  few: { chapter: 1, name: 'No fourth Meteor', rule: 'Out before the fourth Meteor falls.', gives: 'badge', limit: 4, won: 'So early that the company makes Claude visitor of the month. His badge never expires.' },
  three: { chapter: 1, name: 'Two stay at home', rule: 'Only three go, so every task has another answer.', gives: 'cart', crew: 3, won: 'The two at home were bored and built something. It has four wheels and three opinions.' },
  walk: { chapter: 2, ...LAND_TRIALS.walk },
  alone: { chapter: 2, ...LAND_TRIALS.alone },
  first: { chapter: 2, ...LAND_TRIALS.first },
}
/** In the order in which they open. */
export const trialsOf = (chapter: ChapterId): TrialId[] => (Object.keys(TRIALS) as TrialId[]).filter((id) => TRIALS[id].chapter === chapter)
/** Every chapter that is done opens one more challenge in each chapter before it. This is the number of the one it takes. */
export const opensAfter = (id: TrialId): number => TRIALS[id].chapter + trialsOf(TRIALS[id].chapter).indexOf(id) + 1

export type SceneId = 'miles' | 'won' | 'lost' | 'start' | 'meteor' | 'tofa' | 'reunion' | 'airis' | 'suit' | 'herring' | 'end' | 'barrel' | 'wifi' | 'egg1' | 'egg2' | 'vincent' | 'cider' | 'pass' | 'chart'
export interface SceneDef { title: string; lines: string[]; go: string }
export type NodeId =
  | 'train' | 'gate' | 'reactor1' | 'vaultron' | 'roofs' | 'loft' | 'laundry' | 'tunnel' | 'bar1' | 'cat' | 'dishes' | 'forge1' | 'cart' | 'toll' | 'queue' | 'reactor2' | 'tools' | 'gap' | 'catwalk' | 'bridge'
  | 'cellar' | 'garden' | 'haggle' | 'forge2' | 'bar2' | 'dress' | 'harbour' | 'smokers' | 'jam' | 'site' | 'canal' | 'boat' | 'stall' | 'plaza' | 'reception' | 'lift' | 'window' | 'lab' | 'canteen' | 'stairs' | 'express' | 'reactor3' | 'board' | 'cleaners' | 'roof'
  | 'door' | 'wheat' | 'pond' | 'life' | 'encore' | 'sill' | 'farm' | 'bale' | 'banana' | 'mint' | 'mouthwash' | 'road' | 'goats' | 'worm' | 'nest' | 'mine' | 'ore' | 'funkus'
  | 'valley' | 'stones' | 'wood' | 'reeds' | 'shady' | 'round' | 'tops' | 'pick' | 'steps' | 'goods' | 'dolphin' | 'parade' | 'customs' | 'coat' | 'mess' | 'crates' | 'gangway' | 'gulls' | 'hold' | 'engines' | 'porthole' | 'kaboom'
  | 'deck' | 'sofa' | 'villa' | 'jelly' | 'shift' | 'cliffs' | 'coal' | 'raffle' | 'rails' | 'cable' | 'cabin' | 'saucer' | 'grabber' | 'matinee' | 'pit' | 'bigone' | 'evening' | 'dealer' | 'dunes' | 'quicksand'
  | 'gulch' | 'cave' | 'lecture' | 'canyon' | 'nibble' | 'manor' | 'crypt' | 'safe' | 'ropes' | 'shaft' | 'reactor4' | 'slime' | 'blast' | 'rust' | 'plug' | 'bronze' | 'raft' | 'beach' | 'collector' | 'jungle' | 'hatch' | 'thing'

export interface NodeDef {
  id: NodeId
  name: string
  /** Where it is on the map, 1100 by 660. */
  x: number
  y: number
  /** Hours on the way, before anybody has a level. What a puzzle takes only depends on its stars. */
  hours: number
  /** Bills for zero to three stars, or simply what lies there. */
  bills: number | [number, number, number, number]
  /** A picture for the node. */
  art: string
  to: NodeId[]
  /** One of these has to be there, whatever way somebody comes from. Planks are used up, everything else is not. */
  needs?: ItemId[]
  /** Bills to pay on arrival. */
  cost?: number
  /** Takes the same time for everybody, whatever the level. */
  flat?: true
  /** A bird in a hurry, or a buggy, takes half the time. */
  road?: true
  /** The ship lands here, as soon as somebody has been here over land. */
  port?: true
  /** Whoever goes there has an empty purse afterwards. */
  broke?: true
  /** Planks have to be there, but enough of them are left over for something else. */
  spares?: true
  /** What helps on this way. After the class reunion somebody can teach it to everybody. */
  skill?: Kind
  puzzle?: Puzzle
  /** Done once and for all: a side quest. */
  once?: true
  /** What it takes every time, instead of the hours above. After the last one it is gone, too. */
  times?: number[]
  joins?: HeroId
  /** Kept for good, or carried until the Meteor falls. */
  gives?: ItemId
  /** Marble by number of stars, or for getting there at all. */
  marble?: { id: MarbleId; stars: number }
  /** The first time through ends the run with a class reunion. */
  milestone?: 'reunion' | 'end'
  line?: string
}

const CITY: NodeDef[] = [
  { id: 'train', name: 'Last Stop', x: 48, y: 100, hours: 0, bills: 0, art: 'train', to: ['gate'] },
  { id: 'gate', name: 'Ticket check', x: 112, y: 172, hours: 22, bills: 2, art: 'guard', to: ['reactor1'], skill: 'guards', line: 'Nobody has a ticket.' },
  { id: 'reactor1', name: 'Reactor No. 1', x: 176, y: 92, hours: 0, bills: [3, 7, 12, 20], art: 'reactor', to: ['vaultron'], marble: { id: 'echo', stars: 2 }, line: 'It pumps green tea out of the planet.',
    puzzle: { type: 'reactor', goals: [10, 13, 21], doors: [{ asks: ['errands', 'terrain'], loot: 7 }, { asks: ['terrain'], loot: 4 }, { asks: ['terrain', 'talk'], loot: 8 }, { asks: ['talk', 'fights'], loot: 6 }] },
  },
  { id: 'vaultron', name: 'Vaultron, Landlord', x: 238, y: 172, hours: 0, bills: [4, 8, 12, 18], art: 'vaultron', to: ['roofs', 'tunnel'], line: 'Three months behind on the rent.',
    puzzle: { type: 'boss', name: 'Vaultron, Landlord', art: 'vaultron', hp: 18, moves: ['slam', 'slam', 'spikes', 'open', 'spikes', 'slam'], goals: [12, 9, 6], limit: 14 },
  },
  { id: 'roofs', name: 'Over the roofs', x: 300, y: 84, hours: 44, bills: 3, art: 'parcel', to: ['loft'], skill: 'terrain', line: 'Somebody lost a parcel up here.' },
  { id: 'loft', name: 'Pigeon post', x: 372, y: 58, hours: 40, bills: 4, art: 'pigeon', to: ['laundry'], skill: 'terrain', line: 'They only take cash.' },
  { id: 'laundry', name: 'The laundry line', x: 444, y: 84, hours: 46, bills: 5, art: 'laundry', to: ['bar1'], skill: 'terrain', gives: 'planks', line: 'It hung between a few loose planks. It hung.' },
  { id: 'tunnel', name: 'Service tunnel', x: 330, y: 246, hours: 30, bills: 2, art: 'guard', to: ['bar1'], skill: 'guards', line: 'Staff only. Barrel looks like staff.' },
  { id: 'bar1', name: 'Bar Cloud Nine', x: 478, y: 180, hours: 0, bills: [4, 12, 20, 30], art: 'bar_sign', to: ['forge1', 'dishes', 'cat'], joins: 'tofa', line: 'Everybody is thirsty. Nobody waits.',
    puzzle: {
      type: 'bar', goals: [13, 19, 23],
      guests: [
        { name: 'A guard', art: 'guard', takes: 2, waits: 7, tip: 3 }, { name: 'A ghost', art: 'boolinen', takes: 5, waits: 10, tip: 6 }, { name: 'A clerk', art: 'caffiend', takes: 3, waits: 5, tip: 3 },
        { name: 'A poet', art: 'vincent', takes: 5, waits: 4, tip: 10 }, { name: 'A biker', art: 'cider', takes: 4, waits: 2, tip: 11 },
      ],
    },
  },
  { id: 'cat', name: 'A missing cat', x: 404, y: 266, hours: 150, bills: 20, art: 'pilferret', to: ['bar1'], skill: 'errands', once: true, marble: { id: 'double', stars: 0 }, line: 'It is not a cat. It bites.' },
  { id: 'dishes', name: 'Dirty dishes', x: 500, y: 268, hours: 90, bills: 45, art: 'dishes', to: ['forge1'], skill: 'errands', line: 'Tofa washes. Claude explains how.' },
  { id: 'forge1', name: 'Honest Hammer', x: 578, y: 216, hours: 0, bills: [6, 14, 24, 36], art: 'sword', to: ['toll', 'queue', 'cart'], line: 'The sword is too small. It always is.',
    puzzle: { type: 'forge', sockets: 3, goals: [13, 18, 20] },
  },
  { id: 'cart', name: 'A pile of wheels', x: 556, y: 114, hours: 3, bills: 0, art: 'cart', to: ['toll', 'queue'], flat: true, needs: ['planks'], spares: true, gives: 'cart', line: 'One plank, four wheels, five opinions.' },
  { id: 'toll', name: 'Toll gate', x: 662, y: 60, hours: 3, bills: 0, art: 'safeguard', to: ['reactor2'], cost: 110, flat: true, line: 'Exact change only.' },
  { id: 'queue', name: 'The queue', x: 664, y: 164, hours: 190, bills: 8, art: 'queue', to: ['reactor2'], skill: 'talk', line: 'For those who do not want to pay. That is everybody.' },
  { id: 'reactor2', name: 'Reactor No. 2', x: 738, y: 88, hours: 0, bills: [8, 20, 34, 52], art: 'reactor', to: ['gap', 'catwalk', 'tools'], marble: { id: 'finale', stars: 2 }, line: 'The same green tea. Now with foam.',
    puzzle: {
      type: 'reactor', goals: [10, 16, 28],
      doors: [{ asks: ['guards'], loot: 6 }, { asks: ['talk', 'errands'], loot: 7 }, { asks: ['guards', 'terrain'], loot: 4, rule: 'left' }, { asks: ['fights', 'talk'], loot: 7 }, { asks: ['talk', 'fights', 'terrain'], loot: 10, rule: 'left' }],
    },
  },
  { id: 'tools', name: 'Hardware store', x: 818, y: 52, hours: 2, bills: 0, art: 'opener', to: ['gap', 'catwalk'], cost: 60, flat: true, gives: 'opener', line: 'One can opener left. It is huge.' },
  { id: 'gap', name: 'Broken catwalk', x: 694, y: 256, hours: 12, bills: 4, art: 'catwalk', to: ['bridge'], skill: 'terrain', needs: ['planks', 'boots'], line: 'Three planks later it is a catwalk.' },
  { id: 'catwalk', name: 'Along the pipes', x: 790, y: 228, hours: 210, bills: 8, art: 'pipes', to: ['bridge'], skill: 'terrain', line: 'Barrel goes first. Then everybody waits.' },
  { id: 'bridge', name: 'Fort Knoxious', x: 768, y: 344, hours: 0, bills: [15, 28, 42, 60], art: 'fort_knoxious', to: ['cellar'], milestone: 'reunion', line: 'All steel in front. It never looks behind.',
    puzzle: { type: 'boss', name: 'Fort Knoxious', art: 'fort_knoxious', hp: 25, moves: ['spikes', 'slam', 'front', 'front'], goals: [13, 9, 8], limit: 14 },
  },
  { id: 'cellar', name: 'The flower cellar', x: 668, y: 370, hours: 60, bills: 8, art: 'airis', to: ['haggle', 'garden'], skill: 'terrain', joins: 'airis', line: 'Claude landed on the tulips.' },
  { id: 'garden', name: 'A bed of flowers', x: 738, y: 438, hours: 0, bills: 0, art: 'flower', to: ['haggle'], skill: 'errands', times: [220, 1000, 2200, 4400, 8800], line: 'The Meteor slows down to have a look.' },
  { id: 'haggle', name: 'A pushy salesman', x: 496, y: 350, hours: 200, bills: 38, art: 'blando', to: ['forge2'], skill: 'talk', line: 'He sells insurance against Meteors.' },
  { id: 'forge2', name: 'Sword & Sandwich', x: 372, y: 347, hours: 0, bills: [32, 72, 110, 158], art: 'sword', to: ['bar2'], line: 'Four holes now. In both.',
    puzzle: { type: 'forge', sockets: 4, goals: [20, 27, 30] },
  },
  { id: 'bar2', name: 'The Wobbly Table', x: 270, y: 378, hours: 0, bills: [30, 68, 105, 150], art: 'bar_sign', to: ['jam', 'site', 'harbour', 'smokers', 'canal', 'dress'], line: 'More guests, less patience.',
    puzzle: {
      type: 'bar', goals: [22, 33, 45],
      guests: [
        { name: 'A sailor', art: 'cider', takes: 5, waits: 2, tip: 11, friend: 1 }, { name: 'His captain', art: 'jellyphase', takes: 5, waits: 5, tip: 11 }, { name: 'A guard', art: 'guard', takes: 2, waits: 5, tip: 4 },
        { name: 'A clerk', art: 'caffiend', takes: 4, waits: 7, tip: 8 }, { name: 'A ghost', art: 'boolinen', takes: 4, waits: 9, tip: 8 }, { name: 'His mate', art: 'vincent', takes: 3, waits: 10, tip: 10, friend: 0 },
      ],
    },
  },
  { id: 'dress', name: 'The dress code', x: 172, y: 300, hours: 1600, bills: 60, art: 'stache', to: ['bar2'], skill: 'errands', gives: 'suit', once: true, line: 'One outfit left in Claude’s size.' },
  { id: 'harbour', name: 'The harbour', x: 110, y: 584, hours: 140, bills: 10, art: 'anchor', to: ['boat'], skill: 'talk', line: 'A sailor owes Barrel a favour. Barrel forgot why.' },
  { id: 'smokers', name: 'Smokers’ corner', x: 236, y: 490, hours: 70, bills: 0, art: 'caffiend', to: ['jam', 'site', 'canal'], skill: 'talk', gives: 'clerk', line: 'A clerk has been on a break since Tuesday.' },
  { id: 'jam', name: 'Rush hour', x: 560, y: 448, hours: 240, bills: 45, art: 'skates', to: ['plaza'], skill: 'errands', line: 'Nothing moves. Except Tofa.' },
  { id: 'site', name: 'Building site', x: 446, y: 498, hours: 240, bills: 30, art: 'planks', to: ['plaza'], skill: 'terrain', gives: 'planks', line: 'Nobody misses a few planks.' },
  { id: 'canal', name: 'The canal', x: 330, y: 530, hours: 28, bills: 0, art: 'drain', to: ['boat'], skill: 'terrain', needs: ['suit', 'whistle'], line: 'Quick, wet, and it smells.' },
  { id: 'boat', name: 'The bargain boat', x: 560, y: 598, hours: 20, bills: 5, art: 'boat', to: ['plaza', 'stall'], skill: 'talk', line: 'Everything must go. Everything leaks.' },
  { id: 'stall', name: 'A used ladder', x: 694, y: 602, hours: 2, bills: 0, art: 'ladder', to: ['plaza'], cost: 300, flat: true, gives: 'ladder', line: 'Only used once. By somebody very heavy.' },
  { id: 'plaza', name: 'Company square', x: 774, y: 546, hours: 40, bills: 10, art: 'fountain', to: ['reception', 'window', 'lift'], skill: 'guards', line: 'Sixty floors. One window is open.' },
  { id: 'reception', name: 'Reception', x: 908, y: 606, hours: 600, bills: 140, art: 'severance', to: ['lab'], skill: 'talk', gives: 'badge', line: 'Do you have an appointment?' },
  { id: 'lift', name: 'The staff lift', x: 1030, y: 600, hours: 2, bills: 0, art: 'lift', to: ['lab'], flat: true, needs: ['clerk', 'uniform'], line: 'Please do not talk to the other passengers.' },
  { id: 'window', name: 'An open window', x: 880, y: 506, hours: 12, bills: 0, art: 'window', to: ['lab'], skill: 'terrain', needs: ['ladder', 'planks'], line: 'Do not look down.' },
  { id: 'lab', name: 'The lab', x: 962, y: 482, hours: 500, bills: 105, art: 'herring', to: ['stairs', 'express', 'canteen'], skill: 'guards', joins: 'herring', line: 'Something red. Probably not important.' },
  { id: 'canteen', name: 'The canteen', x: 1040, y: 444, hours: 1, bills: 0, art: 'sandwich', to: ['stairs', 'express'], cost: 300, flat: true, gives: 'sandwich', line: 'Club sandwich. Members only.' },
  { id: 'stairs', name: 'Fifty-nine floors', x: 890, y: 390, hours: 800, bills: 60, art: 'steps', to: ['reactor3'], skill: 'terrain', line: 'Barrel counts them. Out loud.' },
  { id: 'express', name: 'The executive lift', x: 1030, y: 322, hours: 2, bills: 0, art: 'express', to: ['reactor3'], flat: true, needs: ['badge'], line: 'It has a guest book. And a harp.' },
  { id: 'reactor3', name: 'Reactor No. 3', x: 958, y: 292, hours: 0, bills: [75, 165, 255, 375], art: 'reactor', to: ['board', 'cleaners'], line: 'The espresso machine of the board.',
    puzzle: {
      type: 'reactor', goals: [20, 26, 32],
      doors: [{ asks: ['terrain'], loot: 3 }, { asks: ['errands', 'guards', 'talk'], loot: 8, rule: 'left' }, { asks: ['errands', 'guards'], loot: 5, rule: 'alone' }, { asks: ['talk', 'terrain'], loot: 8, rule: 'left' }, { asks: ['errands', 'fights', 'fights'], loot: 6, rule: 'left' }],
    },
  },
  { id: 'board', name: 'Board meeting', x: 1030, y: 214, hours: 2600, bills: 220, art: 'meeting', to: ['roof'], skill: 'talk', line: 'They vote on whether to vote.' },
  { id: 'cleaners', name: 'Window cleaners', x: 886, y: 202, hours: 1600, bills: 0, art: 'gondola', to: ['roof'], skill: 'terrain', needs: ['ladder', 'planks'], line: 'They never look inside. Company policy.' },
  { id: 'roof', name: 'Blandzilla', x: 966, y: 76, hours: 0, bills: [120, 225, 330, 450], art: 'blandzilla', to: [], milestone: 'end', line: 'The most boring monster in the world.',
    puzzle: { type: 'boss', name: 'Blandzilla', art: 'blandzilla', hp: 28, moves: ['slam', 'front', 'front', 'yawn'], goals: [11, 8, 7], limit: 14 },
  },
]
const NODES: NodeDef[] = [...CITY, ...LAND, ...SHORE]
const byId = Object.fromEntries(NODES.map((n) => [n.id, n])) as Record<NodeId, NodeDef>
export const node = (id: NodeId): NodeDef => byId[id]
/** Where a marble comes from. The first three were in the pocket from the start. */
export const originOf = (id: MarbleId): NodeDef | undefined => NODES.find((n) => n.marble?.id === id)
export const typeOf = (id: NodeId): Type => {
  const n = byId[id]
  if (n.puzzle) return n.puzzle.type === 'duel' ? 'boss' : n.puzzle.type
  return (n.once || n.times ? 'quest' : n.gives && BIRDS.includes(n.gives) ? 'bird' : n.cost && n.gives ? 'shop' : 'way')
}

/** Every chapter is a map of its own, with its own 100 hours, level and memories. */
export type ChapterId = 1 | 2 | 3
export interface Chapter {
  id: ChapterId
  name: string
  /** As in “back to the city”, and as in “out of the city”. */
  place: string
  /** Where every run starts, and the first place behind it. */
  start: NodeId
  /** What has to fall at the end. */
  end: NodeId
  all: NodeId[]
  crew: HeroId[]
  scenes: Partial<Record<SceneId, SceneDef>>
  /** How things from another chapter help here, if that is different. */
  about: Partial<Record<ItemId, string>>
}
const ids = (all: NodeDef[]): NodeId[] => all.map((n) => n.id)
const CITY_SCENES: Partial<Record<SceneId, SceneDef>> = {
  start: { title: 'Here comes the Meteor', lines: ['Claude jumps off a train. He used to be somebody, he says.', 'Barrel has a plan: blow up a reactor.', 'The Meteor has a plan, too. It falls in 100 hours. By then you had better be out of the city.'], go: 'Jump' },
  meteor: { title: 'White light. The train. Again.', lines: ['Nobody remembers a thing. Except Claude.', 'He remembers the way. His pockets are empty, but he feels stronger.'], go: 'Again' },
  tofa: { title: 'Tofa joins', lines: ['“We grew up together. You moved away when you were six.”', 'From now on she is at the train, too. She has no idea why.'], go: 'Behind the bar' },
  reunion: { title: 'Class reunion', lines: ['The bridge breaks. Claude falls. Nobody wanted to come, everybody is here.', 'The group is back at level 0. But now the others begin to remember.', 'From now on they walk the first three stops by themselves.'], go: 'Learn something by heart' },
  airis: { title: 'Air is... joins', lines: ['“I have to tell you something important. Air is—”', 'A tulip pot falls over. She will be at the train.'], go: 'Later, then' },
  suit: { title: 'A diving suit', lines: ['It is the only thing in Claude’s size.', 'Barrel laughs for an hour. The canal is open now.'], go: 'Not a word' },
  herring: { title: 'Red Herring joins', lines: ['He looks incredibly important for the plot.', 'He is not.'], go: 'Good boy' },
  miles: { title: 'Quicker than ever', lines: [], go: 'Again' },
  won: { title: 'Challenge done', lines: [], go: 'Back to the city' },
  lost: { title: 'One Meteor too many', lines: ['That was the last one this challenge had to offer.', 'Nothing is lost. The city waits exactly where you left it.'], go: 'Back to the city' },
  end: { title: 'Out of the city', lines: ['The gate opens. Behind it there is grass, and no map at all.', 'Behind them the Meteor falls. Claude knows the way by now.'], go: 'What now?' },
}

export const CHAPTERS: Record<ChapterId, Chapter> = {
  1: { id: 1, name: 'The Grid', place: 'the city', start: 'train', end: 'roof', all: ids(CITY), crew: ['claude', 'barrel'], scenes: CITY_SCENES, about: { boots: 'cross the broken catwalk', whistle: 'gets everybody through the canal', uniform: 'opens the staff lift' } },
  2: { id: 2, name: 'The Squelchlands', place: 'the Squelchlands', start: 'door', end: 'kaboom', all: ids(LAND), crew: ['claude', 'tofa', 'airis'], scenes: { miles: CITY_SCENES.miles, ...LAND_SCENES }, about: { planks: 'lead over the tree tops, once a run', cart: 'fits into the goods lift. The mud is too deep for wheels', badge: 'opens the gangway', opener: 'swings go through steel' } },
  3: { id: 3, name: 'The Far Shore', place: 'the far shore', start: 'deck', end: 'thing', all: ids(SHORE), crew: ['claude', 'airis', 'herring'], scenes: { miles: CITY_SCENES.miles, ...SHORE_SCENES }, about: {} },
}
export const CHAPTER_IDS: ChapterId[] = [1, 2, 3]
export const chapterOf = (id: NodeId): ChapterId => CHAPTER_IDS.find((k) => CHAPTERS[k].all.includes(id))!
export const isStart = (id: NodeId): boolean => id === CHAPTERS[chapterOf(id)].start
/** What an item does in that chapter. */
export const aboutOf = (chapter: ChapterId, item: ItemId): string => CHAPTERS[chapter].about[item] ?? ITEMS[item].about
