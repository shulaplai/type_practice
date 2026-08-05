import { useEffect } from 'react';
import { Box, Typography, Button, Paper, Slide, Grid } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import HomeIcon from '@mui/icons-material/Home';
import ReplayIcon from '@mui/icons-material/Replay';
import { useNavigate } from 'react-router-dom';
import useClassicalMode from '../hooks/useClassicalMode.js';
import { normalizeJyutping } from '../utils/jyutping.js';
import CharacterGrid from '../components/CharacterGrid.jsx';
import TypingInput from '../components/TypingInput.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import JyutpingText from '../components/JyutpingText.jsx';
import ErrorBankCta from '../components/ErrorBankCta.jsx';

export default function ClassicalPage() {
  const navigate = useNavigate();
  const {
    currentText,
    currentChar,
    charIndex,
    unlockedUpTo,
    userInput,
    setUserInput,
    result,
    submitAnswer,
    nextChar,
    retry,
    progress,
    isTextComplete,
    isAllComplete,
    score,
    resetQueue,
  } = useClassicalMode();

  // Auto-advance after correct answer
  useEffect(() => {
    if (result === 'correct') {
      const timer = setTimeout(() => {
        nextChar();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [result, nextChar]);

  // Auto-detect: submit instantly when input matches the correct Jyutping
  useEffect(() => {
    if (result === null && currentChar && userInput.trim()) {
      const normalizedInput = normalizeJyutping(userInput);
      const normalizedAnswer = normalizeJyutping(currentChar.jyutping);
      if (normalizedInput === normalizedAnswer) {
        submitAnswer();
      }
    }
  }, [userInput, currentChar, result, submitAnswer]);

  const handleSubmit = () => {
    if (userInput.trim() && result === null) {
      submitAnswer();
    }
  };

  // --- All texts complete ---
  if (isAllComplete) {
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
          <Typography variant="h3" sx={{ mb: 2 }}>🏆</Typography>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            全部完成！
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
            你已經解鎖晒全部 {progress.totalTexts} 篇古文嘅每一個字！
          </Typography>

          {/* Score */}
          <Box
            sx={{
              my: 3,
              p: 3,
              borderRadius: 2,
              backgroundColor: 'rgba(46, 125, 50, 0.06)',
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
          <ErrorBankCta wrongCount={score.incorrect} />

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<RestartAltIcon />}
              onClick={resetQueue}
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

  return (
    <Box>
      {/* Progress */}
      <ProgressBar
        progress={{
          line: progress.current,
          total: progress.total,
          poemIndex: progress.textIndex,
          totalPoems: progress.totalTexts,
          currentLineInPoem: progress.currentCharInText,
          currentPoemLines: progress.currentTextChars,
        }}
        unit="個字"
        sectionLabel="古文"
      />

      <Grid container spacing={2}>
        {/* Left / Top: Character Grid */}
        <Grid item xs={12} md={8}>
          <CharacterGrid
            text={currentText}
            currentIndex={charIndex}
            unlockedUpTo={unlockedUpTo}
          />
        </Grid>

        {/* Right / Bottom: Input Area */}
        <Grid item xs={12} md={4}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, md: 3 },
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              backgroundColor: 'background.paper',
              position: { md: 'sticky' },
              top: { md: 88 },
            }}
          >
            {/* Current character hint */}
            <Typography
              variant="subtitle2"
              color="text.secondary"
              sx={{ mb: 1, textAlign: 'center' }}
            >
              目前字：第 {progress.currentCharInText}/{progress.currentTextChars} 個字
            </Typography>

            {/* Current target character (large) */}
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

                {/* Jyutping hint */}
                <Box
                  sx={{
                    mt: 1,
                    py: 1,
                    px: 2,
                    borderRadius: 2,
                    backgroundColor: 'rgba(200, 146, 42, 0.08)',
                    border: '1px dashed #C8922A',
                    display: 'inline-block',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '1.1rem',
                      fontFamily: '"Courier New", "SF Mono", monospace',
                      color: '#9A6F1C',
                      letterSpacing: '0.08em',
                      fontWeight: 600,
                    }}
                  >
                    💡 <JyutpingText jyutping={currentChar.jyutping} />
                  </Typography>
                </Box>
              </Box>
            )}

            {/* Input */}
            {result !== 'correct' && (
              <TypingInput
                value={userInput}
                onChange={setUserInput}
                onSubmit={handleSubmit}
                disabled={false}
                isError={result === 'incorrect'}
              />
            )}

            {/* Buttons / Feedback */}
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
                <Typography
                  variant="h6"
                  color="success.main"
                  fontWeight={600}
                >
                  ✅ 正確！解鎖「{currentChar?.char}」
                </Typography>
              )}

              {result === 'incorrect' && (
                <Box>
                  <Typography
                    variant="h6"
                    color="error.main"
                    fontWeight={600}
                    sx={{ mb: 1 }}
                  >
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
                    <JyutpingText jyutping={currentChar?.jyutping} />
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
        </Grid>
      </Grid>
    </Box>
  );
}
