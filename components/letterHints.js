export const WORD_HINTS = {
  YOU: 'Second-person pronoun addressing the reader',
  MUST: "4-letter modal verb meaning 'have to' or 'ought to'",
  BE: "Shortest 'to ___' verb meaning to exist or embody",
  THE: 'Common 3-letter article before a specific noun',
  CHANGE: 'Transformation or shift you want to bring about',
  WISH: '4-letter verb meaning to hope for or desire',
  TO: '2-letter connector before an action verb',
  SEE: '3-letter verb meaning to witness or observe',
  IN: '2-letter preposition of place or state',
  WORLD: 'The Earth and all of humanity',
  MAHATMA: "Sanskrit honorific title meaning 'Great Soul'",
  GANDHI: "Surname of the leader of India's freedom movement",
};

export const LETTER_QUESTIONS = {
  A: 'In "Ahimsa" (nonviolence), this vowel appears at both the start and the end.',
  B: 'Which letter opens "Bapu", the affectionate Gujarati name meaning "Father" given to Gandhi?',
  C: 'Gandhi used a spinning wheel—the "___harkha"—as a symbol of self-reliance.',
  D: 'In 1930, Gandhi led the famous Salt March to the coastal town of "___andi" in Gujarat.',
  E: 'The most frequent vowel in English, which ends both "PEAC___" and "JUSTIC___".',
  F: 'Gandhi practiced peaceful "___asting" (going without food) as a moral protest against injustice.',
  G: 'Which letter opens "___ita" (Bhagavad Gita), the sacred text Gandhi carried for daily inspiration?',
  H: 'In "A___imsa" (nonviolence), this consonant immediately follows the opening "A".',
  I: 'Gandhi helped lead "___ndia" to independence in 1947; which vowel opens the country\'s name?',
  J: 'In 1947, "___awaharlal" Nehru became India\'s first Prime Minister alongside Gandhi\'s movement.',
  K: 'Homespun cloth promoted by Gandhi for self-sufficiency is known as "___hadi".',
  L: 'Gandhi studied law in "___ondon" from 1888 to 1891 before moving to South Africa.',
  M: 'Gandhi\'s given first name was "___ohandas" Karamchand Gandhi.',
  N: 'Gandhi championed "___onviolence" as a moral force for peaceful social reform.',
  O: 'Gandhi was born on "___ctober" 2, now observed globally as the International Day of Non-Violence.',
  P: 'Gandhi was born in 1869 in the coastal town of "___orbandar" in Gujarat.',
  Q: 'In 1942, Gandhi launched the "___uit India" movement calling for an end to British rule.',
  R: 'Gandhi lived at Sabarmati Ashram beside the Sabarmati "___iver" in Ahmedabad.',
  S: 'Gandhi\'s philosophy of truth-force, "___atyagraha", begins with this consonant.',
  T: 'Gandhi\'s autobiography is titled "The Story of My Experiments with ___ruth".',
  U: 'Which vowel opens "___nity", the harmony Gandhi sought among all people and faiths?',
  V: 'In "NON___IOLENCE", this consonant follows "NON" to begin the root word.',
  W: 'Gandhi spun cotton on a spinning "___heel" as a daily practice of self-reliance.',
  X: 'Which letter sits between "W" and "Y" in the alphabet and ends the word "SI___" (6)?',
  Y: 'In "SAT___AGRAHA" (truth-force), this letter follows "SAT".',
  Z: 'The final letter of the alphabet, and the opening letter of "___eal" (passionate devotion).',
};

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getWordHint(plainWord, isAuthor = false) {
  if (!plainWord) return '';
  const clean = plainWord.toUpperCase().replace(/^-+\s*/, '');
  if (WORD_HINTS[clean]) {
    return WORD_HINTS[clean];
  }
  const letterCount = clean.replace(/[^A-Z]/g, '').length;
  if (isAuthor) {
    return `Speaker / author credit (${letterCount} letters)`;
  }
  if (clean.includes("'")) {
    return `Contraction or possessive (${letterCount} letters)`;
  }
  return `${letterCount}-letter term in the quote`;
}

export function getLetterQuestion(letter) {
  const upper = letter.toUpperCase();
  return (
    LETTER_QUESTIONS[upper] ||
    'Which letter (A–Z) completes this cipher position?'
  );
}

export function buildQuestionChoices(targetChar, puzzleSlots, solvedLetters) {
  const target = targetChar.toUpperCase();

  // Prefer unsolved puzzle letters as distractors so choices fit the board state
  const unsolvedPool = Array.from(
    new Set(
      puzzleSlots
        .map((s) => s.char)
        .filter((ch) => ch !== target && !solvedLetters.has(ch)),
    ),
  );

  const fallbackPool = ALPHABET.filter(
    (ch) => ch !== target && !unsolvedPool.includes(ch),
  );

  const distractors = [
    ...shuffleArray(unsolvedPool),
    ...shuffleArray(fallbackPool),
  ].slice(0, 3);

  return shuffleArray([target, ...distractors]);
}
