// The second chapter: from the back door of the city to the ship. Three ways lead through the whole land, and which one is short depends on the bird.
import { board, type BoardId } from '../squelch/boards'
import type { NodeDef, SceneDef, SceneId, TrialDef } from './content'
import type { Puzzle } from './puzzles'

const game = (id: BoardId): Puzzle => board(id).puzzle

export const LAND: NodeDef[] = [
  { id: 'door', name: 'The back door', x: 64, y: 200, hours: 0, bills: 0, art: 'door', to: ['wheat'] },
  { id: 'wheat', name: 'Somebody’s wheat', x: 102, y: 294, hours: 22, bills: 2, art: 'wheat', to: ['pond'], skill: 'terrain', line: 'Nobody here has ever seen grass before.' },
  { id: 'pond', name: 'The duck pond', x: 175, y: 159, hours: 0, bills: [3, 7, 12, 20], art: 'worm', to: ['life'], line: 'It is only a baby. The ducks have moved out.', puzzle: game('pond') },
  { id: 'life', name: 'Claude’s life story', x: 242, y: 264, hours: 0, bills: [4, 8, 12, 18], art: 'claude', to: ['encore', 'sill'], line: 'Quaintsville. The inn is full, and nobody can leave.', puzzle: game('life') },
  { id: 'encore', name: 'Any questions?', x: 318, y: 163, hours: 110, bills: 34, art: 'encore', to: ['farm'], skill: 'talk', line: 'There are questions. The innkeeper pays by the hour.' },
  { id: 'sill', name: 'Out of the window', x: 348, y: 295, hours: 30, bills: 2, art: 'window', to: ['farm'], skill: 'terrain', line: 'Before somebody asks what happened next.' },
  { id: 'farm', name: 'The farm', x: 414, y: 240, hours: 0, bills: [4, 12, 20, 30], art: 'choco_milk', to: ['bale'], line: 'Whoever catches her may ride her.', puzzle: game('farm') },
  { id: 'bale', name: 'Baron Bale', x: 470, y: 135, hours: 0, bills: [6, 14, 24, 36], art: 'kindlebale', to: ['banana', 'mint', 'mouthwash', 'road'], line: 'He stands in front of the stable. He is what was in it.',
    puzzle: { type: 'boss', name: 'Baron Bale', art: 'kindlebale', quirk: 'heap', helper: 'herring', hp: 25, moves: ['front', 'open', 'slam', 'spikes', 'open', 'slam'], goals: [13, 10, 8], limit: 14 },
  },
  { id: 'banana', name: 'Banana', x: 608, y: 122, hours: 3, bills: 0, art: 'choco_milk', to: ['road'], cost: 45, flat: true, gives: 'banana', line: 'She is free. What she eats is not.' },
  { id: 'mint', name: 'Mint', x: 541, y: 73, hours: 3, bills: 0, art: 'choco_mint', to: ['goats', 'road'], cost: 70, flat: true, needs: ['egg1'], gives: 'mint', line: 'Refreshing. Up to nine thousand feet.' },
  { id: 'mouthwash', name: 'Mouthwash', x: 529, y: 247, hours: 3, bills: 0, art: 'choco_mouthwash', to: ['road'], cost: 70, flat: true, needs: ['egg2'], gives: 'mouthwash', line: 'Do not swallow. She will not either.' },
  { id: 'road', name: 'The dusty road', x: 626, y: 233, hours: 140, bills: 8, art: 'road', to: ['worm'], skill: 'errands', road: true, line: 'Mostly dust. Some road.' },
  { id: 'goats', name: 'Goat steps', x: 680, y: 73, hours: 30, bills: 4, art: 'goat', to: ['worm'], skill: 'terrain', needs: ['mint'], line: 'The goats look surprised. So does Claude.' },
  { id: 'worm', name: 'The Toll Worm', x: 736, y: 166, hours: 0, bills: [8, 20, 34, 52], art: 'worm', to: ['mine', 'nest'], line: 'It does not want money. It is only called that.', puzzle: game('toll') },
  { id: 'nest', name: 'The nest on the ridge', x: 793, y: 54, hours: 900, bills: 40, art: 'egg', to: ['worm'], skill: 'terrain', once: true, gives: 'egg1', line: 'It smells of toothpaste up here.' },
  { id: 'mine', name: 'The Ore Snore', x: 833, y: 230, hours: 80, bills: 10, art: 'lamp', to: ['ore', 'funkus'], skill: 'guards', joins: 'barrel', line: 'A quiet mine. Somebody has to be on the night shift.' },
  { id: 'ore', name: 'Loose ore', x: 738, y: 273, hours: 80, bills: 6, art: 'ore', to: ['funkus'], skill: 'errands', gives: 'ore', line: 'Heavy, shiny, and nobody is looking.' },
  { id: 'funkus', name: 'Big Funkus', x: 912, y: 110, hours: 0, bills: [15, 28, 42, 60], art: 'funkus', to: ['valley', 'stones'], milestone: 'reunion', line: 'He sleeps in the way out. Nobody knows how he got in.',
    puzzle: { type: 'boss', name: 'Big Funkus', art: 'funkus', quirk: 'sleeper', helper: 'wifi', hp: 41, moves: ['slam', 'spikes', 'slam', 'spikes', 'spikes', 'nod'], goals: [13, 10, 8], limit: 14 },
  },
  { id: 'valley', name: 'Fort Condo', x: 1005, y: 207, hours: 200, bills: 24, art: 'condo', to: ['wood'], skill: 'guards', road: true, line: 'The tenants meet every evening. You have to sign.' },
  { id: 'stones', name: 'Stepping stones', x: 920, y: 282, hours: 45, bills: 14, art: 'stones', to: ['wood'], skill: 'terrain', needs: ['mouthwash'], line: 'There are three stones. For a lake.' },
  { id: 'wood', name: 'The edge of the wood', x: 1010, y: 329, hours: 0, bills: [32, 72, 110, 158], art: 'choco_dark', to: ['shady', 'round', 'tops', 'reeds'], line: 'Banana has heard that there are nuts in there.', puzzle: game('wood') },
  { id: 'reeds', name: 'The nest in the reeds', x: 1009, y: 446, hours: 1300, bills: 80, art: 'egg', to: ['wood'], skill: 'errands', once: true, gives: 'egg2', line: 'Knee-deep. Barrel has different knees.' },
  { id: 'shady', name: 'The shady short cut', x: 894, y: 416, hours: 90, bills: 0, art: 'wifi', to: ['pick'], skill: 'guards', broke: true, line: 'A girl falls out of a tree. She falls again. Your purse is lighter.' },
  { id: 'round', name: 'Round the wood', x: 936, y: 539, hours: 380, bills: 48, art: 'sign', to: ['pick'], skill: 'errands', road: true, line: 'Twice as long, half as shady.' },
  { id: 'tops', name: 'Over the tree tops', x: 830, y: 323, hours: 80, bills: 12, art: 'tree', to: ['pick'], skill: 'terrain', needs: ['mint', 'planks'], line: 'Do not look down. There is a squirrel, and it is judging you.' },
  { id: 'pick', name: 'Pick & Mix', x: 775, y: 416, hours: 0, bills: [30, 68, 105, 150], art: 'sword', to: ['steps', 'goods', 'dolphin'], joins: 'wifi', line: 'Five holes. The smith balances every sword on one finger.',
    // As sharp as possible would be the same four marbles as always. Here a strong side is worth nothing without the other one.
    puzzle: { type: 'forge', sockets: 5, even: true, goals: [20, 28, 36] },
  },
  { id: 'steps', name: 'Nine hundred steps', x: 665, y: 355, hours: 600, bills: 60, art: 'steps', to: ['parade'], skill: 'terrain', line: 'Somebody built a harbour on top of a harbour.' },
  { id: 'goods', name: 'The goods lift', x: 692, y: 460, hours: 40, bills: 0, art: 'lift', to: ['parade'], skill: 'errands', needs: ['ore', 'cart'], line: 'Goods only. Claude is good. Good enough.' },
  { id: 'dolphin', name: 'A helpful dolphin', x: 739, y: 563, hours: 100, bills: 30, art: 'dolphin', to: ['parade', 'coat'], skill: 'talk', needs: ['mouthwash', 'whistle'], line: 'He throws people. He says it is a gift.' },
  { id: 'parade', name: 'The parade', x: 593, y: 448, hours: 260, bills: 50, art: 'flag', to: ['customs', 'coat'], skill: 'errands', line: 'Left, right, left. Tofa has two left feet.' },
  { id: 'customs', name: 'Customs', x: 508, y: 360, hours: 900, bills: 110, art: 'guard', to: ['mess'], skill: 'guards', road: true, line: 'Anything to declare? Claude declares everything.' },
  { id: 'coat', name: 'Somebody’s uniform', x: 516, y: 499, hours: 2, bills: 0, art: 'uniform', to: ['mess'], cost: 300, flat: true, gives: 'uniform', line: 'Slightly used. The owner is looking for it.' },
  { id: 'mess', name: 'The officers’ mess', x: 426, y: 392, hours: 0, bills: [75, 165, 255, 375], art: 'medal', to: ['crates', 'gangway', 'gulls'], marble: { id: 'twin', stars: 2 }, line: 'They will only let a hero on board. Or a good liar.', puzzle: game('mess') },
  { id: 'crates', name: 'Among the crates', x: 331, y: 388, hours: 1200, bills: 120, art: 'crates', to: ['hold'], skill: 'errands', line: 'This side up. Barrel is on his head.' },
  { id: 'gangway', name: 'The gangway', x: 340, y: 497, hours: 500, bills: 60, art: 'gangway', to: ['hold'], skill: 'talk', needs: ['uniform', 'badge'], line: 'Everybody salutes. Claude salutes the anchor.' },
  { id: 'gulls', name: 'With the gulls', x: 403, y: 591, hours: 600, bills: 40, art: 'gull', to: ['hold'], skill: 'terrain', needs: ['mint'], line: 'They want the sandwich. There is no sandwich.' },
  { id: 'hold', name: 'The ship’s hold', x: 230, y: 452, hours: 500, bills: 105, art: 'parcel', to: ['engines', 'porthole'], skill: 'guards', joins: 'herring', line: 'One of the crew is red, and wags its tail.' },
  { id: 'engines', name: 'The engine room', x: 131, y: 387, hours: 1500, bills: 220, art: 'engine', to: ['kaboom'], skill: 'talk', line: 'Too loud to talk. That does not stop anybody.' },
  { id: 'porthole', name: 'A stuck porthole', x: 199, y: 562, hours: 1000, bills: 0, art: 'porthole', to: ['kaboom'], skill: 'terrain', needs: ['ore', 'mouthwash'], line: 'Break it from the inside, or swim to it from the outside.' },
  { id: 'kaboom', name: 'Captain Kaboom', x: 85, y: 500, hours: 0, bills: [120, 225, 330, 450], art: 'shortfuse', to: [], milestone: 'end', line: 'He runs a tight ship. It is his temper that is short.',
    puzzle: { type: 'boss', name: 'Captain Kaboom', art: 'shortfuse', quirk: 'fuse', helper: 'herring', hp: 36, moves: ['front', 'yawn', 'slam', 'spikes'], goals: [15, 11, 9], limit: 16 },
  },
]

export const LAND_SCENES: Partial<Record<SceneId, SceneDef>> = {
  start: { title: 'Outside', lines: ['There is a sky. Nobody had told them about it.', 'Severance is on his way across the sea. So Claude, Tofa and Air is... need a ship.', 'The Meteor has followed them. It falls in 100 hours.'], go: 'Out into the green' },
  meteor: { title: 'White light. The back door. Again.', lines: ['At least it is not the train any more.', 'Claude remembers the way. Everybody else remembers his life story.'], go: 'Again' },
  barrel: { title: 'Barrel joins', lines: ['“I only work here for the time being.”', 'He has been the foreman since Monday. He will be at the back door.'], go: 'Back to work' },
  reunion: { title: 'Tenants’ meeting', lines: ['Behind the mine stands Fort Condo. Everybody is there, and nobody lives here.', 'The group is back at level 0. But now the others begin to remember.', 'From now on they walk the first three stops by themselves.'], go: 'Learn something by heart' },
  egg1: { title: 'A green egg', lines: ['It hatches in Claude’s pocket. That is Mint.', 'She climbs everything. She waits in the stable from now on, on every run.'], go: 'Fresh' },
  egg2: { title: 'A blue egg', lines: ['It hatches under water. That is Mouthwash.', 'She swims everywhere. She waits in the stable from now on, on every run.'], go: 'Rinse and repeat' },
  wifi: { title: 'Wi-Fi joins', lines: ['“You looked lonely. Your purse did, too.”', 'She does not say where she gets her marbles. She will be at the back door, or near your pockets.'], go: 'Count the money' },
  herring: { title: 'Red Herring joins', lines: ['He wears a uniform and stands on two legs. Nobody has noticed.', 'He was never missing. Nobody had noticed that either.'], go: 'Good boy' },
  won: { title: 'Challenge done', lines: [], go: 'Back to the Squelchlands' },
  lost: { title: 'One Meteor too many', lines: ['That was the last one this challenge had to offer.', 'Nothing is lost. The Squelchlands wait exactly where you left them.'], go: 'Back to the Squelchlands' },
  end: { title: 'Out to sea', lines: ['The ship casts off. The captain is no longer on board, at least not in one piece.', 'Behind them the Meteor falls into the harbour. Claude is seasick already.'], go: 'What now?' },
}

export const LAND_TRIALS = {
  walk: { name: 'Nobody rides', rule: 'No bird on any run.', gives: 'boots', closes: 'bird', won: 'All the way on foot. The feet have something to say about it.' },
  alone: { name: 'Nobody else comes', rule: 'Barrel, Wi-Fi and Red Herring stay where they are, so every task has another answer.', gives: 'whistle', only: ['claude', 'tofa', 'airis'], won: 'Three were enough. Even the dolphin is impressed.' },
  first: { name: 'First try counts', rule: 'Every task just once. From then on it goes the way you did it.', gives: 'uniform', strict: true, won: 'No second thoughts. They call Claude sir now.' },
} satisfies Record<string, Omit<TrialDef, 'chapter'>>
