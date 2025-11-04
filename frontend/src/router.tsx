import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Card } from './shared/ui/Card.tsx';
import { Button } from './shared/ui/Button.tsx';
import LoginPage from './views/LoginPage.tsx';
import AppLayout from './views/layouts/AppLayout.tsx';
import DashboardPage from './views/DashboardPage.tsx';
import CustomersPage from './views/crm/CustomersPage.tsx';
import LeadsPage from './views/crm/LeadsPage.tsx';
import ProjectsPage from './views/crm/ProjectsPage.tsx';
import OpportunitiesPage from './views/crm/OpportunitiesPage.tsx';
import MilestonesPage from './views/crm/MilestonesPage.tsx';
import CommunicationPage from './views/crm/CommunicationPage.tsx';
import AssetsPage from './views/ims/AssetsPage.tsx';
import RequestsPage from './views/ims/RequestsPage.tsx';
import AssetRequestsPage from './views/ims/AssetRequestsPage.tsx';
import AssetRequestPage from './views/ims/AssetRequestPage.tsx';
import UsersPage from './views/admin/UsersPage.tsx';
import SystemPage from './views/admin/SystemPage.tsx';
import SalesDashboardPage from './views/sales/SalesDashboardPage.tsx';
import { ProtectedRoute, RoleGuard } from './shared/ProtectedRoute.tsx';

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: '/dashboard', element: <DashboardPage /> },
      { path: '/sales/dashboard', element: (
        <RoleGuard allowedRoles={['ADMIN','SALES_EXECUTIVE']}><SalesDashboardPage /></RoleGuard>
      ) },

      // CRM - Sales Executive & Admin
      { path: '/crm/customers', element: (
        <RoleGuard allowedRoles={['ADMIN','SALES_EXECUTIVE']}><CustomersPage /></RoleGuard>
      ) },
      { path: '/crm/leads', element: (
        <RoleGuard allowedRoles={['ADMIN','SALES_EXECUTIVE']}><LeadsPage /></RoleGuard>
      ) },
      { path: '/crm/opportunities', element: (
        <RoleGuard allowedRoles={['ADMIN','SALES_EXECUTIVE']}><OpportunitiesPage /></RoleGuard>
      ) },

      // Projects - Project Manager & Admin (Sales can view Projects in read-only later)
      { path: '/crm/projects', element: (
        <RoleGuard allowedRoles={['ADMIN','PROJECT_MANAGER','SALES_EXECUTIVE']}><ProjectsPage /></RoleGuard>
      ) },
      { path: '/crm/milestones', element: (
        <RoleGuard allowedRoles={['ADMIN','PROJECT_MANAGER']}><MilestonesPage /></RoleGuard>
      ) },
      { path: '/crm/communication', element: (
        <RoleGuard allowedRoles={['ADMIN','PROJECT_MANAGER']}><CommunicationPage /></RoleGuard>
      ) },

      // Inventory - Inventory Manager & Admin
      { path: '/ims/assets', element: (
        <RoleGuard allowedRoles={['ADMIN','INVENTORY_MANAGER']}><AssetsPage /></RoleGuard>
      ) },
      { path: '/ims/requests', element: (
        <RoleGuard allowedRoles={['ADMIN','INVENTORY_MANAGER']}><AssetRequestsPage /></RoleGuard>
      ) },

      // Project Manager - Request Assets
      { path: '/ims/request-assets', element: (
        <RoleGuard allowedRoles={['ADMIN','PROJECT_MANAGER']}><AssetRequestPage /></RoleGuard>
      ) },

      // Admin
      { path: '/admin/users', element: (
        <RoleGuard allowedRoles={['ADMIN']}><UsersPage /></RoleGuard>
      ) },
      { path: '/admin/system', element: (
        <RoleGuard allowedRoles={['ADMIN']}><SystemPage /></RoleGuard>
      ) },

      { 
        path: '*', 
        element: (
          <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
            <Card className="max-w-md w-full">
              <div className="text-center">
                <div className="text-6xl mb-4">🔍</div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Page Not Found
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  The page you're looking for doesn't exist.
                </p>
                <Button 
                  onClick={() => window.location.href = '/dashboard'}
                  className="w-full"
                >
                  🏠 Go to Dashboard
                </Button>
              </div>
            </Card>
          </div>
        )
      },
    ],
  },
]);


