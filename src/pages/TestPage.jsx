import { useEffect } from 'react';
import { Box, Typography, Button, Paper, Slide } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import HomeIcon from '@mui/icons-material/Home';
import { useNavigate } from 'react-router-dom';
import usePoemQueue from '../hooks/usePoemQueue.js';
import { normalizeJyutping } from '../utils/jyutping.js';
import PoemCard from '../components/PoemCard.jsx';
import TypingInput from '../components/TypingInput.jsx';
import FeedbackArea from '../components/FeedbackArea.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import ErrorBankCta from '../components/ErrorBankCta.jsx';

export default function TestPage() {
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
    progress,
    isQueueFinished,
    score,
    resetQueue,
  } = usePoemQueue();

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

  const handleNext = () => {
    nextLine();
  };

  // --- Session Complete ---
  if (isQueueFinished) {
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
          <Typography variant="h3" sx={{ mb: 2 }}>📊</Typography>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            測驗結果
          </Typography>

          {/* Score Summary */}
          <Box
            sx={{
              my: 3,
              p: 3,
              borderRadius: 2,
              backgroundColor: 'rgba(200, 146, 42, 0.08)',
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
              ? '好叻呀！你對粵拼已經好熟練喇！🎉'
              : accuracy >= 50
                ? '唔錯！繼續練習，你會越來越好㗎！💪'
                : '加油！多啲練習就會進步㗎喇！📚'}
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
        showHint={false}
        lineKey={`${progress.poemIndex}-${lineIndex}`}
      />

      <Box sx={{ maxWidth: 600, mx: 'auto', textAlign: 'center' }}>
        {result === null && (
          <>
            <TypingInput
              value={userInput}
              onChange={setUserInput}
              onSubmit={handleSubmit}
              disabled={false}
              isError={false}
            />

            <Button
              variant="contained"
              size="large"
              startIcon={<CheckIcon />}
              onClick={handleSubmit}
              disabled={!userInput.trim()}
              sx={{ minWidth: 140 }}
            >
              確認
            </Button>
          </>
        )}

        <FeedbackArea
          result={result}
          correctAnswer={currentLine?.jyutping || ''}
          onNext={handleNext}
        />
      </Box>
    </Box>
  );
}
