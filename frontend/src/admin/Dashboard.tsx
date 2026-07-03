import React, { useState, useEffect } from 'react';
import api from '../api/api';

interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  createdAt: string;
}

export const Dashboard: React.FC = () => {
  const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
  const [pagesCount, setPagesCount] = useState(0);
  const [blogsCount, setBlogsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [submissionsRes, pagesRes, blogsRes] = await Promise.all([
        api.get<ContactSubmission[]>('/contact'),
        api.get<any[]>('/pages'),
        api.get<any[]>('/blogs?status=DRAFT'), // can fetch all by hitting standard
      ]);

      setSubmissions(submissionsRes.data);
      setPagesCount(pagesRes.data.length);
      setBlogsCount(blogsRes.data.length);
    } catch (err: any) {
      console.error('Error fetching dashboard details:', err);
      setError('Failed to fetch dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this submission?')) return;
    try {
      await api.delete(`/contact/${id}`);
      setSubmissions(submissions.filter((s) => s.id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete submission');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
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
    <div className="space-y-8 text-left animate-fadeIn">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">Dashboard Overview</h1>
        <p className="text-slate-500 text-sm mt-1">Real-time metrics and dynamic contact inquiries</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
          <span className="material-symbols-outlined">warning</span>
          <span>{error}</span>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-5">
          <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <span className="material-symbols-outlined text-3xl">layers</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-500">Active CMS Pages</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{pagesCount}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-5">
          <div className="w-12 h-12 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <span className="material-symbols-outlined text-3xl">article</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-500">Blog Posts</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{blogsCount}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-5">
          <div className="w-12 h-12 rounded-lg bg-green-50 text-green-600 flex items-center justify-center">
            <span className="material-symbols-outlined text-3xl">mail</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-500">Consultation Inquiries</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{submissions.length}</p>
          </div>
        </div>
      </div>

      {/* Submissions Section */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg font-bold text-slate-800">Inbound Contact Submissions</h3>
          <p className="text-slate-400 text-xs">Manage consult requests sent from public contact forms</p>
        </div>

        {submissions.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <span className="material-symbols-outlined text-5xl mb-2">inbox</span>
            <p className="font-semibold">No submissions received yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-slate-100 text-slate-600 font-semibold uppercase text-xs">
                <tr>
                  <th className="p-4">Sender Info</th>
                  <th className="p-4">Phone Number</th>
                  <th className="p-4">Message</th>
                  <th className="p-4">Received At</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 text-slate-700">
                {submissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50">
                    <td className="p-4">
                      <div className="font-bold text-slate-900">{sub.name}</div>
                      <div className="text-slate-500 text-xs">{sub.email}</div>
                    </td>
                    <td className="p-4 font-mono">{sub.phone || 'N/A'}</td>
                    <td className="p-4 max-w-xs truncate">{sub.message}</td>
                    <td className="p-4 text-slate-500">{formatDate(sub.createdAt)}</td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => handleDelete(sub.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors inline-flex items-center"
                        title="Delete inquiry"
                      >
                        <span className="material-symbols-outlined text-lg">delete</span>
                      </button>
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

export default Dashboard;
