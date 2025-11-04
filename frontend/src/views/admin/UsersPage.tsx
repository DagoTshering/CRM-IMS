import { useEffect, useState } from 'react';
import { api } from '../../shared/api.ts';
import { useAuthStore } from '../../store/auth.ts';
import { Card } from '../../shared/ui/Card.tsx';
import { Button } from '../../shared/ui/Button.tsx';
import { Input } from '../../shared/ui/Input.tsx';
import { Badge } from '../../shared/ui/Badge.tsx';
import { useToastStore } from '../../store/toast.ts';

type User = {
  id: string;
  email: string;
  role: string;
  createdAt: string;
  isActive?: boolean; // Optional for now
};

type NewUser = {
  email: string;
  password: string;
  role: string;
};

export default function UsersPage() {
  const { role } = useAuthStore();
  const { addToast } = useToastStore();
  const [users, setUsers] = useState<User[]>([]);
  const [newUser, setNewUser] = useState<NewUser>({
    email: '',
    password: '',
    role: 'SALES_EXECUTIVE'
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await api.get('/auth/users');
      setUsers(response.data);
    } catch (error) {
      addToast('Failed to load users', 'error');
    }
  };

  const createUser = async () => {
    if (!newUser.email.trim() || !newUser.password.trim()) {
      addToast('Please fill in all fields', 'error');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/users', newUser);
      setNewUser({ email: '', password: '', role: 'SALES_EXECUTIVE' });
      await loadUsers();
      addToast('User created successfully', 'success');
    } catch (error) {
      addToast('Failed to create user', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (userId: string, isActive: boolean) => {
    try {
      await api.put(`/auth/users/${userId}`, { isActive: !isActive });
      await loadUsers();
      addToast(`User ${!isActive ? 'activated' : 'deactivated'} successfully`, 'success');
    } catch (error) {
      addToast('Failed to update user status', 'error');
    }
  };

  const getRoleColor = (userRole: string) => {
    switch (userRole) {
      case 'ADMIN': return 'danger';
      case 'SALES_EXECUTIVE': return 'info';
      case 'PROJECT_MANAGER': return 'success';
      case 'INVENTORY_MANAGER': return 'warning';
      default: return 'default';
    }
  };

  if (role !== 'ADMIN') {
    return (
      <div className="space-y-6">
        <Card>
          <div className="text-center py-8">
            <div className="text-gray-500 dark:text-gray-400 text-lg">🚫 Access Denied</div>
            <p className="text-gray-600 dark:text-gray-300 mt-2">Only Administrators can manage users</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">User Management</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Create and manage system users</p>
        </div>
        <Badge variant="danger">Administrator</Badge>
      </div>

      <Card title="➕ Create New User">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="Email Address"
            type="email"
            placeholder="user@example.com"
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
            required
          />
          <Input
            label="Password"
            type="password"
            placeholder="Enter password"
            value={newUser.password}
            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
            required
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Role
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
            >
              <option value="SALES_EXECUTIVE">Sales Executive</option>
              <option value="PROJECT_MANAGER">Project Manager</option>
              <option value="INVENTORY_MANAGER">Inventory Manager</option>
            </select>
          </div>
        </div>
        <div className="mt-4">
          <Button 
            onClick={createUser} 
            disabled={loading || !newUser.email.trim() || !newUser.password.trim()}
          >
            {loading ? 'Creating...' : 'Create User'}
          </Button>
        </div>
      </Card>

      <Card title="👥 System Users">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="text-left p-4 font-semibold text-gray-900 dark:text-white">Email</th>
                <th className="text-left p-4 font-semibold text-gray-900 dark:text-white">Role</th>
                <th className="text-left p-4 font-semibold text-gray-900 dark:text-white">Status</th>
                <th className="text-left p-4 font-semibold text-gray-900 dark:text-white">Created</th>
                <th className="text-left p-4 font-semibold text-gray-900 dark:text-white">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500 dark:text-gray-400">
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="p-4 font-medium text-gray-900 dark:text-white">{user.email}</td>
                    <td className="p-4">
                      <Badge variant={getRoleColor(user.role)}>{user.role.replace('_', ' ')}</Badge>
                    </td>
                    <td className="p-4">
                      <Badge variant={user.isActive !== false ? 'success' : 'danger'}>
                        {user.isActive !== false ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="p-4 text-gray-600 dark:text-gray-400">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant={user.isActive !== false ? 'danger' : 'success'}
                          onClick={() => toggleUserStatus(user.id, user.isActive !== false)}
                          disabled
                        >
                          {user.isActive !== false ? 'Deactivate' : 'Activate'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
