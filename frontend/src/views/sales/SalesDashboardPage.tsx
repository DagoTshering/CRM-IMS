import { useEffect, useMemo, useState } from 'react';
import { api } from '../../shared/api.ts';
import { Card } from '../../shared/ui/Card.tsx';
import { Button } from '../../shared/ui/Button.tsx';
import { Badge } from '../../shared/ui/Badge.tsx';
import { useNavigate } from 'react-router-dom';

export default function SalesDashboardPage() {
  const navigate = useNavigate();
  const [leads, setLeads] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [leadsRes, customersRes] = await Promise.all([
          api.get('/crm/leads'),
          api.get('/crm/customers')
        ]);
        setLeads(leadsRes.data);
        setCustomers(customersRes.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const { totalLeads, opportunities, converted, conversionRate, pipelineCounts } = useMemo(() => {
    const totalLeads = leads.length;
    const opportunities = leads.filter((l) => ['OPPORTUNITY','Qualified','QUALIFIED','Opportunity','Qualified'].includes(String(l.status).toUpperCase())).length;
    const converted = leads.filter((l) => ['WON','CONVERTED'].includes(String(l.status).toUpperCase())).length;
    const conversionRate = totalLeads ? Math.round((converted / totalLeads) * 100) : 0;

    const pipelineStages = ['NEW','CONTACTED','QUALIFIED','OPPORTUNITY','WON','LOST'];
    const pipelineCounts: Record<string, number> = Object.fromEntries(pipelineStages.map(s => [s, 0]));
    for (const l of leads) {
      const key = String(l.status || l.stage || 'NEW').toUpperCase();
      if (pipelineCounts[key] !== undefined) pipelineCounts[key] += 1;
    }
    return { totalLeads, opportunities, converted, conversionRate, pipelineCounts };
  }, [leads]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-1/3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({length:4}).map((_,i)=> (
            <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">Sales Executive Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage leads, opportunities, and conversions</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => navigate('/crm/leads')}>➕ Add Lead</Button>
          <Button variant="secondary" onClick={() => navigate('/crm/customers')}>➕ Add Customer</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="text-sm text-gray-600 dark:text-gray-400">Total Leads</div>
          <div className="text-3xl font-bold">{totalLeads}</div>
        </Card>
        <Card>
          <div className="text-sm text-gray-600 dark:text-gray-400">Opportunities</div>
          <div className="text-3xl font-bold">{opportunities}</div>
        </Card>
        <Card>
          <div className="text-sm text-gray-600 dark:text-gray-400">Converted</div>
          <div className="text-3xl font-bold">{converted}</div>
        </Card>
        <Card>
          <div className="text-sm text-gray-600 dark:text-gray-400">Conversion Rate</div>
          <div className="text-3xl font-bold">{conversionRate}%</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="📈 Lead Pipeline Status">
          <div className="grid grid-cols-3 gap-3">
            {Object.entries(pipelineCounts).map(([stage,count]) => (
              <div key={stage} className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-700 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{stage}</span>
                <Badge variant={stage==='WON'?'success':stage==='LOST'?'danger':'info'}>{count}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card title="✅ Recent Conversions">
          {leads.filter(l => String(l.status).toUpperCase() === 'WON').slice(0,5).length === 0 ? (
            <div className="text-gray-500 dark:text-gray-400">No recent conversions</div>
          ) : (
            <div className="space-y-2">
              {leads.filter(l => String(l.status).toUpperCase() === 'WON').slice(0,5).map(l => (
                <div key={l.id} className="p-3 rounded-2xl bg-green-50 dark:bg-green-900/20 flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">{l.title || l.name}</div>
                    <div className="text-xs text-gray-500">Opportunity ${l.value || 0}</div>
                  </div>
                  <Badge variant="success">Converted</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
