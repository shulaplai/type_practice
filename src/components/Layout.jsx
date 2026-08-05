import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Box,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import HomeIcon from '@mui/icons-material/Home';
import EditNoteIcon from '@mui/icons-material/EditNote';
import QuizIcon from '@mui/icons-material/Quiz';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import CreateIcon from '@mui/icons-material/Create';
import HeadphonesIcon from '@mui/icons-material/Headphones';
import MenuBookIcon from '@mui/icons-material/MenuBook';

const navItems = [
  { label: '首頁', path: '/', icon: <HomeIcon /> },
  { label: '練習模式', path: '/practice', icon: <EditNoteIcon /> },
  { label: '測驗模式', path: '/test', icon: <QuizIcon /> },
  { label: '古文模式', path: '/classical', icon: <AutoStoriesIcon /> },
  { label: '自訂模式', path: '/custom', icon: <CreateIcon /> },
  { label: '聽寫模式', path: '/dictation', icon: <HeadphonesIcon /> },
  { label: '複習模式', path: '/review', icon: <MenuBookIcon /> },
];

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          background: 'linear-gradient(135deg, #B5343A 0%, #8B1E23 100%)',
          borderBottom: '2px solid #C8922A',
        }}
      >
        <Toolbar>
          {isMobile ? (
            <IconButton
              color="inherit"
              edge="start"
              onClick={() => setDrawerOpen(true)}
              sx={{ mr: 1 }}
            >
              <MenuIcon />
            </IconButton>
          ) : (
            <Typography
              variant="h6"
              sx={{
                fontFamily: '"Noto Serif TC", serif',
                fontWeight: 700,
                letterSpacing: '0.1em',
                mr: 4,
                cursor: 'pointer',
              }}
              onClick={() => navigate('/')}
            >
              🀄 粵拼打字練習
            </Typography>
          )}

          {!isMobile && (
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {navItems.map((item) => (
                <Button
                  key={item.path}
                  color="inherit"
                  startIcon={item.icon}
                  onClick={() => navigate(item.path)}
                  sx={{
                    opacity: isActive(item.path) ? 1 : 0.75,
                    borderBottom: isActive(item.path) ? '2px solid #C8922A' : '2px solid transparent',
                    borderRadius: 0,
                    px: 2,
                    '&:hover': { opacity: 1, backgroundColor: 'rgba(255,255,255,0.1)' },
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </Box>
          )}

          {isMobile && (
            <Typography
              variant="h6"
              sx={{
                fontFamily: '"Noto Serif TC", serif',
                fontWeight: 700,
                flexGrow: 1,
                textAlign: 'center',
              }}
            >
              粵拼打字練習
            </Typography>
          )}
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 240, pt: 2 }}>
          <Typography
            variant="h6"
            sx={{ textAlign: 'center', mb: 2, fontFamily: '"Noto Serif TC", serif' }}
          >
            🀄 粵拼練習
          </Typography>
          <List>
            {navItems.map((item) => (
              <ListItem key={item.path} disablePadding>
                <ListItemButton
                  selected={isActive(item.path)}
                  onClick={() => {
                    navigate(item.path);
                    setDrawerOpen(false);
                  }}
                  sx={{
                    '&.Mui-selected': {
                      backgroundColor: 'rgba(181, 52, 58, 0.12)',
                      borderRight: '3px solid #B5343A',
                    },
                  }}
                >
                  {item.icon}
                  <ListItemText primary={item.label} sx={{ ml: 1 }} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>

      {/* Main Content */}
      <Container maxWidth="md" sx={{ flex: 1, py: { xs: 2, md: 4 } }}>
        <Outlet />
      </Container>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          py: 2,
          textAlign: 'center',
          color: 'text.secondary',
          borderTop: '1px solid',
          borderColor: 'divider',
          fontSize: '0.85rem',
        }}
      >
        粵拼打字練習 — 傳承廣東話，從拼音開始 🀄
      </Box>
    </Box>
  );
}
