import { Box, Typography, LinearProgress } from '@mui/material';

/**
 * Show current progress through the poem queue.
 *
 * @param {object} progress - { line, total, poemIndex, totalPoems, currentLineInPoem, currentPoemLines }
 */
export default function ProgressBar({ progress }) {
  const percent = Math.round((progress.line / progress.total) * 100);

  return (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
        <Typography variant="body2" color="text.secondary">
          第 {progress.line}/{progress.total} 句
        </Typography>
        <Typography variant="body2" color="text.secondary">
          詩詞 {progress.poemIndex + 1}/{progress.totalPoems} · 第 {progress.currentLineInPoem}/{progress.currentPoemLines} 句
        </Typography>
        <Typography variant="body2" color="primary" fontWeight={600}>
          {percent}%
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={percent}
        sx={{
          height: 8,
          borderRadius: 4,
          backgroundColor: 'rgba(200, 146, 42, 0.12)',
          '& .MuiLinearProgress-bar': {
            borderRadius: 4,
            background: 'linear-gradient(90deg, #C8922A, #B5343A)',
          },
        }}
      />
    </Box>
  );
}
