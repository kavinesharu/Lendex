import React, { useState, useEffect } from 'react';
import api from '../../api/api';

interface MenuItem {
  id: string;
  label: string;
  url: string;
  sortOrder: number;
  status: string;
}

export const MenuList: React.FC = () => {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveLoading, setSaveLoading] = useState(false);

  // Form states for adding/editing
  const [editingId, setEditingId] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [sortOrder, setSortOrder] = useState<number | ''>('');
  const [status, setStatus] = useState('PUBLISHED');

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      // Fetch all menu items (including drafts)
      const response = await api.get<MenuItem[]>('/menu?status=all');
      setItems(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch menu items.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const handleStartEdit = (item: MenuItem) => {
    setEditingId(item.id);
    setLabel(item.label);
    setUrl(item.url);
    setSortOrder(item.sortOrder);
    setStatus(item.status);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setLabel('');
    setUrl('');
    setSortOrder('');
    setStatus('PUBLISHED');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !url.trim()) {
      alert('Label and URL are required.');
      return;
    }

    setSaveLoading(true);
    try {
      if (editingId) {
        // Edit mode
        const response = await api.put<MenuItem>(`/menu/${editingId}`, {
          label,
          url,
          sortOrder: sortOrder === '' ? undefined : Number(sortOrder),
          status,
        });
        setItems(
          items
            .map((item) => (item.id === editingId ? response.data : item))
            .sort((a, b) => a.sortOrder - b.sortOrder)
        );
        alert('Menu item updated successfully!');
      } else {
        // Create mode
        const response = await api.post<MenuItem>('/menu', {
          label,
          url,
          sortOrder: sortOrder === '' ? undefined : Number(sortOrder),
          status,
        });
        setItems([...items, response.data].sort((a, b) => a.sortOrder - b.sortOrder));
        alert('Menu item created successfully!');
      }
      handleCancelEdit();
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to save menu item.');
    } finally {
      setSaveLoading(false);
    }
  };

  const toggleStatus = async (item: MenuItem) => {
    const newStatus = item.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    try {
      await api.put(`/menu/${item.id}`, { status: newStatus });
      setItems(items.map((i) => (i.id === item.id ? { ...i, status: newStatus } : i)));
    } catch (err) {
      console.error(err);
      alert('Failed to toggle status.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this menu item?')) return;
    try {
      await api.delete(`/menu/${id}`);
      setItems(items.filter((i) => i.id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete menu item.');
    }
  };

  const moveItem = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= items.length) return;

    const copy = [...items];
    const temp = copy[index];
    copy[index] = copy[targetIndex];
    copy[targetIndex] = temp;

    const order1 = copy[index].sortOrder;
    const order2 = copy[targetIndex].sortOrder;

    copy[index].sortOrder = order2;
    copy[targetIndex].sortOrder = order1;

    try {
      await Promise.all([
        api.put(`/menu/${copy[index].id}`, { sortOrder: order2 }),
        api.put(`/menu/${copy[targetIndex].id}`, { sortOrder: order1 }),
      ]);
      setItems(copy.sort((a, b) => a.sortOrder - b.sortOrder));
    } catch (err) {
      console.error(err);
      alert('Failed to update menu items sorting.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <span className="material-symbols-outlined text-primary text-5xl animate-spin">sync</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-left animate-fadeIn">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">Navigation Menu Manager</h1>
        <p className="text-slate-500 text-sm mt-1">Configure header and footer links, page routes, and sorting orders</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
          <span className="material-symbols-outlined">warning</span>
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Form Builder Card */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 shadow-sm h-fit">
          <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 mb-5">
            {editingId ? 'Edit Menu Link' : 'Add New Menu Link'}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Link Label</label>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-secondary"
                placeholder="e.g. Services"
                required
              />
            </div>

            <div className="flex flex-col space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Target Path / URL</label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-secondary font-mono"
                placeholder="e.g. /services"
                required
              />
              <span className="text-[10px] text-slate-400">Use absolute paths like `/about` or external URLs.</span>
            </div>

            <div className="flex flex-col space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Sort Order (Optional)</label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value === '' ? '' : Number(e.target.value))}
                className="border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-secondary"
                placeholder="Leave blank to append last"
              />
            </div>

            <div className="flex flex-col space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Visibility</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-secondary bg-white"
              >
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
              </select>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-4 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg text-xs font-bold"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={saveLoading}
                className="px-5 py-2 bg-secondary text-white hover:bg-opacity-95 rounded-lg text-xs font-bold flex items-center gap-1.5"
              >
                {saveLoading && <span className="material-symbols-outlined animate-spin text-[14px]">sync</span>}
                {editingId ? 'Save Changes' : 'Create Item'}
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Menu List Table */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden h-fit">
          <div className="p-4 border-b border-slate-100 bg-slate-50">
            <h3 className="text-base font-bold text-slate-800">Seeded Navigation List</h3>
          </div>

          {items.length === 0 ? (
            <p className="text-slate-400 text-sm py-12 text-center">No menu items found. Add one on the left.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead className="bg-slate-100 text-slate-600 font-semibold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-3 text-left">Label</th>
                    <th className="p-3 text-left">URL Target</th>
                    <th className="p-3 text-center">Visibility</th>
                    <th className="p-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 text-slate-700">
                  {items.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-slate-900">{item.label}</td>
                      <td className="p-3 font-mono text-slate-550 text-xs">{item.url}</td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => toggleStatus(item)}
                          className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${
                            item.status === 'PUBLISHED'
                              ? 'bg-green-50 text-green-700 hover:bg-green-100'
                              : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                          }`}
                        >
                          {item.status}
                        </button>
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => moveItem(idx, 'up')}
                            disabled={idx === 0}
                            className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded"
                            title="Move Up"
                          >
                            <span className="material-symbols-outlined text-base">arrow_upward</span>
                          </button>
                          <button
                            onClick={() => moveItem(idx, 'down')}
                            disabled={idx === items.length - 1}
                            className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded"
                            title="Move Down"
                          >
                            <span className="material-symbols-outlined text-base">arrow_downward</span>
                          </button>
                          <button
                            onClick={() => handleStartEdit(item)}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                            title="Edit"
                          >
                            <span className="material-symbols-outlined text-base">edit</span>
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="p-1 text-red-500 hover:bg-red-50 rounded"
                            title="Delete"
                          >
                            <span className="material-symbols-outlined text-base">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MenuList;
