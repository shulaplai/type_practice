import { Box, Typography, Paper } from '@mui/material';

/**
 * Display all characters of a classical text as a grid of character cards.
 * Each card shows the Chinese character + Jyutping below.
 *
 * States:
 * - locked: dimmed, low opacity (not yet reached)
 * - current: golden pulsing border, highlighted background (the one user needs to type)
 * - unlocked: bright green glow (correctly typed)
 *
 * @param {object}   text          - classical text object { title, author, dynasty, characters }
 * @param {number}   currentIndex  - which character user is currently on
 * @param {number}   unlockedUpTo  - all indices <= this are unlocked (-1 = none)
 */
export default function CharacterGrid({ text, currentIndex, unlockedUpTo }) {
  if (!text) return null;

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 1.5, md: 2 },
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: 'background.paper',
      }}
    >
      {/* Title */}
      <Typography
        variant="subtitle1"
        sx={{
          textAlign: 'center',
          mb: 1.5,
          color: 'text.secondary',
          letterSpacing: '0.05em',
        }}
      >
        {text.title} — {text.author}（{text.dynasty}）
      </Typography>

      {/* Character Grid */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: { xs: 0.5, md: 1 },
          justifyContent: 'center',
        }}
      >
        {text.characters.map((ch, idx) => {
          const isUnlocked = idx <= unlockedUpTo;
          const isCurrent = idx === currentIndex;
          const isPunctuation = /[，。？！、；：]/.test(ch.char);

          return (
            <Box
              key={idx}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                width: { xs: 48, md: 56 },
                minHeight: { xs: 64, md: 72 },
                p: 0.5,
                borderRadius: 1.5,
                transition: 'all 0.3s ease',
                backgroundColor: isCurrent
                  ? 'rgba(200, 146, 42, 0.12)'
                  : isUnlocked
                    ? 'rgba(46, 125, 50, 0.06)'
                    : 'rgba(0, 0, 0, 0.04)',
                opacity: isUnlocked ? 1 : isCurrent ? 1 : 0.35,
                boxShadow: isCurrent
                  ? '0 0 0 2px #C8922A, 0 0 12px rgba(200, 146, 42, 0.4)'
                  : isUnlocked
                    ? '0 0 0 1px rgba(46, 125, 50, 0.3)'
                    : 'none',
                animation: isCurrent ? 'pulse 1.5s ease-in-out infinite' : 'none',
                '@keyframes pulse': {
                  '0%, 100%': {
                    boxShadow: '0 0 0 2px #C8922A, 0 0 12px rgba(200, 146, 42, 0.4)',
                  },
                  '50%': {
                    boxShadow: '0 0 0 3px #C8922A, 0 0 20px rgba(200, 146, 42, 0.7)',
                  },
                },
                // Scroll current character into view hint (just a visual indicator)
                transform: isCurrent ? 'scale(1.08)' : 'scale(1)',
              }}
            >
              {/* Chinese character */}
              <Typography
                sx={{
                  fontSize: { xs: '1.2rem', md: '1.4rem' },
                  fontWeight: isPunctuation ? 400 : 600,
                  fontFamily: '"Noto Serif TC", "PMingLiU", serif',
                  lineHeight: 1.3,
                  color: isUnlocked
                    ? 'text.primary'
                    : isCurrent
                      ? 'primary.main'
                      : 'text.disabled',
                }}
              >
                {ch.char}
              </Typography>

              {/* Jyutping below (not shown for punctuation) */}
              {!isPunctuation && (
                <Typography
                  sx={{
                    fontSize: { xs: '0.55rem', md: '0.65rem' },
                    fontFamily: '"Courier New", monospace',
                    color: isUnlocked
                      ? 'success.dark'
                      : isCurrent
                        ? 'secondary.dark'
                        : 'text.disabled',
                    mt: 0.2,
                    letterSpacing: '0.02em',
                    textAlign: 'center',
                    lineHeight: 1.2,
                  }}
                >
                  {ch.jyutping}
                </Typography>
              )}

              {/* Punctuation gets simplified display */}
              {isPunctuation && (
                <Typography
                  sx={{
                    fontSize: '0.55rem',
                    color: 'text.disabled',
                    mt: 0,
                  }}
                >
                  {ch.jyutping}
                </Typography>
              )}
            </Box>
          );
        })}
      </Box>

      {/* Legend */}
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          justifyContent: 'center',
          mt: 2,
          flexWrap: 'wrap',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box
            sx={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: 'rgba(200, 146, 42, 0.5)',
              boxShadow: '0 0 6px rgba(200, 146, 42, 0.5)',
            }}
          />
          <Typography variant="caption" color="text.secondary">
            當前
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box
            sx={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: 'rgba(46, 125, 50, 0.5)',
            }}
          />
          <Typography variant="caption" color="text.secondary">
            已解鎖
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box
            sx={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: 'rgba(0, 0, 0, 0.12)',
            }}
          />
          <Typography variant="caption" color="text.secondary">
            未解鎖
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
}
