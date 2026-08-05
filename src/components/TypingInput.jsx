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
      placeholder="輸入粵拼（例：jyut6 ping3）"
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
      helperText="用空格或分號分開音節，聲調用數字 1-6"
      FormHelperTextProps={{
        sx: { fontSize: '0.8rem', color: 'text.secondary', mt: 0.5 },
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
