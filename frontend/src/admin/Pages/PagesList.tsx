import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/api';

interface PageItem {
  id: string;
  title: string;
  slug: string;
  status: string;
  createdAt: string;
  _count?: {
    sections: number;
  };
}

export const PagesList: React.FC = () => {
  const [pages, setPages] = useState<PageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPages = async () => {
    try {
      setLoading(true);
      const response = await api.get<PageItem[]>('/pages');
      setPages(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch pages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPages();
  }, []);

  const toggleStatus = async (page: PageItem) => {
    const newStatus = page.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    try {
      await api.put(`/pages/${page.id}`, { status: newStatus });
      setPages(pages.map((p) => (p.id === page.id ? { ...p, status: newStatus } : p)));
    } catch (err) {
      console.error(err);
      alert('Failed to update page status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this page? This will delete all of its sections.')) return;
    try {
      await api.delete(`/pages/${id}`);
      setPages(pages.filter((p) => p.id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete page');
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
    <div className="space-y-6 text-left animate-fadeIn">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">CMS Pages</h1>
          <p className="text-slate-500 text-sm mt-1">Manage public pages, routes, layouts, and page structures</p>
        </div>
        <Link
          to="/admin/pages/create"
          className="flex items-center gap-2 bg-secondary hover:bg-opacity-95 text-white font-bold px-6 py-3 rounded-lg text-sm tracking-wide shadow-sm"
        >
          <span className="material-symbols-outlined text-sm">add_circle</span>
          Create New Page
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
          <span className="material-symbols-outlined">warning</span>
          <span>{error}</span>
        </div>
      )}

      {/* Pages Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {pages.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <span className="material-symbols-outlined text-5xl mb-2">layers_clear</span>
            <p className="font-semibold">No pages created yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-slate-100 text-slate-600 font-semibold uppercase text-xs">
                <tr>
                  <th className="p-4">Page Title</th>
                  <th className="p-4">Route Path / Slug</th>
                  <th className="p-4 text-center">Sections Count</th>
                  <th className="p-4 text-center">Visibility Status</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 text-slate-700">
                {pages.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="p-4 font-bold text-slate-900">{p.title}</td>
                    <td className="p-4 font-mono text-slate-500">
                      /{p.slug === 'home' ? '' : p.slug}
                    </td>
                    <td className="p-4 text-center font-semibold text-slate-600">
                      {p._count?.sections || 0}
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => toggleStatus(p)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase transition-all tracking-wide ${
                          p.status === 'PUBLISHED'
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                        }`}
                      >
                        {p.status}
                      </button>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Link
                          to={`/admin/pages/edit/${p.id}`}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors inline-flex items-center"
                          title="Open Page Builder / Edit Sections"
                        >
                          <span className="material-symbols-outlined text-lg">design_services</span>
                        </Link>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors inline-flex items-center"
                          title="Delete Page"
                        >
                          <span className="material-symbols-outlined text-lg">delete</span>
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
  );
};

export default PagesList;
