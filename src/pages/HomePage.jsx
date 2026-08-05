import { useNavigate } from 'react-router-dom';
import { Box, Card, CardContent, Typography, Button } from '@mui/material';
import EditNoteIcon from '@mui/icons-material/EditNote';
import QuizIcon from '@mui/icons-material/Quiz';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import CreateIcon from '@mui/icons-material/Create';
import HeadphonesIcon from '@mui/icons-material/Headphones';
import MenuBookIcon from '@mui/icons-material/MenuBook';

const modes = [
  {
    path: '/practice',
    icon: <EditNoteIcon sx={{ fontSize: 64, color: 'primary.main' }} />,
    title: '練習模式',
    subtitle: '跟住打',
    description: '睇住拼音提示，跟住打出來。適合初學者熟悉粵拼輸入。',
    features: ['顯示拼音提示', '正確自動跳下一題', '錯誤可以重試'],
    color: '#B5343A',
  },
  {
    path: '/test',
    icon: <QuizIcon sx={{ fontSize: 64, color: 'secondary.main' }} />,
    title: '測驗模式',
    subtitle: '做 Task',
    description: '冇拼音提示，靠自己記憶打出正確粵拼。挑戰自己！',
    features: ['冇拼音提示', '提交後顯示對錯', '顯示正確答案'],
    color: '#C8922A',
  },
  {
    path: '/classical',
    icon: <AutoStoriesIcon sx={{ fontSize: 64, color: '#2E7D32' }} />,
    title: '古文模式',
    subtitle: '逐字解鎖',
    description: '顯示成篇古文同粵拼，逐個字打啱就會解鎖亮起。由頭打到尾！',
    features: ['顯示全文及拼音', '逐字解鎖機制', '字卡亮起動畫'],
    color: '#2E7D32',
  },
  {
    path: '/custom',
    icon: <CreateIcon sx={{ fontSize: 64, color: '#6A1B9A' }} />,
    title: '自訂模式',
    subtitle: '自己文字',
    description: '貼上你想要練習嘅中文文字，自動轉粵拼，逐字解鎖練習！',
    features: ['貼上文字自動轉粵拼', '支援修改多音字', '逐字解鎖玩法'],
    color: '#6A1B9A',
  },
  {
    path: '/dictation',
    icon: <HeadphonesIcon sx={{ fontSize: 64, color: '#1565C0' }} />,
    title: '聽寫模式',
    subtitle: '聽住打',
    description: '聽住廣東話讀音，打出正確粵拼。冇得睇字，最考耳仔！',
    features: ['廣東話語音朗讀', '支援慢速重播', '答完先揭曉答案'],
    color: '#1565C0',
  },
  {
    path: '/review',
    icon: <MenuBookIcon sx={{ fontSize: 64, color: '#6D4C41' }} />,
    title: '複習模式',
    subtitle: '錯字簿',
    description: '自動收集各模式打錯嘅字，重點複習自己最弱嗰啲字。',
    features: ['自動記錄錯字', '按錯次數排序', '逐字複習解鎖'],
    color: '#6D4C41',
  },
];

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <Box>
      <Typography
        variant="h4"
        sx={{
          textAlign: 'center',
          mb: 1,
          fontFamily: '"Noto Serif TC", serif',
          fontWeight: 700,
        }}
      >
        🀄 粵拼打字練習
      </Typography>
      <Typography
        variant="body1"
        sx={{
          textAlign: 'center',
          mb: 4,
          color: 'text.secondary',
          maxWidth: 500,
          mx: 'auto',
        }}
      >
        透過唐詩學習廣東話拼音，提升粵拼輸入能力。選擇一個模式開始練習啦！
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
          gap: 3,
          maxWidth: 1000,
          mx: 'auto',
        }}
      >
        {modes.map((mode) => (
          <Card
            key={mode.path}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              borderTop: `4px solid ${mode.color}`,
            }}
            onClick={() => navigate(mode.path)}
          >
            <CardContent
              sx={{
                textAlign: 'center',
                py: 4,
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
              }}
            >
              <Box sx={{ mb: 2 }}>{mode.icon}</Box>
              <Typography variant="h5" fontWeight={700} gutterBottom>
                {mode.title}
              </Typography>
              <Typography
                variant="subtitle1"
                color="text.secondary"
                gutterBottom
              >
                {mode.subtitle}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {mode.description}
              </Typography>
              <Box sx={{ mt: 'auto' }}>
                <Box sx={{ textAlign: 'center' }}>
                  {mode.features.map((f) => (
                    <Typography key={f} variant="body2" sx={{ mb: 0.5 }}>
                      ✓ {f}
                    </Typography>
                  ))}
                </Box>
                <Button
                  variant="contained"
                  size="large"
                  sx={{
                    mt: 3,
                    backgroundColor: mode.color,
                    '&:hover': { backgroundColor: mode.color, filter: 'brightness(0.9)' },
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(mode.path);
                  }}
                >
                  開始{mode.title}
                </Button>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
}
