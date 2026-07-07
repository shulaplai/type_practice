import { TextField } from '@mui/material';

/**
 * Controlled Jyutping input with Enter-to-submit.
 *
 * @param {string}   value      - current input value
 * @param {function} onChange   - setter
 * @param {function} onSubmit   - called on Enter key
 * @param {boolean}  disabled   - disable input
 * @param {boolean}  isError    - show red border (for wrong answer shake)
 */
export default function TypingInput({ value, onChange, onSubmit, disabled, isError }) {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !disabled && value.trim()) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <TextField
      fullWidth
      autoFocus
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKeyDown}
      disabled={disabled}
      error={isError}
      placeholder="喺呢度輸入粵拼..."
      variant="outlined"
      inputProps={{
        lang: 'en',
        autoCapitalize: 'off',
        autoCorrect: 'off',
        spellCheck: 'false',
        style: {
          fontSize: '1.4rem',
          fontFamily: '"Courier New", "SF Mono", monospace',
          letterSpacing: '0.08em',
          padding: '14px 16px',
        },
      }}
      sx={{
        mb: 2,
        '& .MuiOutlinedInput-root': {
          borderRadius: 2,
          backgroundColor: disabled ? 'action.disabledBackground' : 'background.paper',
        },
      }}
    />
  );
}
