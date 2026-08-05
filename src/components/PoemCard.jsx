import { Box, Typography, Paper, Grow } from '@mui/material';
import JyutpingText from './JyutpingText.jsx';

/**
 * Display a poem line with optional Jyutping hint.
 *
 * @param {object}  poem       - { title, author, dynasty }
 * @param {object}  line       - { chinese, jyutping }
 * @param {boolean} showHint   - whether to show the Jyutping hint
 * @param {number}  lineKey    - key to trigger Grow animation on line change
 */
export default function PoemCard({ poem, line, showHint, lineKey }) {
  if (!poem || !line) return null;

  return (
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
      {/* Poem Title & Author */}
      <Typography
        variant="subtitle1"
        sx={{
          color: 'text.secondary',
          mb: 1,
          letterSpacing: '0.05em',
        }}
      >
        {poem.title} — {poem.author}（{poem.dynasty}）
      </Typography>

      {/* Chinese Characters */}
      <Grow in key={lineKey + 'chinese'} timeout={400}>
        <Typography
          variant="h3"
          sx={{
            mb: 2,
            lineHeight: 1.6,
            wordBreak: 'keep-all',
            color: 'text.primary',
          }}
        >
          {line.chinese.split('').join('  ')}
        </Typography>
      </Grow>

      {/* Jyutping Hint (only in Practice Mode) */}
      {showHint && (
        <Grow in key={lineKey + 'hint'} timeout={500}>
          <Box
            sx={{
              mt: 2,
              py: 1.5,
              px: 3,
              borderRadius: 2,
              backgroundColor: 'rgba(200, 146, 42, 0.08)',
              border: '1px dashed #C8922A',
              display: 'inline-block',
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontFamily: '"Courier New", "SF Mono", monospace',
                color: '#9A6F1C',
                letterSpacing: '0.1em',
              }}
            >
              💡 <JyutpingText jyutping={line.jyutping} />
            </Typography>
          </Box>
        </Grow>
      )}
    </Paper>
  );
}
