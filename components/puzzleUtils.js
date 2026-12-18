export const KB_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

export const CONFETTI_COLORS = ['#32D74B', '#1D8BF1', '#F59E0B', '#EC4899', '#8B5CF6'];

export function buildPuzzleData(quoteLines, authorLine) {
  const fullText = [...quoteLines, authorLine].join(' ');
  const uniqueLetters = Array.from(new Set(fullText.replace(/[^A-Z]/g, '').split('')));

  const numbersPool = Array.from({ length: 26 }, (_, i) => i + 1);
  for (let i = numbersPool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [numbersPool[i], numbersPool[j]] = [numbersPool[j], numbersPool[i]];
  }

  const letterToNum = {};
  uniqueLetters.forEach((char, idx) => {
    letterToNum[char] = numbersPool[idx];
  });

  const shuffledLetters = [...uniqueLetters].sort(() => Math.random() - 0.5);
  const clueCount = Math.max(3, Math.round(uniqueLetters.length * 0.28));
  const preFilledLetters = new Set(shuffledLetters.slice(0, clueCount));

  const slots = [];
  const rawLines = [
    ...quoteLines.map((text) => ({ text, isAuthor: false })),
    { text: authorLine, isAuthor: true },
  ];

  const boardLines = rawLines.map((lineObj) => {
    const words = lineObj.text.split(' ').map((word) => {
      const tokens = [];
      for (let i = 0; i < word.length; i++) {
        const ch = word[i];
        if (/[A-Z]/.test(ch)) {
          const slotIndex = slots.length;
          const num = letterToNum[ch];
          slots.push({ index: slotIndex, char: ch, num });
          tokens.push({ kind: 'slot', slotIndex, char: ch, num });
        } else {
          tokens.push({ kind: 'punct', char: ch });
        }
      }
      return tokens;
    });
    return { isAuthor: lineObj.isAuthor, words };
  });

  const firstUnsolvedIdx = slots.findIndex((s) => !preFilledLetters.has(s.char));

  return {
    preFilledLetters,
    slots,
    boardLines,
    firstUnsolvedIdx: firstUnsolvedIdx !== -1 ? firstUnsolvedIdx : 0,
  };
}

export function getSlotWordContext(boardLines, slotIdx) {
  for (const lineObj of boardLines) {
    for (const wordTokens of lineObj.words) {
      const hasTarget = wordTokens.some(
        (token) => token.kind === 'slot' && token.slotIndex === slotIdx,
      );
      if (hasTarget) {
        const plainWord = wordTokens.map((token) => token.char).join('');
        return {
          plainWord,
          wordTokens,
          isAuthor: lineObj.isAuthor,
        };
      }
    }
  }
  return null;
}
