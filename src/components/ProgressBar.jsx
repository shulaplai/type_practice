import { Box, Typography, LinearProgress } from '@mui/material';

/**
 * Show current progress through a session.
 *
 * @param {object} progress     - { line, total, poemIndex, totalPoems, currentLineInPoem, currentPoemLines }
 * @param {string} [unit]       - '句' for poem lines, '個字' for character modes
 * @param {string} [sectionLabel] - '詩詞' for poems, '古文'/'自訂'/'本輪' for char modes
 */
export default function ProgressBar({ progress, unit = '句', sectionLabel = '詩詞' }) {
  const percent = Math.round((progress.line / progress.total) * 100);

  return (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
        <Typography variant="body2" color="text.secondary">
          第 {progress.line}/{progress.total} {unit}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {sectionLabel} {progress.poemIndex + 1}/{progress.totalPoems} · 第 {progress.currentLineInPoem}/{progress.currentPoemLines} {unit}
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
