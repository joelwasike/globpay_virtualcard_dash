import { lazy } from 'react';
import { Navigate } from 'react-router-dom';
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
import { useAuth } from 'contexts/AuthContext';

const DashboardDefault = Loadable(lazy(() => import('pages/dashboard/default')));
const AnalyticsPage = Loadable(lazy(() => import('pages/analytics')));
const TransactionsPage = Loadable(lazy(() => import('pages/transactions')));
const UserManagementPage = Loadable(lazy(() => import('pages/user-management')));
const CardsPage = Loadable(lazy(() => import('pages/cards')));

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

const MainRoutes = {
  path: '/',
  element: (
    <ProtectedRoute>
      <DashboardLayout />
    </ProtectedRoute>
  ),
  children: [
    { path: '/', element: <Navigate to="/dashboard/default" replace /> },
    {
      path: 'dashboard',
      children: [{ path: 'default', element: <DashboardDefault /> }]
    },
    { path: 'analytics', element: <AnalyticsPage /> },
    { path: 'transactions', element: <TransactionsPage /> },
    { path: 'user-management', element: <UserManagementPage /> },
    { path: 'cards', element: <CardsPage /> }
  ]
};

export default MainRoutes;
