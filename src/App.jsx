import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import AppLayout from './components/AppLayout';
import LoginPage from './pages/LoginPage';
import ProfileListPage from './pages/ProfileListPage';
import ProfileEditorPage from './pages/ProfileEditorPage';
import InterviewWorkspacePage from './pages/InterviewWorkspacePage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/profiles" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/profiles" element={<ProfileListPage />} />
            <Route path="/profiles/edit" element={<ProfileEditorPage />} />
            <Route path="/workspace" element={<InterviewWorkspacePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}
