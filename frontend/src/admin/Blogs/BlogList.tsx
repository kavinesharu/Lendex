import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/api';

interface BlogItem {
  id: string;
  title: string;
  slug: string;
  status: string;
  publishedAt: string | null;
  createdAt: string;
}

export const BlogList: React.FC = () => {
  const [blogs, setBlogs] = useState<BlogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      // Fetching with DRAFT status returns all blogs since status param exists
      const response = await api.get<BlogItem[]>('/blogs?status=all');
      setBlogs(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch blogs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const toggleStatus = async (blog: BlogItem) => {
    const newStatus = blog.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    try {
      await api.put(`/blogs/${blog.id}`, { status: newStatus });
      setBlogs(
        blogs.map((b) => (b.id === blog.id ? { ...b, status: newStatus, publishedAt: newStatus === 'PUBLISHED' ? new Date().toISOString() : null } : b))
      );
    } catch (err) {
      console.error(err);
      alert('Failed to update blog status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this blog post?')) return;
    try {
      await api.delete(`/blogs/${id}`);
      setBlogs(blogs.filter((b) => b.id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete blog post');
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Draft';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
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
          <h1 className="text-3xl font-extrabold text-slate-900">Blog Manager</h1>
          <p className="text-slate-500 text-sm mt-1">Manage institutional insights, checklists, and articles</p>
        </div>
        <Link
          to="/admin/blogs/create"
          className="flex items-center gap-2 bg-secondary hover:bg-opacity-95 text-white font-bold px-6 py-3 rounded-lg text-sm tracking-wide shadow-sm"
        >
          <span className="material-symbols-outlined text-sm">add_circle</span>
          Create New Article
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
          <span className="material-symbols-outlined">warning</span>
          <span>{error}</span>
        </div>
      )}

      {/* Blogs Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {blogs.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <span className="material-symbols-outlined text-5xl mb-2">article</span>
            <p className="font-semibold">No blog posts found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-slate-100 text-slate-600 font-semibold uppercase text-xs">
                <tr>
                  <th className="p-4">Article Title</th>
                  <th className="p-4">Slug Address</th>
                  <th className="p-4 text-center">Published Date</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 text-slate-700">
                {blogs.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="p-4 font-bold text-slate-900">{b.title}</td>
                    <td className="p-4 font-mono text-slate-500">
                      /blog/{b.slug}
                    </td>
                    <td className="p-4 text-center text-slate-500">
                      {formatDate(b.publishedAt)}
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => toggleStatus(b)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase transition-all tracking-wide ${
                          b.status === 'PUBLISHED'
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                        }`}
                      >
                        {b.status}
                      </button>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Link
                          to={`/admin/blogs/edit/${b.id}`}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors inline-flex items-center"
                          title="Edit Article Details"
                        >
                          <span className="material-symbols-outlined text-lg">edit</span>
                        </Link>
                        <button
                          onClick={() => handleDelete(b.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors inline-flex items-center"
                          title="Delete Article"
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

export default BlogList;
