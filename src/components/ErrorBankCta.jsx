import { Box, Typography, Button } from '@mui/material';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import { useNavigate } from 'react-router-dom';

/**
 * Shown on completion screens: tells the user their mistakes were recorded
 * into the error bank and links to the review page.
 *
 * @param {number} wrongCount - how many wrong answers this session
 */
export default function ErrorBankCta({ wrongCount }) {
  const navigate = useNavigate();

  return (
    <Box sx={{ mt: 1, mb: 3 }}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        {wrongCount > 0
          ? `今次打錯咗 ${wrongCount} 次，錯字已經自動記入錯字簿。`
          : '今次冇打錯，好叻呀！'}
      </Typography>
      <Button
        variant="outlined"
        size="medium"
        startIcon={<MenuBookIcon />}
        onClick={() => navigate('/review')}
      >
        去錯字簿複習
      </Button>
    </Box>
  );
}
