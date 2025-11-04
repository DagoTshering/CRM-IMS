import { useEffect, useState } from 'react';
import { api } from '../../shared/api.ts';

type Asset = { id:string; name:string; sku:string; quantity:number; reorderLevel:number };

export default function AssetsPage() {
  const [items, setItems] = useState<Asset[]>([]);
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');

  const load = async () => {
    const res = await api.get('/ims/assets');
    setItems(res.data);
  };
  useEffect(() => { load().catch(()=>{}); }, []);

  const add = async () => {
    if (!name.trim() || !sku.trim()) return;
    await api.post('/ims/assets', { name, sku, quantity: 0, reorderLevel: 0 });
    setName(''); setSku('');
    await load();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Assets</h2>
      <div className="bg-white p-4 rounded shadow">
        <div className="flex gap-2">
          <input className="border rounded px-3 py-2 flex-1" placeholder="Asset name" value={name} onChange={(e)=>setName(e.target.value)} />
          <input className="border rounded px-3 py-2 flex-1" placeholder="SKU" value={sku} onChange={(e)=>setSku(e.target.value)} />
          <button className="bg-blue-600 text-white px-4 rounded" onClick={add}>Add</button>
        </div>
      </div>
      <div className="bg-white rounded shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-2">Name</th>
              <th className="text-left p-2">SKU</th>
              <th className="text-left p-2">Qty</th>
              <th className="text-left p-2">Reorder</th>
            </tr>
          </thead>
          <tbody>
            {items.map(a => (
              <tr key={a.id} className="border-t">
                <td className="p-2">{a.name}</td>
                <td className="p-2">{a.sku}</td>
                <td className="p-2">{a.quantity}</td>
                <td className="p-2">{a.reorderLevel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}


