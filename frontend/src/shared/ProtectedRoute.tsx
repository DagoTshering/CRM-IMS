import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth.ts';

export function ProtectedRoute({ children }: { children: JSX.Element }) {
  const token = useAuthStore((s) => s.token);
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export function RoleGuard({ children, allowedRoles }: { children: JSX.Element; allowedRoles: Array<'ADMIN' | 'SALES_EXECUTIVE' | 'PROJECT_MANAGER' | 'INVENTORY_MANAGER'> }) {
  const token = useAuthStore((s) => s.token);
  const role = useAuthStore((s) => s.role);
  if (!token) return <Navigate to="/login" replace />;
  if (allowedRoles && role && !allowedRoles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}


