import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth.ts';
import { useThemeStore } from '../store/theme.ts';
import { Button } from '../shared/ui/Button.tsx';
import { Input } from '../shared/ui/Input.tsx';
import { Card } from '../shared/ui/Card.tsx';
import { Sun, Moon } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const { isDark, toggle } = useThemeStore();
  const [email, setEmail] = useState('admin@new-edge-crm-ims.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const redirectByRole = (role: string) => {
    if (role === 'SALES_EXECUTIVE') return navigate('/sales/dashboard');
    return navigate('/dashboard');
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post('/auth/login', { email, password });
      const { token, user } = res.data;
      setAuth(token, user.role, user.email);
      redirectByRole(user.role);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-gray-50 dark:bg-gray-900 transition-colors">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <img src="/LogoFooter.png" alt="NewEdge Logo" className="mx-auto mb-3 h-12 w-auto drop-shadow" />
          <h1 className="text-3xl font-bold mb-2">
            <span className="text-blue-900">CRM</span>
            <span className="text-gray-500">-</span>
            <span className="text-yellow-600">IMS</span>
          </h1>

          <p className="text-gray-600 dark:text-gray-400">Sign in to your account</p>
        </div>
        
        <Card className="relative">
          <div className="absolute top-4 right-4">
            <button
              onClick={toggle}
              aria-label="Toggle theme"
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-all shadow-sm hover:shadow"
            >
              {isDark ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-blue-500" />}
            </button>
          </div>
          
          <form onSubmit={onSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
            
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
            
            <Button
              type="submit"
              disabled={loading}
              className="w-full hover:translate-y-[-1px] hover:shadow transition-transform"
              size="lg"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>
          
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              <strong>Demo Credentials:</strong><br />
              Email: admin@new-edge-crm-ims.com<br />
              Password: admin123
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}


