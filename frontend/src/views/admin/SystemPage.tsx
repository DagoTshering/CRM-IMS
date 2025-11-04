import { useEffect, useState } from 'react';
import { api } from '../../shared/api.ts';
import { useAuthStore } from '../../store/auth.ts';
import { Card } from '../../shared/ui/Card.tsx';
import { Button } from '../../shared/ui/Button.tsx';
import { Badge } from '../../shared/ui/Badge.tsx';
import { useToastStore } from '../../store/toast.ts';

type SystemStats = {
  totalUsers: number;
  totalCustomers: number;
  totalProjects: number;
  totalAssets: number;
  pendingRequests: number;
  lowStockItems: number;
};

type SystemHealth = {
  database: 'healthy' | 'warning' | 'error';
  api: 'healthy' | 'warning' | 'error';
  storage: 'healthy' | 'warning' | 'error';
};

export default function SystemPage() {
  const { role } = useAuthStore();
  const { addToast } = useToastStore();
  const [stats, setStats] = useState<SystemStats>({
    totalUsers: 0,
    totalCustomers: 0,
    totalProjects: 0,
    totalAssets: 0,
    pendingRequests: 0,
    lowStockItems: 0
  });
  const [health, setHealth] = useState<SystemHealth>({
    database: 'healthy',
    api: 'healthy',
    storage: 'healthy'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSystemData();
  }, []);

  const loadSystemData = async () => {
    try {
      const [usersRes, customersRes, projectsRes, assetsRes, requestsRes] = await Promise.all([
        api.get('/auth/users'),
        api.get('/crm/customers'),
        api.get('/crm/projects'),
        api.get('/ims/assets'),
        api.get('/ims/asset-requests')
      ]);

      const assets = assetsRes.data;
      const lowStockItems = assets.filter((asset: any) => asset.quantity <= asset.reorderLevel).length;
      const pendingRequests = requestsRes.data.filter((req: any) => req.status === 'PENDING').length;

      setStats({
        totalUsers: usersRes.data.length,
        totalCustomers: customersRes.data.length,
        totalProjects: projectsRes.data.length,
        totalAssets: assets.length,
        pendingRequests,
        lowStockItems
      });

      // Simulate health check
      setHealth({
        database: 'healthy',
        api: 'healthy',
        storage: 'healthy'
      });
    } catch (error) {
      addToast('Failed to load system data', 'error');
      setHealth({
        database: 'error',
        api: 'error',
        storage: 'warning'
      });
    } finally {
      setLoading(false);
    }
  };

  const getHealthColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'success';
      case 'warning': return 'warning';
      case 'error': return 'danger';
      default: return 'default';
    }
  };

  const getHealthIcon = (status: string) => {
    switch (status) {
      case 'healthy': return '✅';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      default: return '❓';
    }
  };

  if (role !== 'ADMIN') {
    return (
      <div className="space-y-6">
        <Card>
          <div className="text-center py-8">
            <div className="text-gray-500 dark:text-gray-400 text-lg">🚫 Access Denied</div>
            <p className="text-gray-600 dark:text-gray-300 mt-2">Only Administrators can access system settings</p>
          </div>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-2"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="animate-pulse">
            <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
          <div className="animate-pulse">
            <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">System Settings</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Monitor system health and performance</p>
        </div>
        <Badge variant="danger">Administrator</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="📊 System Statistics">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.totalUsers}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Users</div>
            </div>
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.totalCustomers}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Customers</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{stats.totalProjects}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Projects</div>
            </div>
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.totalAssets}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Assets</div>
            </div>
          </div>
        </Card>

        <Card title="🚨 System Alerts">
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div className="flex items-center space-x-2">
                <span>📋</span>
                <span className="text-sm font-medium">Pending Asset Requests</span>
              </div>
              <Badge variant="warning">{stats.pendingRequests}</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div className="flex items-center space-x-2">
                <span>📦</span>
                <span className="text-sm font-medium">Low Stock Items</span>
              </div>
              <Badge variant="danger">{stats.lowStockItems}</Badge>
            </div>
          </div>
        </Card>
      </div>

      <Card title="🔧 System Health">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{getHealthIcon(health.database)}</span>
              <div>
                <div className="font-medium text-gray-900 dark:text-white">Database</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">PostgreSQL</div>
              </div>
            </div>
            <Badge variant={getHealthColor(health.database)}>
              {health.database.toUpperCase()}
            </Badge>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{getHealthIcon(health.api)}</span>
              <div>
                <div className="font-medium text-gray-900 dark:text-white">API Server</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Express.js</div>
              </div>
            </div>
            <Badge variant={getHealthColor(health.api)}>
              {health.api.toUpperCase()}
            </Badge>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{getHealthIcon(health.storage)}</span>
              <div>
                <div className="font-medium text-gray-900 dark:text-white">Storage</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">File System</div>
              </div>
            </div>
            <Badge variant={getHealthColor(health.storage)}>
              {health.storage.toUpperCase()}
            </Badge>
          </div>
        </div>
      </Card>

      <Card title="⚙️ System Actions">
        <div className="flex flex-wrap gap-4">
          <Button variant="secondary" onClick={loadSystemData}>
            🔄 Refresh Data
          </Button>
          <Button variant="warning">
            🗄️ Database Backup
          </Button>
          <Button variant="info">
            📊 Generate Report
          </Button>
          <Button variant="danger">
            🧹 Clear Cache
          </Button>
        </div>
      </Card>
    </div>
  );
}





