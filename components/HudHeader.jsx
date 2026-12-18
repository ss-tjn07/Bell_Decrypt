import React from 'react';

export const HudHeader = ({
  livesRemaining,
  mistakes,
  maxMistakes,
  roundCount,
  statusMessage,
  onReshuffle,
  onOpenReset,
  onOpenInfo,
}) => {
  return (
    <header className="hud-header">
      <div className="hud-top-row">
        <button
          type="button"
          onClick={onReshuffle}
          title="Reshuffle Cipher"
          className="lives-btn"
        >
          <div className="lives-icon-wrap">
            <svg viewBox="0 0 36 36" className="lives-heart-svg">
              <path
                fill="#E5252A"
                d="M18 32.5C18 32.5 4 23.2 4 12.8C4 8.2 7.6 4.5 12 4.5C14.8 4.5 17.2 6 18 8.1C18.8 6 21.2 4.5 24 4.5C28.4 4.5 32 8.2 32 12.8C32 23.2 18 32.5 18 32.5Z"
              />
            </svg>
            <span className="lives-count">{livesRemaining}</span>
            <span className="lives-refresh-badge">↻</span>
          </div>
        </button>

        <div className="mistakes-col">
          <span className="mistakes-label">Mistakes</span>
          <div className="mistakes-tracker">
            {Array.from({ length: maxMistakes }, (_, i) =>
              i < mistakes ? (
                <span key={i} className="mistake-mark">
                  ✖
                </span>
              ) : (
                <span key={i} className="mistake-dot" />
              ),
            )}
          </div>
        </div>

        <div className="level-wrap">
          <span className="level-label">Quote #{roundCount}</span>
        </div>
      </div>

      <div className="hud-sub-row">
        <button
          type="button"
          onClick={onOpenReset}
          aria-label="Reset Game"
          className="hud-icon-btn"
        >
          <svg className="hud-icon-svg" fill="currentColor" viewBox="0 0 24 24">
            <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.488.488 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" />
          </svg>
        </button>

        <div className="status-banner">{statusMessage}</div>

        <button
          type="button"
          onClick={onOpenInfo}
          aria-label="How to Play"
          className="hud-icon-btn"
        >
          <svg className="hud-icon-svg" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
          </svg>
        </button>
      </div>
    </header>
  );
};
