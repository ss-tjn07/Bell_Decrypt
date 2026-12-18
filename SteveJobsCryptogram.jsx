import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildPuzzleData,
  buildQuestionChoices,
  ConfettiCanvas,
  CryptogramModals,
  getLetterQuestion,
  getSlotWordContext,
  getWordHint,
  HintQuestionModal,
  HudHeader,
  KeyboardDock,
  PuzzleBoard,
  useAudioFX,
} from './components';
import './SteveJobsCryptogram.css';

const DEFAULT_QUOTE_LINES = [
  'YOU MUST BE',
  'THE CHANGE',
  'YOU WISH TO SEE',
  'IN THE WORLD',
];

const DEFAULT_AUTHOR_LINE = '- MAHATMA GANDHI';
const DEFAULT_MAX_MISTAKES = 4;

export const SteveJobsCryptogram = ({
  quoteLines = DEFAULT_QUOTE_LINES,
  authorLine = DEFAULT_AUTHOR_LINE,
  maxMistakes = DEFAULT_MAX_MISTAKES,
}) => {
  const normalizedQuoteLines = useMemo(
    () => quoteLines.map((line) => line.toUpperCase()),
    [quoteLines],
  );
  const normalizedAuthorLine = useMemo(() => authorLine.toUpperCase(), [authorLine]);

  const [puzzle, setPuzzle] = useState(() =>
    buildPuzzleData(normalizedQuoteLines, normalizedAuthorLine),
  );
  const [roundCount, setRoundCount] = useState(1);
  const [solvedLetters, setSolvedLetters] = useState(
    () => new Set(puzzle.preFilledLetters),
  );
  const [selectedSlotIdx, setSelectedSlotIdx] = useState(() => puzzle.firstUnsolvedIdx);
  const [mistakes, setMistakes] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isWon, setIsWon] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Tap a letter for the green slot');
  const [activeModal, setActiveModal] = useState(null);
  const [hintQuiz, setHintQuiz] = useState(null);

  const [errorSlotPulse, setErrorSlotPulse] = useState(null);
  const [wrongKey, setWrongKey] = useState(null);

  const shellRef = useRef(null);
  const modalTimerRef = useRef(null);
  const wrongKeyTimerRef = useRef(null);
  const quizCloseTimerRef = useRef(null);

  const audio = useAudioFX();

  const clearPendingTimers = useCallback(() => {
    if (modalTimerRef.current !== null) {
      window.clearTimeout(modalTimerRef.current);
      modalTimerRef.current = null;
    }
    if (wrongKeyTimerRef.current !== null) {
      window.clearTimeout(wrongKeyTimerRef.current);
      wrongKeyTimerRef.current = null;
    }
    if (quizCloseTimerRef.current !== null) {
      window.clearTimeout(quizCloseTimerRef.current);
      quizCloseTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearPendingTimers();
  }, [clearPendingTimers]);

  const initGame = useCallback(() => {
    clearPendingTimers();
    const nextPuzzle = buildPuzzleData(normalizedQuoteLines, normalizedAuthorLine);
    setPuzzle(nextPuzzle);
    setRoundCount((c) => c + 1);
    setSolvedLetters(new Set(nextPuzzle.preFilledLetters));
    setSelectedSlotIdx(nextPuzzle.firstUnsolvedIdx);
    setMistakes(0);
    setIsGameOver(false);
    setIsWon(false);
    setActiveModal(null);
    setHintQuiz(null);
    setErrorSlotPulse(null);
    setWrongKey(null);
    setStatusMessage('Tap a letter for the green slot');
  }, [clearPendingTimers, normalizedAuthorLine, normalizedQuoteLines]);

  const retryCurrentCipher = useCallback(
    (statusText = 'Cipher reset — try again!') => {
      clearPendingTimers();
      setSolvedLetters(new Set(puzzle.preFilledLetters));
      setSelectedSlotIdx(puzzle.firstUnsolvedIdx);
      setMistakes(0);
      setIsGameOver(false);
      setIsWon(false);
      setActiveModal(null);
      setHintQuiz(null);
      setErrorSlotPulse(null);
      setWrongKey(null);
      setStatusMessage(statusText);
    },
    [clearPendingTimers, puzzle],
  );

  const findUnsolvedFrom = useCallback(
    (startIdx, direction, solved) => {
      const total = puzzle.slots.length;
      if (total === 0) return startIdx;
      for (let offset = 1; offset <= total; offset++) {
        const candidateIdx = (startIdx + direction * offset + total) % total;
        if (!solved.has(puzzle.slots[candidateIdx].char)) {
          return candidateIdx;
        }
      }
      return startIdx;
    },
    [puzzle.slots],
  );

  const selectNextUnsolved = useCallback(() => {
    setSelectedSlotIdx((prev) => findUnsolvedFrom(prev, 1, solvedLetters));
  }, [findUnsolvedFrom, solvedLetters]);

  const selectPrevUnsolved = useCallback(() => {
    setSelectedSlotIdx((prev) => findUnsolvedFrom(prev, -1, solvedLetters));
  }, [findUnsolvedFrom, solvedLetters]);

  const handleSlotClick = useCallback(
    (slotIdx) => {
      if (isGameOver || isWon) return;
      setSelectedSlotIdx(slotIdx);
      const slot = puzzle.slots[slotIdx];
      if (!slot) return;
      if (solvedLetters.has(slot.char)) {
        setStatusMessage(`#${slot.num} is already solved (${slot.char})`);
      } else {
        setStatusMessage(`Guess letter for #${slot.num}`);
      }
    },
    [isGameOver, isWon, puzzle.slots, solvedLetters],
  );

  const completeWin = useCallback(() => {
    setIsWon(true);
    audio.playWin();
    modalTimerRef.current = window.setTimeout(() => {
      setActiveModal('win');
    }, 550);
  }, [audio]);

  const applySolvedLetter = useCallback(
    (letter, anchorIdx, nextStatus) => {
      audio.playCorrect();
      const nextSolved = new Set(solvedLetters);
      nextSolved.add(letter);
      setSolvedLetters(nextSolved);
      setStatusMessage(nextStatus);

      const allSolved = puzzle.slots.every((s) => nextSolved.has(s.char));
      if (allSolved) {
        completeWin();
      } else {
        setSelectedSlotIdx(findUnsolvedFrom(anchorIdx, 1, nextSolved));
      }
    },
    [audio, completeWin, findUnsolvedFrom, puzzle.slots, solvedLetters],
  );

  const handleLetterInput = useCallback(
    (rawLetter) => {
      if (isGameOver || isWon) return;
      const guessedLetter = rawLetter.toUpperCase();

      if (solvedLetters.has(guessedLetter)) {
        setStatusMessage(`Letter "${guessedLetter}" is already placed!`);
        return;
      }

      let activeIdx = selectedSlotIdx;
      let targetSlot = puzzle.slots[activeIdx];
      if (!targetSlot || solvedLetters.has(targetSlot.char)) {
        activeIdx = findUnsolvedFrom(activeIdx, 1, solvedLetters);
        targetSlot = puzzle.slots[activeIdx];
        if (!targetSlot || solvedLetters.has(targetSlot.char)) return;
        setSelectedSlotIdx(activeIdx);
      }

      if (guessedLetter === targetSlot.char) {
        applySolvedLetter(
          guessedLetter,
          activeIdx,
          `Nice! #${targetSlot.num} = ${guessedLetter}`,
        );
      } else {
        audio.playWrong();
        const nextMistakes = mistakes + 1;
        setMistakes(nextMistakes);
        setErrorSlotPulse((prev) => ({ idx: activeIdx, tick: (prev?.tick ?? 0) + 1 }));

        setWrongKey(guessedLetter);
        if (wrongKeyTimerRef.current !== null) {
          window.clearTimeout(wrongKeyTimerRef.current);
        }
        wrongKeyTimerRef.current = window.setTimeout(() => {
          setWrongKey(null);
        }, 350);

        if (nextMistakes >= maxMistakes) {
          setIsGameOver(true);
          setStatusMessage(
            `Out of lives (${nextMistakes}/${maxMistakes} mistakes) — restarting game...`,
          );
          modalTimerRef.current = window.setTimeout(() => {
            retryCurrentCipher('Out of lives! Game restarted — try again!');
          }, 800);
        } else {
          setStatusMessage(
            `Not "${guessedLetter}" for #${targetSlot.num} (${maxMistakes - nextMistakes} left)`,
          );
        }
      }
    },
    [
      applySolvedLetter,
      audio,
      findUnsolvedFrom,
      isGameOver,
      isWon,
      maxMistakes,
      mistakes,
      puzzle.slots,
      retryCurrentCipher,
      selectedSlotIdx,
      solvedLetters,
    ],
  );

  const openHintQuiz = useCallback(() => {
    if (isGameOver || isWon) return;

    let activeIdx = selectedSlotIdx;
    let targetSlot = puzzle.slots[activeIdx];
    if (!targetSlot || solvedLetters.has(targetSlot.char)) {
      activeIdx = findUnsolvedFrom(activeIdx, 1, solvedLetters);
      targetSlot = puzzle.slots[activeIdx];
    }
    if (!targetSlot || solvedLetters.has(targetSlot.char)) return;

    setSelectedSlotIdx(activeIdx);
    const wordCtx = getSlotWordContext(puzzle.boardLines, activeIdx);

    setHintQuiz({
      slotIndex: activeIdx,
      num: targetSlot.num,
      char: targetSlot.char,
      wordTokens: wordCtx ? wordCtx.wordTokens : [],
      wordHint: wordCtx ? getWordHint(wordCtx.plainWord, wordCtx.isAuthor) : '',
      question: getLetterQuestion(targetSlot.char),
      choices: buildQuestionChoices(targetSlot.char, puzzle.slots, solvedLetters),
      wrongAttempts: [],
      isSolved: false,
    });
  }, [
    findUnsolvedFrom,
    isGameOver,
    isWon,
    puzzle.boardLines,
    puzzle.slots,
    selectedSlotIdx,
    solvedLetters,
  ]);

  const handleHintQuizAnswer = useCallback(
    (rawLetter) => {
      if (!hintQuiz || hintQuiz.isSolved || isGameOver || isWon) return;
      const guess = rawLetter.toUpperCase();

      if (guess === hintQuiz.char) {
        setHintQuiz((prev) => (prev ? { ...prev, isSolved: true } : null));
        applySolvedLetter(
          hintQuiz.char,
          hintQuiz.slotIndex,
          `Clue solved! #${hintQuiz.num} = ${hintQuiz.char}`,
        );
        if (quizCloseTimerRef.current !== null) {
          window.clearTimeout(quizCloseTimerRef.current);
        }
        quizCloseTimerRef.current = window.setTimeout(() => {
          setHintQuiz(null);
          quizCloseTimerRef.current = null;
        }, 650);
      } else {
        audio.playWrong();
        setHintQuiz((prev) => {
          if (!prev) return null;
          const nextWrong = prev.wrongAttempts.includes(guess)
            ? prev.wrongAttempts
            : [...prev.wrongAttempts, guess];
          return { ...prev, wrongAttempts: nextWrong };
        });
      }
    },
    [applySolvedLetter, audio, hintQuiz, isGameOver, isWon],
  );

  // Physical Keyboard Support
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Escape') {
        setActiveModal(null);
        setHintQuiz(null);
        return;
      }

      if (activeModal !== null || hintQuiz !== null || isGameOver || isWon) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        selectNextUnsolved();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        selectPrevUnsolved();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleLetterInput(e.key.toUpperCase());
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [
    activeModal,
    handleLetterInput,
    hintQuiz,
    isGameOver,
    isWon,
    selectNextUnsolved,
    selectPrevUnsolved,
  ]);

  const activeSlot = puzzle.slots[selectedSlotIdx];
  const activeNum = activeSlot ? activeSlot.num : null;
  const quizTargetSlot = useMemo(() => {
    if (activeSlot && !solvedLetters.has(activeSlot.char)) return activeSlot;
    const nextIdx = findUnsolvedFrom(selectedSlotIdx, 1, solvedLetters);
    const candidate = puzzle.slots[nextIdx];
    return candidate && !solvedLetters.has(candidate.char) ? candidate : null;
  }, [activeSlot, findUnsolvedFrom, puzzle.slots, selectedSlotIdx, solvedLetters]);
  const quizTargetNum = quizTargetSlot ? quizTargetSlot.num : null;
  const activeWordHint = useMemo(() => {
    const wordCtx = getSlotWordContext(puzzle.boardLines, selectedSlotIdx);
    return wordCtx ? getWordHint(wordCtx.plainWord, wordCtx.isAuthor) : '';
  }, [puzzle.boardLines, selectedSlotIdx]);
  const livesRemaining = Math.max(0, maxMistakes - mistakes);
  const fullQuoteDisplay = normalizedQuoteLines.join(' ');
  const formattedAuthorDisplay = normalizedAuthorLine.replace(/^-+\s*/, '');

  return (
    <div className="cryptogram-page">
      <div className="game-shell" ref={shellRef}>
        <ConfettiCanvas active={isWon} containerRef={shellRef} />

        <HudHeader
          livesRemaining={livesRemaining}
          mistakes={mistakes}
          maxMistakes={maxMistakes}
          roundCount={roundCount}
          statusMessage={statusMessage}
          onReshuffle={initGame}
          onOpenReset={() => setActiveModal('reset')}
          onOpenInfo={() => setActiveModal('info')}
        />

        <PuzzleBoard
          boardLines={puzzle.boardLines}
          preFilledLetters={puzzle.preFilledLetters}
          solvedLetters={solvedLetters}
          selectedSlotIdx={selectedSlotIdx}
          activeNum={activeNum}
          quizTargetNum={quizTargetNum}
          activeWordHint={activeWordHint}
          isWon={isWon}
          isGameOver={isGameOver}
          errorSlotPulse={errorSlotPulse}
          onSelectSlot={handleSlotClick}
          onOpenHintQuiz={openHintQuiz}
        />

        <KeyboardDock
          solvedLetters={solvedLetters}
          wrongKey={wrongKey}
          onLetterInput={handleLetterInput}
          onPrevUnsolved={selectPrevUnsolved}
          onNextUnsolved={selectNextUnsolved}
        />

        <HintQuestionModal
          hintQuiz={hintQuiz}
          solvedLetters={solvedLetters}
          onSelectAnswer={handleHintQuizAnswer}
          onClose={() => setHintQuiz(null)}
        />

        <CryptogramModals
          activeModal={activeModal}
          maxMistakes={maxMistakes}
          mistakes={mistakes}
          fullQuoteDisplay={fullQuoteDisplay}
          formattedAuthorDisplay={formattedAuthorDisplay}
          onClose={() => setActiveModal(null)}
          onNewCipher={initGame}
          onRetryCipher={retryCurrentCipher}
        />
      </div>
    </div>
  );
};

export default SteveJobsCryptogram;
