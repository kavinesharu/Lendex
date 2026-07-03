import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api from '../../api/api';

interface BlogFormInputs {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  status: string;
}

export const BlogForm: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const isEditMode = !!id;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BlogFormInputs>({
    defaultValues: {
      status: 'DRAFT',
    },
  });

  const titleValue = watch('title');

  // Auto-generate slug from title if title changes and not in edit mode
  useEffect(() => {
    if (!isEditMode && titleValue) {
      const generatedSlug = titleValue
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-');
      setValue('slug', generatedSlug);
    }
  }, [titleValue, isEditMode, setValue]);

  useEffect(() => {
    if (isEditMode) {
      const fetchBlogDetails = async () => {
        try {
          setLoading(true);
          const response = await api.get<any[]>('/blogs?status=all');
          const matched = response.data.find((b: any) => b.id === id);
          if (matched) {
            setValue('title', matched.title);
            setValue('slug', matched.slug);
            setValue('excerpt', matched.excerpt || '');
            setValue('content', matched.content);
            setValue('featuredImage', matched.featuredImage || '');
            setValue('status', matched.status);
          }
        } catch (err) {
          console.error(err);
          setError('Failed to load blog details.');
        } finally {
          setLoading(false);
        }
      };
      fetchBlogDetails();
    }
  }, [id, isEditMode, setValue]);

  const onSubmit = async (data: BlogFormInputs) => {
    setLoading(true);
    setError(null);
    try {
      if (isEditMode) {
        await api.put(`/blogs/${id}`, data);
      } else {
        await api.post('/blogs', data);
      }
      navigate('/admin/blogs');
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'An error occurred while saving the blog post.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-left animate-fadeIn max-w-4xl mx-auto">
      <div>
        <Link to="/admin/blogs" className="inline-flex items-center gap-1 text-slate-500 hover:text-primary text-xs uppercase tracking-wider font-semibold mb-3">
          <span className="material-symbols-outlined text-sm">arrow_back</span> Back to Blogs List
        </Link>
        <h1 className="text-3xl font-extrabold text-slate-900">
          {isEditMode ? 'Edit Article' : 'Compose New Article'}
        </h1>
        <p className="text-slate-500 text-sm mt-1">Write insightful articles, configure URL slugs and image cards</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
          <span className="material-symbols-outlined">warning</span>
          <span>{error}</span>
        </div>
      )}

      <form className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm space-y-6" onSubmit={handleSubmit(onSubmit)}>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col space-y-2">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Article Title</label>
            <input
              {...register('title', { required: 'Title is required' })}
              type="text"
              className="border border-slate-300 rounded-lg px-4 py-3 text-slate-800 text-sm outline-none focus:border-secondary transition-colors"
              placeholder="e.g. How SBA Financing Can Drive Your Strategic Growth"
            />
            {errors.title && <span className="text-xs text-red-500">{errors.title.message}</span>}
          </div>

          <div className="flex flex-col space-y-2">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">URL Slug Address</label>
            <input
              {...register('slug', { required: 'Slug is required' })}
              type="text"
              className="border border-slate-300 rounded-lg px-4 py-3 text-slate-800 text-sm outline-none focus:border-secondary transition-colors font-mono"
              placeholder="how-sba-financing-can-drive-your-strategic-growth"
            />
            {errors.slug && <span className="text-xs text-red-500">{errors.slug.message}</span>}
          </div>
        </div>

        <div className="flex flex-col space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Featured Image URL</label>
          <input
            {...register('featuredImage')}
            type="text"
            className="border border-slate-300 rounded-lg px-4 py-3 text-slate-800 text-sm outline-none focus:border-secondary transition-colors font-mono"
            placeholder="https://..."
          />
          <span className="text-[10px] text-slate-400">Copy URL from the Media Library inside sidebar.</span>
        </div>

        <div className="flex flex-col space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Brief Excerpt</label>
          <textarea
            {...register('excerpt')}
            rows={2}
            className="border border-slate-300 rounded-lg px-4 py-3 text-slate-800 text-sm outline-none focus:border-secondary transition-colors"
            placeholder="Write a brief 1-2 sentence summary card description..."
          />
        </div>

        <div className="flex flex-col space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Body Content (HTML allowed)</label>
          <textarea
            {...register('content', { required: 'Content is required' })}
            rows={12}
            className="border border-slate-300 rounded-lg px-4 py-3 text-slate-850 text-sm outline-none focus:border-secondary transition-colors font-mono"
            placeholder="<p>Write your full article body in HTML format here...</p>"
          />
          {errors.content && <span className="text-xs text-red-500">{errors.content.message}</span>}
        </div>

        <div className="flex flex-col space-y-2 w-48">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Publishing Status</label>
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
            to="/admin/blogs"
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
            Save Blog Post
          </button>
        </div>
      </form>
    </div>
  );
};

export default BlogForm;
