import { useEffect, useState } from 'react';
import {
  Box, Typography, Button, Paper, Slide, Grid,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import CheckIcon from '@mui/icons-material/Check';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import HomeIcon from '@mui/icons-material/Home';
import ReplayIcon from '@mui/icons-material/Replay';
import { useNavigate } from 'react-router-dom';
import useReviewMode from '../hooks/useReviewMode.js';
import { clearAll } from '../utils/errorBank.js';
import { normalizeJyutping } from '../utils/jyutping.js';
import CharacterGrid from '../components/CharacterGrid.jsx';
import TypingInput from '../components/TypingInput.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import JyutpingText from '../components/JyutpingText.jsx';
import ErrorBankCta from '../components/ErrorBankCta.jsx';

export default function ReviewPage() {
  const navigate = useNavigate();
  const {
    phase,
    bank,
    queue,
    currentChar,
    index,
    unlockedUpTo,
    userInput,
    setUserInput,
    result,
    score,
    progress,
    isComplete,
    refreshBank,
    startReview,
    submitAnswer,
    nextChar,
    retry,
    exitReview,
  } = useReviewMode();

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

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

  const handleClearAll = () => {
    clearAll();
    setConfirmClearOpen(false);
    refreshBank();
  };

  // --- Review session complete ---
  if (phase === 'session' && isComplete) {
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
          <Typography variant="h3" sx={{ mb: 2 }}>🎯</Typography>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            複習完成！
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
            你已經複習晒全部 {progress.total} 個錯字。
          </Typography>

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
              onClick={startReview}
            >
              再嚟一次
            </Button>
            <Button
              variant="outlined"
              size="large"
              startIcon={<PlayArrowIcon />}
              onClick={exitReview}
            >
              返去錯字簿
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

  // --- Bank overview ---
  if (phase === 'ready') {
    // Empty bank → friendly empty state
    if (bank.length === 0) {
      return (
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
          <Typography variant="h3" sx={{ mb: 2 }}>📭</Typography>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            錯字簿仲係空㗎
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            暫時未有任何打錯嘅字。喺練習／測驗／古文／自訂模式打錯字，就會自動記錄低，集中複習！
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button variant="contained" onClick={() => navigate('/practice')}>去練習</Button>
            <Button variant="outlined" onClick={() => navigate('/test')}>去測驗</Button>
            <Button variant="outlined" onClick={() => navigate('/classical')}>去古文</Button>
            <Button variant="outlined" onClick={() => navigate('/custom')}>去自訂</Button>
          </Box>
        </Paper>
      );
    }

    const gridText = {
      title: '錯字簿',
      author: '',
      dynasty: '',
      characters: bank.map(({ char, jyutping }) => ({ char, jyutping })),
    };
    const counts = Object.fromEntries(bank.map((e) => [e.char, e.count]));

    return (
      <Box>
        <Paper
          elevation={0}
          sx={{
            p: 3,
            mb: 3,
            textAlign: 'center',
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            backgroundColor: 'background.paper',
          }}
        >
          <Typography variant="h5" fontWeight={700} gutterBottom>
            📖 錯字簿
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            所有模式打錯嘅字都會自動記低喺度，按錯次數排序。共 {bank.length} 個錯字。
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<PlayArrowIcon />}
              onClick={startReview}
            >
              開始複習
            </Button>
            <Button
              variant="outlined"
              color="error"
              size="large"
              startIcon={<DeleteSweepIcon />}
              onClick={() => setConfirmClearOpen(true)}
            >
              清除全部
            </Button>
          </Box>
        </Paper>

        <CharacterGrid
          text={gridText}
          currentIndex={-1}
          unlockedUpTo={gridText.characters.length - 1}
          counts={counts}
        />

        <Dialog open={confirmClearOpen} onClose={() => setConfirmClearOpen(false)}>
          <DialogTitle>清除全部錯字？</DialogTitle>
          <DialogContent>呢個動作會清空成個錯字簿，冇得復原。</DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmClearOpen(false)}>取消</Button>
            <Button color="error" onClick={handleClearAll}>清除</Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  }

  // --- Review session ---
  const gridText = {
    title: '錯字複習',
    author: '',
    dynasty: '',
    characters: queue.map(({ char, jyutping }) => ({ char, jyutping })),
  };

  return (
    <Box>
      <ProgressBar
        progress={{
          line: progress.current,
          total: progress.total,
          poemIndex: 0,
          totalPoems: 1,
          currentLineInPoem: progress.currentCharInText,
          currentPoemLines: progress.currentTextChars,
        }}
        unit="個字"
        sectionLabel="本輪"
      />

      <Grid container spacing={2}>
        {/* Left / Top: Character Grid */}
        <Grid item xs={12} md={8}>
          <CharacterGrid
            text={gridText}
            currentIndex={index}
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
            <Typography
              variant="subtitle2"
              color="text.secondary"
              sx={{ mb: 1, textAlign: 'center' }}
            >
              目前字：第 {progress.current}/{progress.total} 個錯字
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

                {currentChar.count > 1 && (
                  <Typography variant="caption" color="error.main">
                    呢個字你打錯過 {currentChar.count} 次
                  </Typography>
                )}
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
                  ✅ 正確！記得喇「{currentChar?.char}」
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
                    ❌ 又打錯。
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
