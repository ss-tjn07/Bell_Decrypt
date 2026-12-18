import React from 'react';

export const PuzzleBoard = ({
  boardLines,
  preFilledLetters,
  solvedLetters,
  selectedSlotIdx,
  activeNum,
  quizTargetNum,
  activeWordHint,
  isWon,
  isGameOver,
  errorSlotPulse,
  onSelectSlot,
  onOpenHintQuiz,
}) => {
  return (
    <main className="puzzle-main">
      <div className="puzzle-board">
        {boardLines.map((lineObj, lineIdx) => (
          <div
            key={lineIdx}
            className={lineObj.isAuthor ? 'puzzle-row author-row' : 'puzzle-row'}
          >
            {lineObj.words.map((wordTokens, wordIdx) => (
              <div key={wordIdx} className="puzzle-word">
                {wordTokens.map((token, tokenIdx) => {
                  if (token.kind === 'punct') {
                    return (
                      <span key={tokenIdx} className="punct-slot">
                        {token.char}
                      </span>
                    );
                  }

                  const isPreFilled = preFilledLetters.has(token.char);
                  const isSolved = solvedLetters.has(token.char);
                  const isActive = token.slotIndex === selectedSlotIdx && !isWon;
                  const isSameNumber =
                    !isActive && activeNum !== null && token.num === activeNum && !isWon;
                  const isError =
                    errorSlotPulse !== null && errorSlotPulse.idx === token.slotIndex;

                  const slotClasses = [
                    'letter-slot',
                    isActive ? 'active-slot' : '',
                    isSameNumber ? 'same-number' : '',
                    isError ? 'slot-error' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');

                  const charClasses = [
                    'slot-char',
                    isPreFilled ? 'pre-filled' : isSolved ? 'user-solved char-pop' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');

                  return (
                    <div
                      key={
                        errorSlotPulse && isError
                          ? `${token.slotIndex}-err-${errorSlotPulse.tick}`
                          : token.slotIndex
                      }
                      className={slotClasses}
                      data-slot-index={token.slotIndex}
                      data-cipher-num={token.num}
                      onClick={() => onSelectSlot(token.slotIndex)}
                    >
                      <span className={charClasses}>{isSolved ? token.char : ''}</span>
                      <span className="slot-dash" />
                      <span className="slot-num">{token.num}</span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="hint-row">
        {activeWordHint && !isWon && !isGameOver ? (
          <div className="word-clue-chip" title={activeWordHint}>
            <span className="word-clue-tag">Word Hint</span>
            <span className="word-clue-text">{activeWordHint}</span>
          </div>
        ) : (
          <div />
        )}

        <div className="hint-actions">
          <button
            type="button"
            onClick={onOpenHintQuiz}
            disabled={isWon || isGameOver || quizTargetNum === null}
            className="hint-quiz-btn"
            title={
              quizTargetNum !== null
                ? `Answer a clue question to fill #${quizTargetNum}`
                : 'Answer a clue question for the selected letter'
            }
          >
            <span className="hint-quiz-icon">?</span>
            <span>{quizTargetNum !== null ? `Clue #${quizTargetNum}` : 'Clue'}</span>
          </button>
        </div>
      </div>
    </main>
  );
};
