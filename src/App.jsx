import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import theme from './theme.js';
import Layout from './components/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import PracticePage from './pages/PracticePage.jsx';
import TestPage from './pages/TestPage.jsx';
import ClassicalPage from './pages/ClassicalPage.jsx';
import CustomPage from './pages/CustomPage.jsx';
import DictationPage from './pages/DictationPage.jsx';
import ReviewPage from './pages/ReviewPage.jsx';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/test" element={<TestPage />} />
            <Route path="/classical" element={<ClassicalPage />} />
            <Route path="/custom" element={<CustomPage />} />
            <Route path="/dictation" element={<DictationPage />} />
            <Route path="/review" element={<ReviewPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
