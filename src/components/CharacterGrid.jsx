import { useState } from 'react';
import {
  Box, Typography, Paper, Dialog, DialogTitle, DialogContent,
  DialogActions, Button, TextField, IconButton, Tooltip,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import JyutpingText from './JyutpingText.jsx';

/**
 * Check if a character is punctuation (same helper as useClassicalMode).
 */
function isPunctuation(ch) {
  if (!ch) return false;
  return /^[，。？！、；：「」『』""''.,!?;:\s]$/.test(ch);
}

/**
 * Display characters of a text as a grid of character cards.
 *
 * @param {object}   text          - { title, author, dynasty, characters: [{ char, jyutping }] }
 * @param {number}   currentIndex  - which character user is currently on
 * @param {number}   unlockedUpTo  - all indices <= this are unlocked (-1 = none)
 * @param {boolean}  [editable]    - if true, cards show edit button for Jyutping correction
 * @param {function} [onEdit]      - (index, newJyutping) => void — called when user saves edit
 * @param {object}   [counts]      - { char: number } — optional per-char badge count (e.g. error bank)
 */
export default function CharacterGrid({ text, currentIndex, unlockedUpTo, editable, onEdit, counts }) {
  const [editingIndex, setEditingIndex] = useState(null);
  const [editValue, setEditValue] = useState('');

  if (!text) return null;

  const handleOpenEdit = (idx, currentJyutping) => {
    setEditingIndex(idx);
    setEditValue(currentJyutping || '');
  };

  const handleSaveEdit = () => {
    if (onEdit && editingIndex !== null) {
      onEdit(editingIndex, editValue.trim());
    }
    setEditingIndex(null);
    setEditValue('');
  };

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
        {text.title
          ? `${text.title}${text.author ? ` — ${text.author}（${text.dynasty}）` : ''}`
          : '自訂文字'}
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
          const isPunct = isPunctuation(ch.char);
          // Punctuation is always "unlocked" — never requires typing
          const isUnlocked = isPunct || idx <= unlockedUpTo;
          const isCurrent = idx === currentIndex;
          const needsJyutping = !isPunct && !ch.jyutping;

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
                position: 'relative',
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
                transform: isCurrent ? 'scale(1.08)' : 'scale(1)',
              }}
            >
              {/* Edit button (only in editable mode, only for non-punctuation) */}
              {editable && !isPunct && (
                <Tooltip title="修改粵拼">
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenEdit(idx, ch.jyutping);
                    }}
                    sx={{
                      position: 'absolute',
                      top: -4,
                      right: -4,
                      p: 0.2,
                      backgroundColor: 'background.paper',
                      boxShadow: 1,
                      '&:hover': { backgroundColor: 'action.hover' },
                    }}
                  >
                    <EditIcon sx={{ fontSize: 14 }} />
                  </IconButton>
                </Tooltip>
              )}

              {/* Count badge (optional, e.g. error-bank overview) */}
              {counts && counts[ch.char] != null && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: -4,
                    left: -4,
                    minWidth: 18,
                    height: 18,
                    px: 0.4,
                    borderRadius: 9,
                    backgroundColor: '#B5343A',
                    color: '#fff',
                    fontSize: '0.6rem',
                    fontWeight: 700,
                    lineHeight: '18px',
                    textAlign: 'center',
                    boxShadow: 1,
                  }}
                >
                  {counts[ch.char]}
                </Box>
              )}

              {/* Chinese character */}
              <Typography
                sx={{
                  fontSize: { xs: '1.2rem', md: '1.4rem' },
                  fontWeight: isPunct ? 400 : 600,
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
              {!isPunct && (
                <Typography
                  sx={{
                    fontSize: { xs: '0.55rem', md: '0.65rem' },
                    fontFamily: '"Courier New", monospace',
                    color: needsJyutping
                      ? 'error.main'
                      : isUnlocked
                        ? 'success.dark'
                        : isCurrent
                          ? 'secondary.dark'
                          : 'text.disabled',
                    mt: 0.2,
                    letterSpacing: '0.02em',
                    textAlign: 'center',
                    lineHeight: 1.2,
                    fontWeight: needsJyutping ? 700 : 400,
                  }}
                >
                  <JyutpingText jyutping={ch.jyutping} />
                </Typography>
              )}

              {/* Punctuation gets simplified display */}
              {isPunct && (
                <Typography
                  sx={{
                    fontSize: '0.55rem',
                    color: 'text.disabled',
                    mt: 0,
                  }}
                >
                  —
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
          <Typography variant="caption" color="text.secondary">當前</Typography>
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
          <Typography variant="caption" color="text.secondary">已解鎖</Typography>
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
          <Typography variant="caption" color="text.secondary">未解鎖</Typography>
        </Box>
      </Box>

      {/* Edit Jyutping Dialog */}
      <Dialog open={editingIndex !== null} onClose={() => setEditingIndex(null)} maxWidth="xs" fullWidth>
        <DialogTitle>修改粵拼</DialogTitle>
        <DialogContent>
          <Typography variant="h4" sx={{ textAlign: 'center', mb: 2, fontFamily: '"Noto Serif TC", serif' }}>
            {editingIndex !== null ? text.characters[editingIndex]?.char : ''}
          </Typography>
          <TextField
            autoFocus
            fullWidth
            label="粵拼"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSaveEdit();
            }}
            inputProps={{
              style: { fontFamily: '"Courier New", monospace', fontSize: '1.2rem' },
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditingIndex(null)}>取消</Button>
          <Button onClick={handleSaveEdit} variant="contained" disabled={!editValue.trim()}>
            儲存
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
