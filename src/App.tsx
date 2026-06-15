import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { useAuthStore } from './stores/authStore';
import MainLayout from './components/layout/MainLayout';
import Login from './pages/auth/Login';
import Dashboard from './pages/dashboard/Dashboard';
import VacationList from './pages/vacaciones/List';
import VacationDetail from './pages/vacaciones/Detail';
import MoneyAdvanceList from './pages/adelantos/List';
import MoneyAdvanceDetail from './pages/adelantos/Detail';
import UsersList from './pages/usuarios/List';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#fff',
            color: '#374151',
            border: '1px solid #e5e7eb',
          },
        }}
      />
      <Routes>
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Dashboard />} />
          <Route path="/vacaciones" element={<VacationList />} />
          <Route path="/vacaciones/:id" element={<VacationDetail />} />
          <Route path="/adelantos" element={<MoneyAdvanceList />} />
          <Route path="/adelantos/:id" element={<MoneyAdvanceDetail />} />
          <Route path="/usuarios" element={<UsersList />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}