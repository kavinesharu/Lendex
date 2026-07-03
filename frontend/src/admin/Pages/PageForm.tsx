import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api from '../../api/api';

interface PageFormInputs {
  title: string;
  slug: string;
  metaTitle: string;
  metaDescription: string;
  status: string;
}

export const PageForm: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const isEditMode = !!id;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<PageFormInputs>({
    defaultValues: {
      status: 'DRAFT',
    },
  });

  useEffect(() => {
    if (isEditMode) {
      const fetchPage = async () => {
        try {
          setLoading(true);
          const response = await api.get<any>(`/pages`);
          // Find page details from list or detail
          const page = response.data.find((p: any) => p.id === id);
          if (page) {
            setValue('title', page.title);
            setValue('slug', page.slug);
            setValue('metaTitle', page.metaTitle || '');
            setValue('metaDescription', page.metaDescription || '');
            setValue('status', page.status);
          }
        } catch (err) {
          console.error(err);
          setError('Failed to load page details.');
        } finally {
          setLoading(false);
        }
      };
      fetchPage();
    }
  }, [id, isEditMode, setValue]);

  const onSubmit = async (data: PageFormInputs) => {
    setLoading(true);
    setError(null);
    try {
      if (isEditMode) {
        await api.put(`/pages/${id}`, data);
      } else {
        await api.post('/pages', data);
      }
      navigate('/admin/pages');
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'An error occurred while saving the page.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-left animate-fadeIn max-w-2xl mx-auto">
      <div>
        <Link to="/admin/pages" className="inline-flex items-center gap-1 text-slate-500 hover:text-primary text-xs uppercase tracking-wider font-semibold mb-3">
          <span className="material-symbols-outlined text-sm">arrow_back</span> Back to Pages
        </Link>
        <h1 className="text-3xl font-extrabold text-slate-900">
          {isEditMode ? 'Edit Page Details' : 'Create New Page'}
        </h1>
        <p className="text-slate-500 text-sm mt-1">Configure path routes and SEO settings</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-250 text-red-700 p-4 rounded-xl flex items-center gap-3">
          <span className="material-symbols-outlined">warning</span>
          <span>{error}</span>
        </div>
      )}

      <form className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm space-y-6" onSubmit={handleSubmit(onSubmit)}>
        <div className="flex flex-col space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Page Title</label>
          <input
            {...register('title', { required: 'Title is required' })}
            type="text"
            className="border border-slate-300 rounded-lg px-4 py-3 text-slate-800 text-sm outline-none focus:border-secondary transition-colors"
            placeholder="e.g. Services"
          />
          {errors.title && <span className="text-xs text-red-500">{errors.title.message}</span>}
        </div>

        <div className="flex flex-col space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">URL Slug / Path</label>
          <input
            {...register('slug', { required: 'Slug is required' })}
            type="text"
            className="border border-slate-300 rounded-lg px-4 py-3 text-slate-800 text-sm outline-none focus:border-secondary transition-colors font-mono"
            placeholder="e.g. services"
          />
          {errors.slug && <span className="text-xs text-red-500">{errors.slug.message}</span>}
          <span className="text-xs text-slate-400">Routes are lowercase letters, dashes, and numbers only. Home slug is "home".</span>
        </div>

        <div className="flex flex-col space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">SEO Title Tag</label>
          <input
            {...register('metaTitle')}
            type="text"
            className="border border-slate-300 rounded-lg px-4 py-3 text-slate-800 text-sm outline-none focus:border-secondary transition-colors"
            placeholder="e.g. Our Services | Lendex USA"
          />
        </div>

        <div className="flex flex-col space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">SEO Meta Description</label>
          <textarea
            {...register('metaDescription')}
            rows={3}
            className="border border-slate-300 rounded-lg px-4 py-3 text-slate-800 text-sm outline-none focus:border-secondary transition-colors"
            placeholder="e.g. Detailed summary of SBA loans and business setup services..."
          />
        </div>

        <div className="flex flex-col space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Page Visibility</label>
          <select
            {...register('status')}
            className="border border-slate-300 rounded-lg px-4 py-3 text-slate-800 text-sm outline-none focus:border-secondary transition-colors"
          >
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <Link
            to="/admin/pages"
            className="px-6 py-2.5 bg-slate-100 text-slate-700 rounded-lg text-sm hover:bg-slate-200 font-semibold"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-secondary text-white rounded-lg text-sm font-semibold hover:bg-opacity-95 transition-all flex items-center gap-2"
          >
            {loading && <span className="material-symbols-outlined animate-spin text-sm">sync</span>}
            Save Page Details
          </button>
        </div>
      </form>
    </div>
  );
};

export default PageForm;
