import { Box } from '@mui/material';

// One colour per Cantonese tone (1-6). Colour-coding the tone digit makes it
// easy to build a "tone → colour" intuition at a glance.
const TONE_COLORS = {
  1: '#C62828', // red
  2: '#E65100', // deep orange
  3: '#2E7D32', // green
  4: '#1565C0', // blue
  5: '#6A1B9A', // purple
  6: '#00838F', // teal
};

/**
 * Render a Jyutping string with each syllable's tone digit colour-coded.
 * Renders inline <span>s so it inherits the parent's font styling
 * (monospace, size, letter-spacing).
 *
 * @param {string} jyutping - e.g. "cong4 cin4 ming4 jyut6 gwong1"
 */
export default function JyutpingText({ jyutping }) {
  if (!jyutping) {
    return <Box component="span">?</Box>;
  }

  const syllables = String(jyutping).trim().split(/\s+/).filter(Boolean);

  return (
    <Box component="span">
      {syllables.map((syl, i) => {
        const m = syl.match(/^(.+?)([1-6])$/);
        return (
          <Box component="span" key={i} sx={{ whiteSpace: 'nowrap' }}>
            {m ? (
              <>
                {m[1]}
                <Box
                  component="span"
                  sx={{ color: TONE_COLORS[m[2]], fontWeight: 700 }}
                >
                  {m[2]}
                </Box>
              </>
            ) : (
              syl
            )}
            {i < syllables.length - 1 ? ' ' : ''}
          </Box>
        );
      })}
    </Box>
  );
}
