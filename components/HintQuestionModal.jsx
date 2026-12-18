import React, { useEffect, useRef, useState } from 'react';

export const HintQuestionModal = ({
  hintQuiz,
  solvedLetters,
  onSelectAnswer,
  onClose,
}) => {
  const [typedAnswer, setTypedAnswer] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    setTypedAnswer('');
    if (hintQuiz && !hintQuiz.isSolved && inputRef.current) {
      inputRef.current.focus();
    }
  }, [hintQuiz?.slotIndex, hintQuiz?.isSolved]);

  if (!hintQuiz) return null;

  const { num, char, wordTokens, wordHint, question, choices, wrongAttempts, isSolved } = hintQuiz;
  const lastWrong = wrongAttempts.length > 0 ? wrongAttempts[wrongAttempts.length - 1] : null;

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (isSolved) return;
    const cleaned = typedAnswer.trim().toUpperCase().replace(/[^A-Z]/g, '');
    if (!cleaned) return;
    onSelectAnswer(cleaned.slice(0, 1));
    setTypedAnswer('');
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card hint-quiz-card">
        <div className="modal-header">
          <div className="hint-quiz-title-wrap">
            <span className="hint-quiz-num-pill">Cipher #{num}</span>
            <h2 className="modal-title">Letter Clue Question</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="modal-close-btn"
            aria-label="Close question hint"
          >
            ✕
          </button>
        </div>

        <div className="hint-word-strip" aria-label="Word context">
          {wordTokens.map((token, idx) => {
            if (token.kind === 'punct') {
              return (
                <span key={idx} className="hint-word-punct">
                  {token.char}
                </span>
              );
            }
            const isTarget = token.num === num;
            const isAlreadySolved = solvedLetters.has(token.char) || (isTarget && isSolved);
            return (
              <div
                key={idx}
                className={[
                  'hint-word-tile',
                  isTarget ? 'hint-word-tile-target' : '',
                  isAlreadySolved ? 'hint-word-tile-solved' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <span className="hint-word-char">
                  {isAlreadySolved ? token.char : '?'}
                </span>
                <span className="hint-word-num">{token.num}</span>
              </div>
            );
          })}
        </div>

        {wordHint && (
          <div className="hint-word-clue-box">
            <span className="hint-word-clue-label">Word Hint:</span> {wordHint}
          </div>
        )}

        <div className="hint-question-box">
          <p className="hint-question-text">{question}</p>
        </div>

        {isSolved ? (
          <div className="hint-quiz-success">
            Correct! <strong>#{num} = {char}</strong> — filled on the puzzle word!
          </div>
        ) : (
          <>
            <div className="hint-choices-grid" role="group" aria-label="Answer choices">
              {choices.map((choice) => {
                const isWrongChoice = wrongAttempts.includes(choice);
                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={isWrongChoice}
                    onClick={() => onSelectAnswer(choice)}
                    className={[
                      'hint-choice-btn',
                      isWrongChoice ? 'hint-choice-wrong' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>

            <form className="hint-type-form" onSubmit={handleFormSubmit}>
              <input
                ref={inputRef}
                type="text"
                maxLength={1}
                value={typedAnswer}
                onChange={(e) => setTypedAnswer(e.target.value.toUpperCase())}
                placeholder="Or type A–Z"
                aria-label="Type answer letter"
                className="hint-type-input"
              />
              <button type="submit" className="btn-primary-blue hint-type-submit">
                Fill #{num}
              </button>
            </form>

            {lastWrong && (
              <p className="hint-quiz-feedback">
                Not <strong>{lastWrong}</strong> — try another answer!
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
};
