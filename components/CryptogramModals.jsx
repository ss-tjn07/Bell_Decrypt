import React, { useEffect, useState } from 'react';
import nextClueImg from '../assets/next-clue.jpg';

export const CryptogramModals = ({
  activeModal,
  maxMistakes,
  mistakes,
  fullQuoteDisplay,
  formattedAuthorDisplay,
  onClose,
  onNewCipher,
  onRetryCipher,
}) => {
  const [isClueExpanded, setIsClueExpanded] = useState(false);

  useEffect(() => {
    if (activeModal !== 'win') {
      setIsClueExpanded(false);
    }
  }, [activeModal]);

  if (!activeModal) return null;

  if (activeModal === 'info') {
    return (
      <div className="modal-backdrop">
        <div className="modal-card">
          <div className="modal-header">
            <h2 className="modal-title">How to Play</h2>
            <button type="button" onClick={onClose} className="modal-close-btn">
              ✕
            </button>
          </div>
          <ul className="modal-rules-list">
            <li className="modal-rule-item">
              <span className="rule-num-green">1.</span>
              <span>
                Each unique letter (<strong>A–Z</strong>) is assigned a secret number from{' '}
                <strong>1 to 26</strong>.
              </span>
            </li>
            <li className="modal-rule-item">
              <span className="rule-num-green">2.</span>
              <span>
                The same number always represents the <strong>same letter</strong> across the quote
                and author.
              </span>
            </li>
            <li className="modal-rule-item">
              <span className="rule-num-green">3.</span>
              <span>
                Tap any empty slot (highlighted in <span className="rule-green-pill">green</span>)
                and type or tap the matching letter on the keyboard.
              </span>
            </li>
            <li className="modal-rule-item">
              <span className="rule-num-red">4.</span>
              <span>
                Be careful! <strong>{maxMistakes} mistakes</strong> will restart the round. Tap{' '}
                <strong>Clue #</strong> to answer a letter question and fill its number.
              </span>
            </li>
          </ul>
          <button
            type="button"
            onClick={onClose}
            className="btn-primary-green"
            style={{ marginTop: 20 }}
          >
            Got It!
          </button>
        </div>
      </div>
    );
  }

  if (activeModal === 'reset') {
    return (
      <div className="modal-backdrop">
        <div className="modal-card modal-card-centered">
          <h2 className="modal-title" style={{ marginBottom: 8 }}>
            New Cipher Shuffle?
          </h2>
          <p className="modal-desc">
            This will assign brand-new random numbers (1–26) to the quote and reset your progress.
          </p>
          <div className="modal-actions-row">
            <button type="button" onClick={onClose} className="btn-secondary-gray">
              Cancel
            </button>
            <button type="button" onClick={onNewCipher} className="btn-primary-blue">
              Reshuffle
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (activeModal === 'gameover') {
    return (
      <div className="modal-backdrop modal-backdrop-dark">
        <div className="modal-card modal-card-centered">
          <div className="gameover-icon">✕</div>
          <h2 className="modal-title-lg">Out of Mistakes!</h2>
          <p className="modal-desc">
            You made {maxMistakes} incorrect guesses. Want to retry this cipher or generate a new
            one?
          </p>
          <div className="modal-actions-col">
            <button type="button" onClick={onRetryCipher} className="btn-primary-green">
              Try Same Cipher Again
            </button>
            <button
              type="button"
              onClick={onNewCipher}
              className="btn-secondary-gray btn-secondary-gray-full"
            >
              New Cipher Numbers
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-backdrop">
      <div className="modal-card modal-card-centered modal-card-win">
        <div className="win-pill">Cipher Decrypted!</div>
        <blockquote className="win-quote">“{fullQuoteDisplay}”</blockquote>
        <p className="win-author">— {formattedAuthorDisplay}</p>

        <div className="next-clue-showcase">
          <div
            className="next-clue-frame"
            onClick={() => setIsClueExpanded(true)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsClueExpanded(true);
              }
            }}
            aria-label="Enlarge next clue image"
          >
            <img
              src={nextClueImg}
              alt="Here is your next clue"
              className="next-clue-image"
            />
            <div className="next-clue-shimmer" aria-hidden="true" />
            <span className="clue-sparkle clue-sparkle-1" aria-hidden="true">✦</span>
            <span className="clue-sparkle clue-sparkle-2" aria-hidden="true">✧</span>
            <span className="clue-sparkle clue-sparkle-3" aria-hidden="true">✦</span>
            <span className="clue-sparkle clue-sparkle-4" aria-hidden="true">✧</span>
            <span className="next-clue-zoom-hint">Tap to enlarge</span>
          </div>

          <a
            href={nextClueImg}
            download="here-is-your-next-clue.jpg"
            className="next-clue-download-btn"
          >
            Save Clue Image
          </a>
        </div>

        <div className="win-stats win-stats-compact">
          <div>
            <div className="win-stat-value">
              {mistakes} / {maxMistakes}
            </div>
            <div className="win-stat-label">Mistakes</div>
          </div>
          <div className="win-stat-divider" />
          <div>
            <div className="win-stat-value win-stat-value-blue">
              {Math.max(0, maxMistakes - mistakes)} Left
            </div>
            <div className="win-stat-label">Lives</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onNewCipher}
          className="btn-primary-green btn-primary-green-lg"
        >
          Play Again (New Cipher)
        </button>
      </div>

      {isClueExpanded && (
        <div
          className="clue-lightbox"
          onClick={() => setIsClueExpanded(false)}
          role="dialog"
          aria-label="Next clue preview"
        >
          <div className="clue-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="clue-lightbox-close"
              onClick={() => setIsClueExpanded(false)}
              aria-label="Close preview"
            >
              ✕
            </button>
            <img
              src={nextClueImg}
              alt="Here is your next clue"
              className="clue-lightbox-img"
            />
          </div>
        </div>
      )}
    </div>
  );
};
