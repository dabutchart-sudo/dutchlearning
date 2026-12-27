import {pilotReviewKey} from '../src/engine/flashcard-sentence-pilot.js';

// Card IDs, examples and exposure histories in this preview are synthetic.
const rows = [
  ['lopen', 'to walk', 'verb', 'Ik loop naar school.', 'I walk to school.', 'Wij liepen door het park.', 'We walked through the park.'],
  ['ophouden', 'to stop', 'verb', 'Hij houdt ermee op.', 'He stops doing it.', 'Zij hield op met zingen.', 'She stopped singing.'],
  ['de bank', 'the sofa', 'noun', 'Ik zit op de bank.', 'I am sitting on the sofa.'],
  ['de bank', 'the bank', 'noun', 'De bank is vandaag gesloten.', 'The bank is closed today.'],
  ['de tafel', 'the table', 'noun', 'De tafel staat buiten.', 'The table is outside.'],
  ['het raam', 'the window', 'noun', 'Het raam staat open.', 'The window is open.'],
  ['de sleutel', 'the key', 'noun', 'De sleutel ligt hier.', 'The key is here.'],
  ['de fiets', 'the bicycle', 'noun', 'De fiets staat in de tuin.', 'The bicycle is in the garden.'],
  ['de jas', 'the coat', 'noun', 'Mijn jas hangt aan de deur.', 'My coat is hanging on the door.'],
  ['de hond', 'the dog', 'noun', 'De hond slaapt op de vloer.', 'The dog is sleeping on the floor.'],
  ['het boek', 'the book', 'noun', 'Het boek ligt op tafel.', 'The book is on the table.'],
  ['het brood', 'the bread', 'noun', 'Het brood is nog warm.', 'The bread is still warm.'],
  ['opstaan', 'to get up', 'verb', 'Ik sta elke dag vroeg op.', 'I get up early every day.'],
  ['meedoen', 'to take part', 'verb', 'Doe je morgen mee?', 'Will you take part tomorrow?'],
  ['aankomen', 'to arrive', 'verb', 'De trein komt om acht uur aan.', 'The train arrives at eight.'],
  ['uitgaan', 'to go out', 'verb', 'Wij gaan vanavond uit.', 'We are going out tonight.'],
  ['zien', 'to see', 'verb', 'Ik zag je gisteren.', 'I saw you yesterday.'],
  ['geven', 'to give', 'verb', 'Zij gaf mij een boek.', 'She gave me a book.'],
  ['eten', 'to eat', 'verb', 'Wij aten samen.', 'We ate together.'],
  ['drinken', 'to drink', 'verb', 'Hij dronk een glas water.', 'He drank a glass of water.'],
  ['houden van', 'to love', 'expression', 'Mijn ouders houden van muziek.', 'My parents love music.'],
  ['licht', 'light in weight', 'adjective', 'De tas is licht.', 'The bag is light.'],
  ['licht', 'light or illumination', 'noun', 'Het licht gaat uit.', 'The light goes out.'],
  ['snel', 'quickly', 'adverb', 'Hij loopt snel naar huis.', 'He walks home quickly.'],
];

export const pilotCards = Object.freeze(rows.map(([dutch, english, partofword], index) =>
  Object.freeze({id: `fixture-${index + 1}`, dutch, english, partofword})));

export function seedPilotState() {
  const sentences = pilotCards.flatMap((card, index) => {
    const [, , , nl, en, altNl, altEn] = rows[index];
    return [[nl, en], ...(altNl ? [[altNl, altEn]] : [])].map(([dutch, english], position) => {
      const pair = {
        id: `${card.id}-example-${position + 1}`, cardId: card.id, revision: 1,
        nl: dutch, en: english, difficulty: 1,
        context: position ? 'outdoors' : 'daily life', construction: position ? 'past' : 'present',
        source: 'fixture', createdAt: '2026-12-01T12:00:00Z',
      };
      return {
        ...pair,
        reviews: [{status: 'approved', key: pilotReviewKey(card, pair), source: 'fixture', at: pair.createdAt, reason: 'Synthetic baseline'}],
      };
    });
  });
  return {revision: 1, sentences, exposures: [], usage: []};
}

const replacements = [
  ['Zij loopt naar de winkel.', 'She walks to the shop.'],
  ['Ik houd nu op met lezen.', 'I will stop reading now.'],
  ['We zitten samen op de bank.', 'We are sitting on the sofa together.'],
  ['Ik ga morgen naar de bank.', 'I am going to the bank tomorrow.'],
  ['We eten aan de tafel in de keuken.', 'We eat at the table in the kitchen.'],
  ['Ik doe het raam dicht.', 'I am closing the window.'],
  ['Waar is mijn sleutel?', 'Where is my key?'],
  ['Ik zet mijn fiets in de schuur.', 'I put my bicycle in the shed.'],
  ['Neem je jas mee.', 'Take your coat with you.'],
  ['De hond wacht bij de deur.', 'The dog is waiting by the door.'],
  ['Ik lees dit boek graag.', 'I enjoy reading this book.'],
  ['Ik koop brood voor morgen.', 'I am buying bread for tomorrow.'],
  ['Morgen sta ik om zeven uur op.', 'Tomorrow I will get up at seven.'],
  ['Zij doet vandaag mee.', 'She is taking part today.'],
  ['Wij kwamen laat aan.', 'We arrived late.'],
  ['Hij gaat op zaterdag uit.', 'He goes out on Saturdays.'],
  ['Ik zie de bus al.', 'I can see the bus already.'],
  ['Kun je me het boek geven?', 'Can you give me the book?'],
  ['We eten om zes uur.', 'We eat at six.'],
  ['Bij het ontbijt drink ik thee.', 'I drink tea at breakfast.'],
  ['Wij houden van lange wandelingen.', 'We love long walks.'],
  ['Deze doos is licht.', 'This box is light.'],
  ['Doe je het licht aan?', 'Will you turn on the light?'],
  ['Ze kan snel lezen.', 'She can read quickly.'],
];

export async function mockPilotGeneration(card, scenario) {
  if (scenario === 'unavailable') throw new Error('Simulated provider unavailable');
  const [nl, en] = replacements[pilotCards.indexOf(card)];
  return {candidate: scenario === 'malformed' ? {nl} : {nl, en, difficulty: 1, context: 'home', construction: 'present'}, cost: 2};
}

export const reviewCriteria = ['grammar', 'naturalness', 'translation', 'meaning', 'inflection', 'level', 'variety', 'ambiguity'];

export async function mockPilotReview(scenario) {
  if (scenario === 'unavailable') throw new Error('Simulated reviewer unavailable');
  if (scenario === 'malformed') return {reply: {status: 'approved'}, cost: 1};
  const checks = Object.fromEntries(reviewCriteria.map(name => [name, 'pass']));
  if (scenario === 'uncertain') checks.meaning = 'uncertain';
  if (scenario === 'rejected') checks.translation = 'fail';
  return {reply: {status: scenario, checks, reason: `Simulated ${scenario} review`}, cost: 1};
}
