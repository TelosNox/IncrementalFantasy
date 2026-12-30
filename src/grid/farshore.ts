// The third chapter: across the far shore to the attic. Every run begins on the ship, and it lands at any harbour somebody has reached before.
// Whoever lands late saves time, but the attic is locked, and the keys and the Bills are farther up front.
import { board, type BoardId } from '../shore/boards'
import type { NodeDef, SceneDef, SceneId } from './content'
import type { Puzzle } from './puzzles'

const game = (id: BoardId): Puzzle => board(id).puzzle

export const SHORE: NodeDef[] = [
  { id: 'deck', name: 'The ship', x: 58, y: 600, hours: 0, bills: 0, art: 'boat', to: ['sofa', 'gulch', 'blast'] },
  { id: 'sofa', name: 'Costa del Sofa', x: 70, y: 500, hours: 22, bills: 2, art: 'sunbed', to: ['villa'], skill: 'errands', port: true, line: 'Every sunbed has a towel on it. No towel has a person on it.' },
  { id: 'villa', name: 'A villa for sale', x: 178, y: 460, hours: 0, bills: [3, 7, 12, 20], art: 'villa', to: ['jelly'], line: 'Sea view, and a lot of character. Mostly in the attic floor.', puzzle: game('attic') },
  { id: 'jelly', name: 'Her Jelliness', x: 262, y: 388, hours: 0, bills: [4, 8, 14, 22], art: 'jellyphase', to: ['shift', 'cliffs'], line: 'She rules the beach. Tofa gets up from her sunbed, just for this.', puzzle: game('jelly') },
  { id: 'shift', name: 'Sunbed duty', x: 82, y: 372, hours: 110, bills: 34, art: 'towel', to: ['coal'], skill: 'errands', line: 'Somebody has to fold all those towels. They pay by the towel.' },
  { id: 'cliffs', name: 'Up the cliff', x: 178, y: 316, hours: 30, bills: 2, art: 'cliff', to: ['coal'], skill: 'terrain', line: 'The view is great. Claude has his eyes closed.' },
  { id: 'coal', name: 'Coal Comfort', x: 70, y: 246, hours: 0, bills: [4, 12, 20, 30], art: 'flame', to: ['rails', 'cable', 'raffle', 'cabin'], line: 'The whole town smells of coal. Tonight more than usual.', puzzle: game('village') },
  { id: 'raffle', name: 'The grand raffle', x: 62, y: 128, hours: 900, bills: 40, art: 'ticket', to: ['coal'], skill: 'talk', once: true, gives: 'pass', line: 'First prize: a golden ticket. Second prize: a towel.' },
  { id: 'rails', name: 'The old rails', x: 176, y: 172, hours: 140, bills: 10, art: 'rails', to: ['saucer'], skill: 'errands', line: 'Built for coal. Also fine for people, says a sign without a date.' },
  { id: 'cable', name: 'The cable car', x: 222, y: 244, hours: 3, bills: 0, art: 'cable', to: ['saucer'], cost: 45, flat: true, line: 'Two adults, one dog. The dog pays full price.' },
  { id: 'cabin', name: 'The golden cabin', x: 158, y: 66, hours: 20, bills: 24, art: 'cabin', to: ['saucer'], skill: 'talk', needs: ['pass'], line: 'Golden ticket holders get a cushion. And a handshake.' },
  { id: 'saucer', name: 'The Fizz Saucer', x: 292, y: 128, hours: 60, bills: 8, art: 'saucer', to: ['grabber', 'matinee'], skill: 'guards', line: 'One booth per visitor and day. House rules.' },
  { id: 'grabber', name: 'Claw-o-Matic', x: 384, y: 58, hours: 0, bills: [8, 20, 34, 52], art: 'claw', to: ['pit'], line: 'Everybody has already picked what they want.', puzzle: game('grabber') },
  { id: 'matinee', name: 'The matinee', x: 390, y: 204, hours: 0, bills: [10, 24, 40, 62], art: 'ring', to: ['pit'], line: 'Four foes before lunch. Children sit in the front.', puzzle: game('matinee') },
  { id: 'pit', name: 'The Sandpit', x: 480, y: 128, hours: 80, bills: 10, art: 'pit', to: ['bigone', 'evening'], skill: 'guards', joins: 'barrel', line: 'There is a prison under the park. It is cheaper than the hotel.' },
  { id: 'bigone', name: 'The Big One', x: 590, y: 58, hours: 0, bills: [30, 68, 105, 150], art: 'bigclaw', to: ['dealer', 'dunes', 'quicksand'], line: 'The largest claw in the world. The plush is the same size.', puzzle: game('bigone') },
  { id: 'evening', name: 'The main event', x: 535, y: 228, hours: 0, bills: [15, 28, 42, 60], art: 'curtain', to: ['dealer', 'dunes', 'quicksand'], gives: 'key', line: 'Whoever takes part gets a key. Nobody knows what it is for.', puzzle: game('evening') },
  { id: 'dealer', name: 'A used buggy', x: 700, y: 120, hours: 3, bills: 0, art: 'buggy', to: ['dunes'], cost: 90, flat: true, gives: 'buggy', line: 'One careful owner. He would like to stay anonymous.' },
  { id: 'dunes', name: 'The long dunes', x: 604, y: 310, hours: 300, bills: 30, art: 'dunes', to: ['gulch'], skill: 'errands', road: true, line: 'Sand. On the left there is also sand.' },
  { id: 'quicksand', name: 'Quicksand', x: 420, y: 305, hours: 130, bills: 4, art: 'quicksand', to: ['gulch'], skill: 'terrain', line: 'It is quicker, as the name says.' },
  { id: 'gulch', name: 'Stargazer Gulch', x: 448, y: 490, hours: 60, bills: 14, art: 'campfire', to: ['lecture', 'canyon', 'cave'], skill: 'talk', port: true, line: 'Red Herring’s home. He never said he had one. Nobody ever asked.' },
  { id: 'cave', name: 'The cave of the elders', x: 340, y: 420, hours: 1300, bills: 80, art: 'cave', to: ['gulch'], skill: 'guards', once: true, gives: 'chart', line: 'They have been dead for ages. They still complain about the noise.' },
  { id: 'lecture', name: 'Grandpa’s lecture', x: 604, y: 508, hours: 380, bills: 70, art: 'planet', to: ['nibble'], skill: 'talk', line: 'The planet is alive. It takes him three evenings to say so.' },
  { id: 'canyon', name: 'Down the canyon', x: 590, y: 410, hours: 180, bills: 12, art: 'canyon', to: ['nibble'], skill: 'terrain', line: 'Down is quick. It is only the end of it that is hard.' },
  { id: 'nibble', name: 'Nibble, by night', x: 706, y: 410, hours: 0, bills: [32, 72, 110, 158], art: 'flame', to: ['manor'], milestone: 'reunion', line: 'Claude’s village. It burned down years ago. It does so every night.', puzzle: game('ends') },
  { id: 'manor', name: 'The haunted house', x: 806, y: 336, hours: 0, bills: [30, 68, 105, 150], art: 'manor', to: ['crypt'], line: 'Somebody upstairs is walking about. It is the floor, leaving.', puzzle: game('loft') },
  { id: 'crypt', name: 'The coffin cellar', x: 776, y: 220, hours: 100, bills: 12, art: 'coffin', to: ['safe', 'ropes', 'shaft'], skill: 'guards', joins: 'vincent', line: 'One of the coffins is snoring.' },
  { id: 'safe', name: 'The safe', x: 818, y: 70, hours: 700, bills: 20, art: 'safe', to: ['ropes', 'shaft'], skill: 'errands', gives: 'key', line: 'Four numbers. Claude tries his birthday. It is Severance’s birthday.' },
  { id: 'ropes', name: 'The rope bridge', x: 880, y: 197, hours: 400, bills: 48, art: 'ropes', to: ['reactor4'], skill: 'terrain', line: 'It broke here once. Claude tells everybody. Everybody was there.' },
  { id: 'shaft', name: 'Through the mountain', x: 938, y: 116, hours: 50, bills: 10, art: 'tunnel', to: ['reactor4'], skill: 'terrain', needs: ['chart'], line: 'Grandpa’s map calls it a short cut. Grandpa is nine hundred years old.' },
  { id: 'reactor4', name: 'Reactor on top', x: 990, y: 196, hours: 0, bills: [45, 100, 155, 225], art: 'reactor', to: ['slime'], line: 'Freshly brewed at nine thousand feet. That is why it is lukewarm.',
    puzzle: {
      type: 'reactor', goals: [15, 22, 32],
      doors: [{ asks: ['errands', 'talk'], loot: 6 }, { asks: ['fights', 'guards'], loot: 7, rule: 'left' }, { asks: ['errands', 'guards', 'guards'], loot: 8 }, { asks: ['errands', 'fights', 'terrain'], loot: 7, rule: 'left' }, { asks: ['fights', 'talk'], loot: 6, rule: 'left' }],
    },
  },
  { id: 'slime', name: 'Slime of the Times', x: 930, y: 282, hours: 0, bills: [60, 135, 210, 300], art: 'mitoslime', to: ['blast'], line: 'It has an opinion on everything. That is what makes you so sleepy.', puzzle: game('slime') },
  { id: 'blast', name: 'Blastoff Burg', x: 850, y: 540, hours: 500, bills: 105, art: 'rocket', to: ['rust', 'plug', 'raft'], skill: 'errands', port: true, joins: 'cider', line: 'The rocket has been about to start for years. It leans on the pub.' },
  { id: 'rust', name: 'Scraping off rust', x: 766, y: 604, hours: 700, bills: 420, art: 'rust', to: ['plug', 'raft'], skill: 'errands', line: 'The rocket is held together by rust. So they paint it instead.' },
  { id: 'plug', name: 'A spark plug', x: 800, y: 466, hours: 2, bills: 0, art: 'plug', to: ['bronze'], cost: 300, flat: true, gives: 'plug', line: 'The only one in town. It says so on the price tag.' },
  { id: 'bronze', name: 'The Tiny Bronze', x: 944, y: 468, hours: 300, bills: 40, art: 'plane', to: ['beach'], skill: 'talk', needs: ['plug'], line: 'A very small plane. Three fly, three hold on.' },
  { id: 'raft', name: 'A raft, more or less', x: 956, y: 590, hours: 1200, bills: 120, art: 'raft', to: ['beach'], skill: 'terrain', line: 'Two barrels and a door. Barrel takes it personally.' },
  { id: 'beach', name: 'A quiet beach', x: 1036, y: 530, hours: 300, bills: 50, art: 'palm', to: ['collector', 'jungle'], skill: 'talk', line: 'Nobody has put a towel here for three thousand years.' },
  { id: 'collector', name: 'The key collector', x: 1032, y: 428, hours: 2, bills: 0, art: 'collector', to: ['jungle'], cost: 600, flat: true, gives: 'key', line: 'He owns nine hundred keys. He has never found a door.' },
  { id: 'jungle', name: 'The jungle', x: 950, y: 370, hours: 700, bills: 90, art: 'jungle', to: ['hatch'], skill: 'terrain', line: 'Something is watching. It is mostly bored.' },
  { id: 'hatch', name: 'The attic hatch', x: 1036, y: 318, hours: 1050, bills: 140, art: 'hatch', to: ['thing'], skill: 'guards', needs: ['key'], line: 'An ancient temple. The ancients called it storage.' },
  { id: 'thing', name: 'The Thing', x: 1060, y: 90, hours: 0, bills: [120, 225, 330, 450], art: 'boolinen', to: [], milestone: 'end', line: 'Something wears a bed sheet. Nobody dares to look what.', puzzle: game('thing') },
]

export const SHORE_SCENES: Partial<Record<SceneId, SceneDef>> = {
  start: { title: 'Land in sight', lines: ['Everybody is seasick. Claude says he is not. He says it over the railing.', 'Claude, Air is... and Red Herring go ashore. Tofa lies down on the beach and only gets up for bosses.', 'The Meteor has crossed the sea as well. It falls in 100 hours.'], go: 'Ashore' },
  meteor: { title: 'White light. The ship. Again.', lines: ['The sea is as rough as before, and so is breakfast.', 'But wherever you have found a harbour on foot, the ship can land right away next time.'], go: 'Again' },
  barrel: { title: 'Barrel is back', lines: ['“I am innocent. I only wanted to see the claw machine.”', 'He got better on dry land. From now on he is ashore from the start.'], go: 'Out of here' },
  reunion: { title: 'Everybody remembers Claude', lines: ['All of Nibble says hello. They remember him well, and they read it from a sheet.', 'The group is back at level 0. But now the others begin to remember.', 'From now on they walk the first three stops by themselves.'], go: 'Learn something by heart' },
  vincent: { title: 'Vin Cent joins', lines: ['“Thirty years I have slept here. Is it Monday?”', 'It is. He comes along anyway, and brings his own bottle.'], go: 'Close the lid' },
  cider: { title: 'Cider joins', lines: ['“I nearly went to space once. They ran out of petrol. Or I did.”', 'He knows a plane. He would rather not say how he knows it.'], go: 'Chocks away' },
  pass: { title: 'A golden ticket', lines: ['Number 4711 wins. Claude has bought all the others as well.', 'The golden cabin takes you to the Fizz Saucer from now on, on every run.'], go: 'First class' },
  chart: { title: 'Grandpa’s map', lines: ['The elders give up. They only wanted somebody to talk to.', 'The map shows a way through the mountain. You keep it, on every run.'], go: 'This way up' },
  end: { title: 'I have to tell you something', lines: ['Behind the attic there is a quiet lake. Air is... goes ahead on her own.', '“I have to tell you something important,” she says. “Air is—”', 'This time nothing falls over. Nobody interrupts her. She just does not say it.', 'The Meteor falls. On the ship she is there again, as always. But nobody has ever seen her come back from that lake.'], go: 'Back to the ship' },
}
