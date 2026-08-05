import { useEffect, useRef, useState } from 'react';
import {
  Box, Typography, Button, Paper, Slide, Alert,
  ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import HeadphonesIcon from '@mui/icons-material/Headphones';
import CheckIcon from '@mui/icons-material/Check';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import HomeIcon from '@mui/icons-material/Home';
import ReplayIcon from '@mui/icons-material/Replay';
import { useNavigate } from 'react-router-dom';
import usePoemQueue from '../hooks/usePoemQueue.js';
import useCantoneseSpeech from '../hooks/useCantoneseSpeech.js';
import { normalizeJyutping } from '../utils/jyutping.js';
import PoemCard from '../components/PoemCard.jsx';
import TypingInput from '../components/TypingInput.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import ErrorBankCta from '../components/ErrorBankCta.jsx';

export default function DictationPage() {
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

  const { speak, stop, isSpeaking, supported, ready } = useCantoneseSpeech();
  const [rate, setRate] = useState(0.9); // 0.7 慢速 / 0.9 正常
  const [hasInteracted, setHasInteracted] = useState(false);
  const lastAutoSpoken = useRef(null);

  const lineKey = `${progress.poemIndex}-${lineIndex}`;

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

  // Auto-play each new line — but only after the first user click (autoplay
  // policy), and only once the voice list is loaded. Silence once answered.
  useEffect(() => {
    if (!supported || !ready) return;
    if (result !== null) {
      stop();
      return;
    }
    if (!hasInteracted || !currentLine) return;
    if (lastAutoSpoken.current === lineKey) return;
    lastAutoSpoken.current = lineKey;
    speak(currentLine.chinese, { rate });
  }, [supported, ready, hasInteracted, currentLine, lineKey, result, rate, speak, stop]);

  const handlePlay = () => {
    if (!currentLine) return;
    setHasInteracted(true); // record gesture so future lines auto-play
    // Mark this line as spoken so the auto-play effect (which re-runs when
    // hasInteracted flips) doesn't speak it a second time.
    lastAutoSpoken.current = lineKey;
    speak(currentLine.chinese, { rate });
  };

  const handleRetry = () => {
    retry();
    lastAutoSpoken.current = lineKey;
    speak(currentLine.chinese, { rate }); // re-hear the line before retyping
  };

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
          <Typography variant="h3" sx={{ mb: 2 }}>🎧</Typography>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            聽寫完成！
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
            你已經聽住完成咗全部 {progress.total} 句詩詞。
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            耳仔同手都鍛煉到，好叻呀！👂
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

      {/* TTS controls */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          mb: 3,
          flexWrap: 'wrap',
        }}
      >
        <Button
          variant="contained"
          size="large"
          startIcon={<HeadphonesIcon />}
          onClick={handlePlay}
          disabled={!supported || result === 'correct'}
        >
          播放
        </Button>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={rate}
          onChange={(_, r) => r && setRate(r)}
          disabled={!supported}
        >
          <ToggleButton value={0.7}>慢速</ToggleButton>
          <ToggleButton value={0.9}>正常</ToggleButton>
        </ToggleButtonGroup>
        {isSpeaking && (
          <Typography variant="caption" color="text.secondary">
            播放中...
          </Typography>
        )}
      </Box>

      {!supported && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          此瀏覽器唔支援語音合成，已改為顯示文字同拼音提示。
        </Alert>
      )}

      {/* Hidden until answered (or degraded when unsupported) */}
      {result === null && supported ? (
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 4 },
            mb: 3,
            textAlign: 'center',
            backgroundColor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 3,
          }}
        >
          <Typography variant="h3" sx={{ mb: 1 }}>🔇</Typography>
          <Typography variant="h5" fontWeight={700} sx={{ mb: 1 }}>
            聽住讀，打出粵拼
          </Typography>
          <Typography variant="body2" color="text.secondary">
            文字已經隱藏，撳「播放」聽下詩句，再打出正確嘅粵拼！
          </Typography>
        </Paper>
      ) : (
        <PoemCard
          poem={currentPoem}
          line={currentLine}
          showHint={true}
          lineKey={lineKey}
        />
      )}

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
          <Typography variant="h6" color="success.main" fontWeight={600}>
            ✅ 正確！跳去下一題...
          </Typography>
        )}

        {result === 'incorrect' && (
          <Button
            variant="outlined"
            color="error"
            size="large"
            startIcon={<ReplayIcon />}
            onClick={handleRetry}
            sx={{ minWidth: 140 }}
          >
            再聽一次再試
          </Button>
        )}
      </Box>
    </Box>
  );
}
