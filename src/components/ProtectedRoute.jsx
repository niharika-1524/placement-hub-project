import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { DataProvider } from '../context/DataContext.jsx';

export default function ProtectedRoute() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;

  return (
    <DataProvider key={user.email}>
      <Outlet />
    </DataProvider>
  );
}