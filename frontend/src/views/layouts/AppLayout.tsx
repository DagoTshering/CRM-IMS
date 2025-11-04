import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.ts';
import { useThemeStore } from '../../store/theme.ts';
import { Button } from '../../shared/ui/Button.tsx';
import { Badge } from '../../shared/ui/Badge.tsx';
import { 
  MdDashboard, 
  MdPeople, 
  MdSettings, 
  MdTrendingUp, 
  MdGpsFixed, 
  MdFolder, 
  MdInventory, 
  MdAssignment, 
  MdLink, 
  MdWarning,
  MdChat,
  MdLightMode,
  MdDarkMode
} from 'react-icons/md';

export default function AppLayout() {
  const navigate = useNavigate();
  const { role, userEmail, clear } = useAuthStore();
  const { isDark, toggle } = useThemeStore();

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'danger';
      case 'SALES_EXECUTIVE': return 'info';
      case 'PROJECT_MANAGER': return 'success';
      case 'INVENTORY_MANAGER': return 'warning';
      default: return 'default';
    }
  };

  const getRoleSpecificNav = () => {
    const baseNav = [
      { to: '/dashboard', label: 'Dashboard', icon: MdDashboard },
    ];

    switch (role) {
      case 'ADMIN':
        return [
          ...baseNav,
          { to: '/admin/users', label: 'Users', icon: MdPeople },
          { to: '/admin/system', label: 'System', icon: MdSettings },
          { to: '/crm/customers', label: 'Customers', icon: MdPeople },
          { to: '/crm/leads', label: 'Leads', icon: MdGpsFixed },
          { to: '/crm/projects', label: 'Projects', icon: MdFolder },
          { to: '/ims/assets', label: 'Assets', icon: MdInventory },
          { to: '/ims/requests', label: 'Requests', icon: MdAssignment },
        ];
      
      case 'SALES_EXECUTIVE':
        return [
          { to: '/sales/dashboard', label: 'Sales Dashboard', icon: MdTrendingUp },
          { to: '/crm/leads', label: 'Leads / Opportunities', icon: MdGpsFixed },
          { to: '/crm/customers', label: 'Customers', icon: MdPeople },
          { to: '/crm/projects', label: 'Projects', icon: MdFolder },
        ];
      
      case 'PROJECT_MANAGER':
        return [
          ...baseNav,
          { to: '/crm/projects', label: 'Projects', icon: MdFolder },
          { to: '/crm/milestones', label: 'Milestones', icon: MdGpsFixed },
          { to: '/ims/request-assets', label: 'Request Assets', icon: MdInventory },
          { to: '/crm/communication', label: 'Communication', icon: MdChat },
        ];
      
      case 'INVENTORY_MANAGER':
        return [
          ...baseNav,
          { to: '/ims/assets', label: 'Assets', icon: MdInventory },
          { to: '/ims/requests', label: 'Requests', icon: MdAssignment },
          { to: '/ims/allocations', label: 'Allocations', icon: MdLink },
          { to: '/ims/alerts', label: 'Alerts', icon: MdWarning },
        ];
      
      default:
        return baseNav;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="container-page py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/LogoFooter.png" alt="NewEdge Logo" className="h-6 w-auto" />
            <span className="text-lg font-semibold text-gray-900 dark:text-white">CRM-IMS</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggle}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              aria-label="Toggle theme"
            >
              {isDark ? (
                <MdLightMode className="w-5 h-5 text-yellow-500" />
              ) : (
                <MdDarkMode className="w-5 h-5 text-gray-700" />
              )}
            </button>
            {role && (
              <Badge variant={getRoleColor(role)}>{role.replace('_',' ')}</Badge>
            )}
            {userEmail && (
              <span className="text-sm text-gray-600 dark:text-gray-300">{userEmail}</span>
            )}
            <Button variant="danger" className="!bg-blue-900 hover:!bg-blue-800" onClick={() => { clear(); navigate('/login'); }}>Logout</Button>
          </div>
        </div>
      </header>
      <div className="container-page grid grid-cols-12 gap-6 py-6">
        <aside className="col-span-3 md:col-span-2">
          <nav className="space-y-2">
            {getRoleSpecificNav().map((item) => {
              const Icon = item.icon;
              return (
                <NavLink 
                  key={item.to}
                  to={item.to}
                  className={({isActive}) => `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive 
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </aside>
        <main className="col-span-9 md:col-span-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}