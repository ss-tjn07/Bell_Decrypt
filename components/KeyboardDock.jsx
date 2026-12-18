import React from 'react';
import { KB_ROWS } from './puzzleUtils';

export const KeyboardDock = ({
  solvedLetters,
  wrongKey,
  onLetterInput,
  onPrevUnsolved,
  onNextUnsolved,
}) => {
  const renderRowKeys = (keys) =>
    keys.map((letter) => {
      const isCompleted = solvedLetters.has(letter);
      const isWrong = wrongKey === letter;
      return (
        <button
          key={letter}
          type="button"
          disabled={isCompleted}
          onClick={() => onLetterInput(letter)}
          className={[
            'key-btn',
            isCompleted ? 'key-completed' : 'key-available',
            isWrong ? 'key-wrong' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {letter}
        </button>
      );
    });

  return (
    <footer className="keyboard-dock">
      <div className="kb-row kb-row-1">{renderRowKeys(KB_ROWS[0])}</div>
      <div className="kb-row kb-row-2">{renderRowKeys(KB_ROWS[1])}</div>
      <div className="kb-row kb-row-3">
        <button
          type="button"
          onClick={onPrevUnsolved}
          className="nav-key-btn"
          title="Previous Unsolved Letter"
          aria-label="Previous Unsolved Letter"
        >
          <svg className="nav-key-svg" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
          </svg>
        </button>

        <div className="kb-row-3-keys">{renderRowKeys(KB_ROWS[2])}</div>

        <button
          type="button"
          onClick={onNextUnsolved}
          className="nav-key-btn"
          title="Next Unsolved Letter"
          aria-label="Next Unsolved Letter"
        >
          <svg className="nav-key-svg" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
          </svg>
        </button>
      </div>
    </footer>
  );
};
