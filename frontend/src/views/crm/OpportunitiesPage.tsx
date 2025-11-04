import { useEffect, useState } from 'react';
import { api } from '../../shared/api.ts';
import { Card } from '../../shared/ui/Card.tsx';
import { Button } from '../../shared/ui/Button.tsx';
import { Input } from '../../shared/ui/Input.tsx';
import { Badge } from '../../shared/ui/Badge.tsx';
import { useToastStore } from '../../store/toast.ts';

type Opportunity = { 
  id: string; 
  title: string; 
  customerId: string; 
  customerName: string;
  value: number; 
  stage: string; 
  status: string;
  createdAt: string;
};

type Customer = { id: string; name: string };

export default function OpportunitiesPage() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [title, setTitle] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [value, setValue] = useState('');
  const [stage, setStage] = useState('QUALIFY');
  const [loading, setLoading] = useState(false);
  const { addToast } = useToastStore();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [opportunitiesRes, customersRes] = await Promise.all([
        api.get('/crm/leads'),
        api.get('/crm/customers')
      ]);
      setOpportunities(opportunitiesRes.data);
      setCustomers(customersRes.data);
    } catch (error) {
      addToast('Failed to load data', 'error');
    }
  };

  const createOpportunity = async () => {
    if (!title.trim() || !customerId) {
      addToast('Please fill in all required fields', 'error');
      return;
    }

    setLoading(true);
    try {
      await api.post('/crm/leads', {
        title,
        customerId,
        value: value ? parseFloat(value) : null,
        stage,
        status: 'NEW'
      });
      setTitle('');
      setCustomerId('');
      setValue('');
      setStage('QUALIFY');
      await loadData();
      addToast('Opportunity created successfully', 'success');
    } catch (error) {
      addToast('Failed to create opportunity', 'error');
    } finally {
      setLoading(false);
    }
  };

  const convertToProject = async (opportunityId: string) => {
    try {
      await api.post('/crm/projects', {
        name: `Project for ${opportunities.find(o => o.id === opportunityId)?.title}`,
        opportunityId
      });
      await loadData();
      addToast('Opportunity converted to project successfully', 'success');
    } catch (error) {
      addToast('Failed to convert opportunity', 'error');
    }
  };

  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'QUALIFY': return 'warning';
      case 'DISCOVERY': return 'info';
      case 'PROPOSAL': return 'success';
      case 'NEGOTIATION': return 'danger';
      case 'CLOSED': return 'default';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Opportunities</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage sales opportunities and convert them to projects</p>
        </div>
        <Badge variant="info">{opportunities.length} opportunities</Badge>
      </div>

      <Card title="➕ Create New Opportunity">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Input
            label="Opportunity Title"
            placeholder="Enter opportunity title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Customer
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              required
            >
              <option value="">Select customer...</option>
              {customers.map(customer => (
                <option key={customer.id} value={customer.id}>{customer.name}</option>
              ))}
            </select>
          </div>
          <Input
            label="Value ($)"
            type="number"
            placeholder="0"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Stage
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={stage}
              onChange={(e) => setStage(e.target.value)}
            >
              <option value="QUALIFY">Qualify</option>
              <option value="DISCOVERY">Discovery</option>
              <option value="PROPOSAL">Proposal</option>
              <option value="NEGOTIATION">Negotiation</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>
        </div>
        <div className="mt-4">
          <Button onClick={createOpportunity} disabled={loading || !title.trim() || !customerId}>
            {loading ? 'Creating...' : 'Create Opportunity'}
          </Button>
        </div>
      </Card>

      <Card title="💼 Active Opportunities">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="text-left p-4 font-semibold text-gray-900 dark:text-white">Title</th>
                <th className="text-left p-4 font-semibold text-gray-900 dark:text-white">Customer</th>
                <th className="text-left p-4 font-semibold text-gray-900 dark:text-white">Value</th>
                <th className="text-left p-4 font-semibold text-gray-900 dark:text-white">Stage</th>
                <th className="text-left p-4 font-semibold text-gray-900 dark:text-white">Status</th>
                <th className="text-left p-4 font-semibold text-gray-900 dark:text-white">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {opportunities.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500 dark:text-gray-400">
                    No opportunities found. Create your first opportunity above.
                  </td>
                </tr>
              ) : (
                opportunities.map((opportunity) => (
                  <tr key={opportunity.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="p-4 font-medium text-gray-900 dark:text-white">{opportunity.title}</td>
                    <td className="p-4 text-gray-600 dark:text-gray-400">{opportunity.customerName}</td>
                    <td className="p-4 text-gray-600 dark:text-gray-400">
                      {opportunity.value ? `$${opportunity.value.toLocaleString()}` : '-'}
                    </td>
                    <td className="p-4">
                      <Badge variant={getStageColor(opportunity.stage)}>{opportunity.stage}</Badge>
                    </td>
                    <td className="p-4">
                      <Badge variant={opportunity.status === 'WON' ? 'success' : 'warning'}>{opportunity.status}</Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex space-x-2">
                        <Button 
                          size="sm" 
                          variant="success"
                          onClick={() => convertToProject(opportunity.id)}
                        >
                          Convert to Project
                        </Button>
                        <Button size="sm" variant="secondary">Edit</Button>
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
