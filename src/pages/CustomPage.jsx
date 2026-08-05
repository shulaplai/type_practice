import { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Paper, Slide, TextField, Alert,
} from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import HomeIcon from '@mui/icons-material/Home';
import ReplayIcon from '@mui/icons-material/Replay';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useNavigate } from 'react-router-dom';
import useCustomMode from '../hooks/useCustomMode.js';
import { normalizeJyutping } from '../utils/jyutping.js';
import CharacterGrid from '../components/CharacterGrid.jsx';
import TypingInput from '../components/TypingInput.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import ErrorBankCta from '../components/ErrorBankCta.jsx';

export default function CustomPage() {
  const navigate = useNavigate();
  const [textInput, setTextInput] = useState('');
  const {
    phase,
    characters,
    charIndex,
    unlockedUpTo,
    userInput,
    setUserInput,
    result,
    score,
    currentChar,
    progress,
    hasUnknownChars,
    isComplete,
    convertText,
    updateJyutping,
    startPractice,
    submitAnswer,
    nextChar,
    retry,
    resetAll,
  } = useCustomMode();

  // Auto-advance after correct answer
  useEffect(() => {
    if (result === 'correct') {
      const timer = setTimeout(() => {
        nextChar();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [result, nextChar]);

  // Auto-detect exact match
  useEffect(() => {
    if (phase === 'practice' && result === null && currentChar && userInput.trim()) {
      // Auto-skip punctuation
      const isPunct = /^[，。？！、；：「」『』""''.,!?;:\s]$/.test(currentChar.char);
      if (isPunct) {
        submitAnswer();
        return;
      }
      if (currentChar.jyutping) {
        const normalizedInput = normalizeJyutping(userInput);
        const normalizedAnswer = normalizeJyutping(currentChar.jyutping);
        if (normalizedInput === normalizedAnswer) {
          submitAnswer();
        }
      }
    }
  }, [userInput, currentChar, result, phase, submitAnswer]);

  const handleSubmit = () => {
    if (userInput.trim() && result === null) {
      submitAnswer();
    }
  };

  // === PHASE: INPUT ===
  if (phase === 'input') {
    return (
      <Box sx={{ maxWidth: 600, mx: 'auto' }}>
        <Typography variant="h5" fontWeight={700} textAlign="center" gutterBottom>
          📝 自訂文字練習
        </Typography>
        <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mb: 3 }}>
          貼上你想要練習嘅中文文字，系統會自動轉換做粵拼，然後逐字解鎖練習。
        </Typography>

        <TextField
          fullWidth
          multiline
          minRows={6}
          maxRows={12}
          placeholder="喺呢度貼上中文文字…"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          sx={{ mb: 2 }}
          inputProps={{
            style: {
              fontSize: '1.2rem',
              fontFamily: '"Noto Serif TC", serif',
              lineHeight: 1.8,
            },
          }}
        />

        <Box sx={{ textAlign: 'center' }}>
          <Button
            variant="contained"
            size="large"
            startIcon={<AutoAwesomeIcon />}
            disabled={!textInput.trim()}
            onClick={() => convertText(textInput)}
            sx={{ minWidth: 160 }}
          >
            轉換為練習
          </Button>
        </Box>

        <Box sx={{ textAlign: 'center', mt: 3 }}>
          <Button
            variant="text"
            startIcon={<HomeIcon />}
            onClick={() => navigate('/')}
          >
            返去首頁
          </Button>
        </Box>
      </Box>
    );
  }

  // === PHASE: PREVIEW ===
  if (phase === 'preview') {
    const customText = {
      title: null,
      author: null,
      dynasty: null,
      characters,
    };

    return (
      <Box>
        <Typography variant="h5" fontWeight={700} textAlign="center" gutterBottom>
          🔍 預覽同修正
        </Typography>
        <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mb: 1 }}>
          檢查粵拼係咪正確。點擊任何字嘅 ✏️ 圖示可以修改粵拼（特別係多音字）。
        </Typography>

        {hasUnknownChars && (
          <Alert severity="warning" sx={{ mb: 2, maxWidth: 600, mx: 'auto' }}>
            有啲字未搵到粵拼（顯示 <strong>?</strong>）。請點擊修改佢哋先開始練習。
          </Alert>
        )}

        <CharacterGrid
          text={customText}
          currentIndex={-1}
          unlockedUpTo={characters.length - 1}
          editable={true}
          onEdit={updateJyutping}
        />

        <Box sx={{ textAlign: 'center', mt: 3 }}>
          <Button
            variant="contained"
            size="large"
            startIcon={<PlayArrowIcon />}
            disabled={hasUnknownChars}
            onClick={() => {
              const ok = startPractice();
              if (!ok) {
                // blocked by hasUnknownChars — button already disabled
              }
            }}
            sx={{ minWidth: 160 }}
          >
            開始練習
          </Button>
          {hasUnknownChars && (
            <Typography variant="caption" display="block" color="error.main" sx={{ mt: 1 }}>
              請先修正所有「?」嘅字
            </Typography>
          )}
          <Box sx={{ mt: 2 }}>
            <Button
              variant="text"
              onClick={() => resetAll()}
            >
              ← 返去重新輸入
            </Button>
          </Box>
        </Box>
      </Box>
    );
  }

  // === PHASE: PRACTICE ===
  if (phase === 'practice' && !isComplete) {
    const practiceText = {
      title: null,
      author: null,
      dynasty: null,
      characters,
    };

    return (
      <Box>
        <ProgressBar
          progress={{
            line: charIndex + 1,
            total: characters.length,
            poemIndex: 0,
            totalPoems: 1,
            currentPoemLines: characters.length,
            currentLineInPoem: charIndex + 1,
          }}
          unit="個字"
          sectionLabel="自訂"
        />

        <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', md: 'row' } }}>
          {/* Left: Character Grid */}
          <Box sx={{ flex: { md: 2 }, minWidth: 0 }}>
            <CharacterGrid
              text={practiceText}
              currentIndex={charIndex}
              unlockedUpTo={unlockedUpTo}
              editable={false}
            />
          </Box>

          {/* Right: Input Area */}
          <Box sx={{ flex: { md: 1 }, minWidth: { md: 280 } }}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, md: 3 },
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                position: { md: 'sticky' },
                top: { md: 88 },
              }}
            >
              <Typography variant="subtitle2" color="text.secondary" textAlign="center" sx={{ mb: 1 }}>
                目前字：第 {charIndex + 1}/{characters.length} 個字
              </Typography>

              {currentChar && (
                <Box sx={{ textAlign: 'center', mb: 2 }}>
                  <Typography
                    sx={{
                      fontSize: '3rem',
                      fontFamily: '"Noto Serif TC", serif',
                      fontWeight: 700,
                      color: 'primary.main',
                      lineHeight: 1.2,
                    }}
                  >
                    {currentChar.char}
                  </Typography>
                </Box>
              )}

              {result !== 'correct' && (
                <TypingInput
                  value={userInput}
                  onChange={setUserInput}
                  onSubmit={handleSubmit}
                  disabled={false}
                  isError={result === 'incorrect'}
                />
              )}

              <Box sx={{ textAlign: 'center' }}>
                {result === null && (
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<CheckIcon />}
                    onClick={handleSubmit}
                    disabled={!userInput.trim()}
                    sx={{ minWidth: 140 }}
                  >
                    確定
                  </Button>
                )}

                {result === 'correct' && (
                  <Typography variant="h6" color="success.main" fontWeight={600}>
                    ✅ 正確！解鎖「{currentChar?.char}」
                  </Typography>
                )}

                {result === 'incorrect' && (
                  <Box>
                    <Typography variant="h6" color="error.main" fontWeight={600} sx={{ mb: 1 }}>
                      ❌ 唔正確。
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      正確拼音：
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: '1.2rem',
                        fontFamily: '"Courier New", monospace',
                        color: 'error.main',
                        fontWeight: 700,
                        mb: 2,
                      }}
                    >
                      {currentChar?.jyutping}
                    </Typography>
                    <Button
                      variant="outlined"
                      color="error"
                      size="large"
                      startIcon={<ReplayIcon />}
                      onClick={retry}
                    >
                      再試一次
                    </Button>
                  </Box>
                )}
              </Box>
            </Paper>
          </Box>
        </Box>
      </Box>
    );
  }

  // === PHASE: COMPLETE (practice finished) ===
  if (phase === 'practice' && isComplete) {
    const total = score.correct + score.incorrect;
    const accuracy = total > 0 ? Math.round((score.correct / total) * 100) : 0;

    return (
      <Slide direction="up" in>
        <Paper
          elevation={2}
          sx={{
            p: { xs: 3, md: 5 },
            textAlign: 'center',
            borderRadius: 3,
            maxWidth: 500,
            mx: 'auto',
          }}
        >
          <Typography variant="h3" sx={{ mb: 2 }}>🎊</Typography>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            練習完成！
          </Typography>

          <Box
            sx={{
              my: 3,
              p: 3,
              borderRadius: 2,
              backgroundColor: 'rgba(106, 27, 154, 0.06)',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-around', mb: 2 }}>
              <Box>
                <Typography variant="h4" color="success.main" fontWeight={700}>
                  {score.correct}
                </Typography>
                <Typography variant="body2" color="text.secondary">正確</Typography>
              </Box>
              <Box>
                <Typography variant="h4" color="error.main" fontWeight={700}>
                  {score.incorrect}
                </Typography>
                <Typography variant="body2" color="text.secondary">錯誤</Typography>
              </Box>
              <Box>
                <Typography variant="h4" color="primary.main" fontWeight={700}>
                  {accuracy}%
                </Typography>
                <Typography variant="body2" color="text.secondary">正確率</Typography>
              </Box>
            </Box>
          </Box>

          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            {accuracy >= 80
              ? '好叻呀！繼續努力！🎉'
              : accuracy >= 50
                ? '唔錯！繼續練習就會越好！💪'
                : '加油！多練習就會進步㗎喇！📚'}
          </Typography>
          <ErrorBankCta wrongCount={score.incorrect} />

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<RestartAltIcon />}
              onClick={resetAll}
            >
              再嚟一次
            </Button>
            <Button
              variant="outlined"
              size="large"
              startIcon={<HomeIcon />}
              onClick={() => navigate('/')}
            >
              返去首頁
            </Button>
          </Box>
        </Paper>
      </Slide>
    );
  }

  return null;
}
