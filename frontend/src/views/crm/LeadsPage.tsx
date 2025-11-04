import { useEffect, useMemo, useState } from 'react';
import { api } from '../../shared/api.ts';
import { Card } from '../../shared/ui/Card.tsx';
import { Button } from '../../shared/ui/Button.tsx';
import { Input } from '../../shared/ui/Input.tsx';
import { Badge } from '../../shared/ui/Badge.tsx';
import { useToastStore } from '../../store/toast.ts';
import { useAuthStore } from '../../store/auth.ts';

const STATUS_OPTIONS = ['New','Contacted','Qualified','Opportunity','Won','Lost'] as const;
const SOURCE_OPTIONS = ['Referral','Website','Campaign','Cold Call'] as const;

type Lead = {
  id: string;
  title: string;
  name?: string;
  email?: string;
  phone?: string;
  companyName?: string;
  source?: string;
  status: string;
  value?: number;
  expectedCloseDate?: string;
  notes?: string;
  assignedTo?: string;
  notifiedPm?: boolean;
};

export default function LeadsPage() {
  const { userEmail } = useAuthStore();
  const { addToast } = useToastStore();
  const [items, setItems] = useState<Lead[]>([]);
  const [editing, setEditing] = useState<Lead | null>(null);
  const [form, setForm] = useState<Partial<Lead>>({ status: 'New' });
  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const load = async () => {
    const res = await api.get('/crm/leads');
    setItems(res.data);
  };

  useEffect(() => { load().catch(()=>{}); }, []);

  const resetForm = () => setForm({ status: 'New' });

  const submit = async () => {
    if (!form.name && !form.title) { addToast('Lead Name is required', 'error'); return; }
    setLoading(true);
    try {
      const payload = { 
        title: form.title || form.name, 
        name: form.name, email: form.email, phone: form.phone, companyName: form.companyName,
        source: form.source, status: form.status, value: form.value ? Number(form.value) : undefined,
        expectedCloseDate: form.expectedCloseDate, notes: form.notes, assignedTo: userEmail
      };
      if (editing) {
        await api.put(`/crm/leads/${editing.id}`, payload);
        addToast('Lead updated successfully', 'success');
      } else {
        await api.post('/crm/leads', payload);
        addToast('Lead added successfully', 'success');
      }
      setEditing(null);
      resetForm();
      await load();
    } catch {
      addToast('Failed to save lead', 'error');
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this lead?')) return;
    await api.delete(`/crm/leads/${id}`);
    await load();
    addToast('Lead deleted', 'success');
  };

  const convertToCustomer = async (lead: Lead) => {
    if (!confirm('Convert this lead to a customer?')) return;
    try {
      await api.post(`/crm/leads/${lead.id}/convert`);
      addToast('Lead converted and PM notified', 'success');
      await load();
    } catch {
      addToast('Conversion failed', 'error');
    }
  };

  const wonNotNotified = useMemo(() => items.filter(l => String(l.status).toUpperCase()==='WON' && !l.notifiedPm), [items]);
  const canNotify = wonNotNotified.length > 0;

  const notifyPmBatch = async () => {
    try {
      const res = await api.post('/crm/leads/notify-project-managers');
      addToast(`Converted ${res.data.converted} lead(s) and notified PMs`, 'success');
      setConfirmOpen(false);
      await load();
    } catch {
      addToast('Batch conversion failed', 'error');
    }
  };

  const pipelineCounts = useMemo(() => {
    const stages = ['New','Contacted','Qualified','Opportunity','Won','Lost'];
    const counts: Record<string, number> = Object.fromEntries(stages.map(s => [s, 0]));
    for (const l of items) {
      const s = STATUS_OPTIONS.includes(l.status as any) ? l.status : 'New';
      counts[s] += 1;
    }
    return counts;
  }, [items]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Leads & Opportunities</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage leads, pipeline and conversions</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => { setEditing(null); resetForm(); }}>➕ Add Lead</Button>
          <Button variant="success" disabled={!canNotify} onClick={()=>setConfirmOpen(true)}>📣 Notify Project Manager</Button>
        </div>
      </div>

      {confirmOpen && (
        <Card title="Confirm Notification">
          <div className="text-sm text-gray-700 dark:text-gray-300 mb-3">The following Won lead(s) will be converted to customers and PMs will be notified:</div>
          <ul className="list-disc pl-6 text-sm text-gray-700 dark:text-gray-300 mb-4">
            {wonNotNotified.map(l => (
              <li key={l.id}>{l.name || l.title} (value: {l.value || 0})</li>
            ))}
          </ul>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={()=>setConfirmOpen(false)}>Cancel</Button>
            <Button variant="success" onClick={notifyPmBatch}>Confirm & Notify</Button>
          </div>
        </Card>
      )}

      <Card title="📈 Pipeline Overview">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {Object.entries(pipelineCounts).map(([stage, count]) => (
            <div key={stage} className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-700 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{stage}</span>
              <Badge variant={stage==='Won'?'success':stage==='Lost'?'danger':'info'}>{count}</Badge>
            </div>
          ))}
        </div>
      </Card>

      <Card title={`${editing ? '✏️ Edit Lead' : '➕ Add Lead'}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Input label="Lead Name" placeholder="John Doe" value={form.name || ''} onChange={(e)=>setForm({...form, name:e.target.value})} required />
          <Input label="Email" type="email" placeholder="john@example.com" value={form.email || ''} onChange={(e)=>setForm({...form, email:e.target.value})} required />
          <Input label="Phone" placeholder="+1 (555)" value={form.phone || ''} onChange={(e)=>setForm({...form, phone:e.target.value})} />
          <Input label="Company Name" placeholder="Acme Inc" value={form.companyName || ''} onChange={(e)=>setForm({...form, companyName:e.target.value})} />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Lead Source</label>
            <select className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" value={form.source || ''} onChange={(e)=>setForm({...form, source:e.target.value})}>
              <option value="">Select source...</option>
              {SOURCE_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status</label>
            <select className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" value={form.status || 'New'} onChange={(e)=>setForm({...form, status:e.target.value})}>
              {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <Input label="Opportunity Value" type="number" placeholder="0" value={form.value as any || ''} onChange={(e)=>setForm({...form, value: e.target.value ? Number(e.target.value) : undefined})} />
          <Input label="Expected Close Date" type="date" value={form.expectedCloseDate || ''} onChange={(e)=>setForm({...form, expectedCloseDate:e.target.value})} />
          <div className="md:col-span-2 lg:col-span-3">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Notes</label>
            <textarea className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" rows={3} value={form.notes || ''} onChange={(e)=>setForm({...form, notes:e.target.value})} />
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <Button onClick={submit} disabled={loading}>{loading ? 'Saving...' : editing ? 'Update Lead' : 'Add Lead'}</Button>
          {editing && (
            <Button variant="secondary" onClick={()=>{ setEditing(null); resetForm(); }}>Cancel</Button>
          )}
        </div>
      </Card>

      <Card title="💼 Leads">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="text-left p-4">Lead Name</th>
                <th className="text-left p-4">Email</th>
                <th className="text-left p-4">Phone</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Value</th>
                <th className="text-left p-4">Assigned To</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {items.map((l) => (
                <tr key={l.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="p-4 font-medium">{l.name || l.title}</td>
                  <td className="p-4">{l.email || '-'}</td>
                  <td className="p-4">{l.phone || '-'}</td>
                  <td className="p-4"><Badge variant={l.status==='Won'?'success':l.status==='Lost'?'danger':'info'}>{l.status}</Badge></td>
                  <td className="p-4">{l.value ? `$${l.value}` : '-'}</td>
                  <td className="p-4">{l.assignedTo || '-'}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary" onClick={()=>{ setEditing(l); setForm(l); }}>Edit</Button>
                      <Button size="sm" variant="danger" onClick={()=>remove(l.id)}>Delete</Button>
                      <Button size="sm" onClick={()=>convertToCustomer(l)} disabled={String(l.status).toUpperCase()==='CONVERTED'}>
                        Convert
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}


