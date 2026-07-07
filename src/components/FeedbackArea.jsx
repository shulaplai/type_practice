import { Box, Typography, Button, Alert, Grow } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

/**
 * Show result feedback after user submits an answer in Test Mode.
 *
 * @param {string|null} result          - 'correct' | 'incorrect' | null
 * @param {string}      correctAnswer   - the correct Jyutping string
 * @param {function}    onNext          - called when user clicks "下一題"
 */
export default function FeedbackArea({ result, correctAnswer, onNext }) {
  if (!result) return null;

  return (
    <Grow in timeout={400}>
      <Box sx={{ mt: 2, textAlign: 'center' }}>
        {result === 'correct' ? (
          <Alert
            severity="success"
            variant="filled"
            sx={{
              mb: 2,
              fontSize: '1.2rem',
              fontWeight: 600,
              borderRadius: 2,
              '& .MuiAlert-icon': { fontSize: '1.5rem' },
            }}
          >
            🎉 正確！
          </Alert>
        ) : (
          <Alert
            severity="error"
            variant="filled"
            sx={{
              mb: 2,
              borderRadius: 2,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              ❌ 唔正確。
            </Typography>
            <Typography sx={{ mt: 0.5, fontSize: '0.95rem' }}>
              正確拼音：
            </Typography>
            <Typography
              sx={{
                mt: 0.5,
                fontSize: '1.3rem',
                fontFamily: '"Courier New", "SF Mono", monospace',
                letterSpacing: '0.08em',
                fontWeight: 700,
              }}
            >
              {correctAnswer}
            </Typography>
          </Alert>
        )}

        <Button
          variant="contained"
          color={result === 'correct' ? 'success' : 'error'}
          endIcon={<NavigateNextIcon />}
          onClick={onNext}
          size="large"
          autoFocus
          sx={{ mt: 1 }}
        >
          下一題
        </Button>
      </Box>
    </Grow>
  );
}
