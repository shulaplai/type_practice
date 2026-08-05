import { useEffect } from 'react';
import { Box, Typography, Button, Paper, Slide } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import HomeIcon from '@mui/icons-material/Home';
import ReplayIcon from '@mui/icons-material/Replay';
import { useNavigate } from 'react-router-dom';
import usePoemQueue from '../hooks/usePoemQueue.js';
import { normalizeJyutping } from '../utils/jyutping.js';
import PoemCard from '../components/PoemCard.jsx';
import TypingInput from '../components/TypingInput.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import ErrorBankCta from '../components/ErrorBankCta.jsx';

export default function PracticePage() {
  const navigate = useNavigate();
  const {
    currentPoem,
    currentLine,
    lineIndex,
    userInput,
    setUserInput,
    result,
    submitAnswer,
    nextLine,
    retry,
    progress,
    isQueueFinished,
    score,
    resetQueue,
  } = usePoemQueue();

  // Auto-advance on correct answer after a brief delay
  useEffect(() => {
    if (result === 'correct') {
      const timer = setTimeout(() => {
        nextLine();
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [result, nextLine]);

  // Auto-detect: submit instantly when input matches the correct Jyutping
  useEffect(() => {
    if (result === null && currentLine && userInput.trim()) {
      const normalizedInput = normalizeJyutping(userInput);
      const normalizedAnswer = normalizeJyutping(currentLine.jyutping);
      if (normalizedInput === normalizedAnswer) {
        submitAnswer();
      }
    }
  }, [userInput, currentLine, result, submitAnswer]);

  const handleSubmit = () => {
    if (userInput.trim() && result === null) {
      submitAnswer();
    }
  };

  // --- Session Complete ---
  if (isQueueFinished) {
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
          <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
            你已經完成咗全部 {progress.total} 句詩詞嘅練習。
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            涵蓋咗 {progress.totalPoems} 首唐詩，好叻呀！💪
          </Typography>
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
      <ProgressBar progress={progress} />

      <PoemCard
        poem={currentPoem}
        line={currentLine}
        showHint={true}
        lineKey={`${progress.poemIndex}-${lineIndex}`}
      />

      <Box sx={{ maxWidth: 600, mx: 'auto', textAlign: 'center' }}>
        <TypingInput
          value={userInput}
          onChange={setUserInput}
          onSubmit={handleSubmit}
          disabled={result === 'correct'}
          isError={result === 'incorrect'}
        />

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
            ✅ 正確！跳去下一題...
          </Typography>
        )}

        {result === 'incorrect' && (
          <Button
            variant="outlined"
            color="error"
            size="large"
            startIcon={<ReplayIcon />}
            onClick={retry}
            sx={{ minWidth: 140 }}
          >
            再試一次
          </Button>
        )}
      </Box>
    </Box>
  );
}
