import { useEffect, useState } from 'react';
import { api } from '../../shared/api.ts';
import { Card } from '../../shared/ui/Card.tsx';
import { Button } from '../../shared/ui/Button.tsx';
import { Input } from '../../shared/ui/Input.tsx';
import { Badge } from '../../shared/ui/Badge.tsx';
import { useToastStore } from '../../store/toast.ts';

type Customer = { 
  id: string; name: string; email?: string; phone?: string; companyName?: string; address?: string; city?: string; country?: string; industryType?: string; status?: 'Active' | 'Inactive'; notes?: string 
};

export default function CustomersPage() {
  const [items, setItems] = useState<Customer[]>([]);
  const [form, setForm] = useState<Partial<Customer>>({ status: 'Active' });
  const [editing, setEditing] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(false);
  const { addToast } = useToastStore();

  const load = async () => {
    try {
      const res = await api.get('/crm/customers');
      setItems(res.data);
    } catch (error) {
      addToast('Failed to load customers', 'error');
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async () => {
    if (!form.name?.trim() || !form.email?.trim() || !form.phone?.trim()) { addToast('Name, Email, Phone are required', 'error'); return; }
    setLoading(true);
    try {
      if (editing) {
        await api.put(`/crm/customers/${editing.id}`, form);
        addToast('Customer updated', 'success');
      } else {
        await api.post('/crm/customers', form);
        addToast('Customer added', 'success');
      }
      setEditing(null);
      setForm({ status: 'Active' });
      await load();
    } catch (error) {
      addToast('Failed to save customer', 'error');
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this customer?')) return;
    await api.delete(`/crm/customers/${id}`);
    await load();
    addToast('Customer deleted', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Customers</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your customer relationships</p>
        </div>
        <Badge variant="info">{items.length} customers</Badge>
      </div>

      <Card title={`${editing ? '✏️ Edit Customer' : '➕ Add Customer'}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Input label="Customer Name" value={form.name || ''} onChange={(e)=>setForm({...form, name:e.target.value})} required />
          <Input label="Email" type="email" value={form.email || ''} onChange={(e)=>setForm({...form, email:e.target.value})} required />
          <Input label="Phone" value={form.phone || ''} onChange={(e)=>setForm({...form, phone:e.target.value})} required />
          <Input label="Company Name" value={form.companyName || ''} onChange={(e)=>setForm({...form, companyName:e.target.value})} />
          <Input label="Address" value={form.address || ''} onChange={(e)=>setForm({...form, address:e.target.value})} />
          <Input label="City" value={form.city || ''} onChange={(e)=>setForm({...form, city:e.target.value})} />
          <Input label="Country" value={form.country || ''} onChange={(e)=>setForm({...form, country:e.target.value})} />
          <Input label="Industry Type" value={form.industryType || ''} onChange={(e)=>setForm({...form, industryType:e.target.value})} />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status</label>
            <select className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" value={form.status || 'Active'} onChange={(e)=>setForm({...form, status:e.target.value as any})}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <Button onClick={submit} disabled={loading}>{loading ? 'Saving...' : editing ? 'Update Customer' : 'Add Customer'}</Button>
          {editing && <Button variant="secondary" onClick={()=>{ setEditing(null); setForm({ status: 'Active' }); }}>Cancel</Button>}
        </div>
      </Card>

      <Card title="👥 Customer List">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="text-left p-4">Name</th>
                <th className="text-left p-4">Email</th>
                <th className="text-left p-4">Phone</th>
                <th className="text-left p-4">Company</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500 dark:text-gray-400">No customers found.</td>
                </tr>
              ) : items.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="p-4 font-medium">{c.name}</td>
                  <td className="p-4">{c.email || '-'}</td>
                  <td className="p-4">{c.phone || '-'}</td>
                  <td className="p-4">{c.companyName || '-'}</td>
                  <td className="p-4"><Badge variant={c.status==='Active'?'success':'danger'}>{c.status}</Badge></td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary" onClick={()=>{ setEditing(c); setForm(c); }}>Edit</Button>
                      <Button size="sm" variant="danger" onClick={()=>remove(c.id)}>Delete</Button>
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


