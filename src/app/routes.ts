import { createBrowserRouter } from 'react-router';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import QuizPage from './pages/QuizPage';
import ResultPage from './pages/ResultPage';
import CertificatesPage from './pages/CertificatesPage';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageQuizzes from './pages/admin/ManageQuizzes';
import ManageQuestions from './pages/admin/ManageQuestions';
import ViewResults from './pages/admin/ViewResults';
import CertificateManagement from './pages/admin/CertificateManagement';

export const router = createBrowserRouter([
  { path: '/', Component: Landing },
  { path: '/login', Component: Login },
  { path: '/register', Component: Register },
  { path: '/dashboard', Component: Dashboard },
  { path: '/quiz/:quizId', Component: QuizPage },
  { path: '/result/:resultId', Component: ResultPage },
  { path: '/certificates', Component: CertificatesPage },
  // Admin
  { path: '/admin/login', Component: AdminLogin },
  { path: '/admin/dashboard', Component: AdminDashboard },
  { path: '/admin/users', Component: ManageUsers },
  { path: '/admin/quizzes', Component: ManageQuizzes },
  { path: '/admin/questions', Component: ManageQuestions },
  { path: '/admin/results', Component: ViewResults },
  { path: '/admin/certificates', Component: CertificateManagement },
]);
