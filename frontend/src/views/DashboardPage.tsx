import { useEffect, useState } from 'react';
import { api } from '../shared/api.ts';
import { useAuthStore } from '../store/auth.ts';
import { Card } from '../shared/ui/Card.tsx';
import { Badge } from '../shared/ui/Badge.tsx';
import { Button } from '../shared/ui/Button.tsx';
import { useNavigate } from 'react-router-dom';

type Asset = { name: string; quantity: number; reorderLevel: number };
type Customer = { id: string; name: string };
type Lead = { id: string; title: string; status: string };
type Project = { id: string; name: string; status: string };
type AssetRequest = { id: string; projectName: string; status: string; createdAt: string };

export default function DashboardPage() {
  const { role, userEmail } = useAuthStore();
  const navigate = useNavigate();
  const [lowStock, setLowStock] = useState<Asset[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [assetRequests, setAssetRequests] = useState<AssetRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [assetsRes, customersRes, leadsRes, projectsRes, requestsRes] = await Promise.all([
          api.get('/ims/assets'),
          api.get('/crm/customers'),
          api.get('/crm/leads'),
          api.get('/crm/projects'),
          api.get('/ims/asset-requests')
        ]);
        
        const assets = assetsRes.data as Asset[];
        setLowStock(assets.filter(a => a.quantity <= a.reorderLevel).slice(0, 5));
        setCustomers(customersRes.data.slice(0, 5));
        setLeads(leadsRes.data.slice(0, 5));
        setProjects(projectsRes.data.slice(0, 5));
        setAssetRequests(requestsRes.data.slice(0, 5));
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);

  const getRoleWelcome = () => {
    switch (role) {
      case 'ADMIN':
        return {
          title: 'System Administration',
          subtitle: 'Full system control - manage users, monitor workflows, and oversee all operations',
          color: 'text-red-600 dark:text-red-400',
          quickActions: [
            { label: 'Manage Users', path: '/admin/users', icon: '👥' },
            { label: 'System Settings', path: '/admin/system', icon: '⚙️' },
            { label: 'View All Projects', path: '/crm/projects', icon: '📁' },
            { label: 'Asset Requests', path: '/ims/requests', icon: '📋' }
          ]
        };
      case 'SALES_EXECUTIVE':
        return {
          title: 'Sales Dashboard',
          subtitle: 'Manage customers, track leads, convert opportunities to projects',
          color: 'text-blue-600 dark:text-blue-400',
          quickActions: [
            { label: 'Manage Customers', path: '/crm/customers', icon: '👥' },
            { label: 'Track Leads', path: '/crm/leads', icon: '🎯' },
            { label: 'Opportunities', path: '/crm/opportunities', icon: '💼' },
            { label: 'View Projects', path: '/crm/projects', icon: '📁' }
          ]
        };
      case 'PROJECT_MANAGER':
        return {
          title: 'Project Management',
          subtitle: 'Create projects, track milestones, request assets, and manage communications',
          color: 'text-green-600 dark:text-green-400',
          quickActions: [
            { label: 'My Projects', path: '/crm/projects', icon: '📁' },
            { label: 'Milestones', path: '/crm/milestones', icon: '🎯' },
            { label: 'Request Assets', path: '/ims/request-assets', icon: '📦' },
            { label: 'Communications', path: '/crm/communication', icon: '💬' }
          ]
        };
      case 'INVENTORY_MANAGER':
        return {
          title: 'Inventory Control',
          subtitle: 'Manage stock, review asset requests, and monitor allocations',
          color: 'text-yellow-600 dark:text-yellow-400',
          quickActions: [
            { label: 'Manage Assets', path: '/ims/assets', icon: '📦' },
            { label: 'Review Requests', path: '/ims/requests', icon: '📋' },
            { label: 'View Allocations', path: '/ims/allocations', icon: '🔗' },
            { label: 'Stock Alerts', path: '/ims/alerts', icon: '🚨' }
          ]
        };
      default:
        return {
          title: 'Welcome',
          subtitle: 'Access your dashboard',
          color: 'text-gray-600 dark:text-gray-400',
          quickActions: []
        };
    }
  };

  const getRoleSpecificContent = () => {
    switch (role) {
      case 'ADMIN':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="📊 System Overview">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{customers.length}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Total Customers</div>
                </div>
                <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">{projects.length}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Active Projects</div>
                </div>
                <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{leads.length}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Total Leads</div>
                </div>
                <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-red-600 dark:text-red-400">{assetRequests.filter(r => r.status === 'PENDING').length}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Pending Requests</div>
                </div>
              </div>
            </Card>
            
            <Card title="🚨 System Alerts">
              {lowStock.length > 0 ? (
                <div className="space-y-2">
                  <h4 className="font-medium text-red-600 dark:text-red-400">Low Stock Items:</h4>
                  {lowStock.map((asset, index) => (
                    <div key={index} className="flex justify-between items-center p-2 bg-red-50 dark:bg-red-900/20 rounded">
                      <span className="text-sm">{asset.name}</span>
                      <Badge variant="danger">{asset.quantity} left</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                  No low stock alerts
                </div>
              )}
            </Card>
          </div>
        );

      case 'SALES_EXECUTIVE':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="👥 Recent Customers">
              {customers.length > 0 ? (
                <div className="space-y-2">
                  {customers.map((customer) => (
                    <div key={customer.id} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                      <span className="text-sm">{customer.name}</span>
                      <Button size="sm" variant="secondary" onClick={() => navigate('/crm/customers')}>
                        View
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                  No customers yet
                </div>
              )}
            </Card>

            <Card title="🎯 Recent Leads">
              {leads.length > 0 ? (
                <div className="space-y-2">
                  {leads.map((lead) => (
                    <div key={lead.id} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                      <div>
                        <div className="text-sm font-medium">{lead.title}</div>
                        <Badge variant={lead.status === 'WON' ? 'success' : 'warning'}>{lead.status}</Badge>
                      </div>
                      <Button size="sm" variant="secondary" onClick={() => navigate('/crm/leads')}>
                        View
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                  No leads yet
                </div>
              )}
            </Card>
          </div>
        );

      case 'PROJECT_MANAGER':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="📁 My Projects">
              {projects.length > 0 ? (
                <div className="space-y-2">
                  {projects.map((project) => (
                    <div key={project.id} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                      <div>
                        <div className="text-sm font-medium">{project.name}</div>
                        <Badge variant={project.status === 'ACTIVE' ? 'success' : 'warning'}>{project.status}</Badge>
                      </div>
                      <Button size="sm" variant="secondary" onClick={() => navigate('/crm/projects')}>
                        View
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                  No projects yet
                </div>
              )}
            </Card>

            <Card title="📦 Asset Requests">
              {assetRequests.length > 0 ? (
                <div className="space-y-2">
                  {assetRequests.map((request) => (
                    <div key={request.id} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                      <div>
                        <div className="text-sm font-medium">{request.projectName}</div>
                        <Badge variant={request.status === 'APPROVED' ? 'success' : request.status === 'PENDING' ? 'warning' : 'danger'}>
                          {request.status}
                        </Badge>
                      </div>
                      <Button size="sm" variant="secondary" onClick={() => navigate('/ims/request-assets')}>
                        View
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                  No asset requests yet
                </div>
              )}
            </Card>
          </div>
        );

      case 'INVENTORY_MANAGER':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="📋 Pending Requests">
              {assetRequests.filter(r => r.status === 'PENDING').length > 0 ? (
                <div className="space-y-2">
                  {assetRequests.filter(r => r.status === 'PENDING').map((request) => (
                    <div key={request.id} className="flex justify-between items-center p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded">
                      <div>
                        <div className="text-sm font-medium">{request.projectName}</div>
                        <div className="text-xs text-gray-500">{new Date(request.createdAt).toLocaleDateString()}</div>
                      </div>
                      <Button size="sm" variant="secondary" onClick={() => navigate('/ims/requests')}>
                        Review
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                  No pending requests
                </div>
              )}
            </Card>

            <Card title="🚨 Low Stock Alerts">
              {lowStock.length > 0 ? (
                <div className="space-y-2">
                  {lowStock.map((asset, index) => (
                    <div key={index} className="flex justify-between items-center p-2 bg-red-50 dark:bg-red-900/20 rounded">
                      <span className="text-sm">{asset.name}</span>
                      <Badge variant="danger">{asset.quantity} left</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                  No low stock alerts
                </div>
              )}
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  const welcome = getRoleWelcome();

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
          <h1 className={`text-3xl font-bold ${welcome.color}`}>{welcome.title}</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">{welcome.subtitle}</p>
        </div>
        <Badge variant={role === 'ADMIN' ? 'danger' : role === 'SALES_EXECUTIVE' ? 'info' : role === 'PROJECT_MANAGER' ? 'success' : 'warning'}>
          {role?.replace('_', ' ')}
        </Badge>
      </div>

      {welcome.quickActions.length > 0 && (
        <Card title="⚡ Quick Actions">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {welcome.quickActions.map((action, index) => (
              <Button
                key={index}
                variant="secondary"
                onClick={() => navigate(action.path)}
                className="flex flex-col items-center p-4 h-auto"
              >
                <span className="text-2xl mb-2">{action.icon}</span>
                <span className="text-sm">{action.label}</span>
              </Button>
            ))}
          </div>
        </Card>
      )}

      {getRoleSpecificContent()}
    </div>
  );
}