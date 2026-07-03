import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featuredImage: string | null;
  status: string;
  publishedAt: string | null;
  createdAt: string;
}

export const Blog: React.FC = () => {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await api.get<BlogPost[]>('/blogs');
        setBlogs(response.data);
        document.title = 'Insights & Articles | Lendex USA';
      } catch (err: any) {
        console.error('Error fetching blogs:', err);
        setError('Failed to load blog posts.');
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  const filteredBlogs = blogs.filter((blog) => {
    const titleMatch = blog.title.toLowerCase().includes(searchQuery.toLowerCase());
    const excerptMatch = blog.excerpt?.toLowerCase().includes(searchQuery.toLowerCase()) || false;
    return titleMatch || excerptMatch;
  });

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Recent';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <span className="material-symbols-outlined text-primary text-5xl animate-spin">sync</span>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn pb-stack-xl pt-28">
      {/* Blog Hero */}
      <section className="max-w-container-max mx-auto px-margin-desktop py-stack-md text-left">
        <div className="max-w-3xl">
          <span className="inline-block py-1 px-3 bg-primary-container text-on-primary-container rounded-full text-label-sm font-label-sm mb-4">
            Institutional Growth • Market Expertise
          </span>
          <h1 className="font-headline-xl text-headline-xl text-primary mb-4">Lendex USA Insights</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
            Market analysis, SBA loan strategies, and checklists from our underwriting and setup consulting teams.
          </p>
        </div>
      </section>

      {/* Blog Content Layout */}
      <div className="max-w-container-max mx-auto px-margin-desktop grid grid-cols-1 lg:grid-cols-12 gap-gutter mt-12">
        {/* Left List */}
        <main className="lg:col-span-8 space-y-gutter text-left">
          {error ? (
            <div className="p-8 text-center text-red-500 bg-red-50 rounded-xl">
              <p>{error}</p>
            </div>
          ) : filteredBlogs.length === 0 ? (
            <div className="p-12 text-center text-on-surface-variant bg-surface-container-low rounded-xl">
              <span className="material-symbols-outlined text-4xl mb-2 text-outline">search_off</span>
              <p className="font-semibold">No blog posts found matching your criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {filteredBlogs.map((blog) => (
                <article
                  key={blog.id}
                  className="bg-white rounded-lg border border-outline-variant/30 shadow-sm hover:shadow-[0_20px_50px_rgba(0,15,34,0.06)] overflow-hidden flex flex-col transition-all duration-300 group"
                >
                  <Link to={`/blog/${blog.slug}`} className="h-48 block overflow-hidden relative">
                    {blog.featuredImage ? (
                      <img
                        src={blog.featuredImage}
                        alt={blog.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-primary-container flex items-center justify-center text-white">
                        <span className="material-symbols-outlined text-4xl">article</span>
                      </div>
                    )}
                  </Link>
                  <div className="p-6 flex flex-col flex-grow">
                    <span className="text-secondary font-bold font-label-sm text-label-sm mb-2 uppercase">
                      Growth Strategies
                    </span>
                    <Link to={`/blog/${blog.slug}`} className="block">
                      <h3 className="font-headline-md text-headline-md text-primary mb-2 line-clamp-2 hover:text-secondary transition-colors">
                        {blog.title}
                      </h3>
                    </Link>
                    <p className="font-body-md text-body-md text-on-surface-variant mb-4 flex-grow line-clamp-3">
                      {blog.excerpt || 'Read the latest updates and strategies.'}
                    </p>
                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-surface-variant text-on-surface-variant font-label-sm text-label-sm">
                      <span>{formatDate(blog.publishedAt)}</span>
                      <span>5 min read</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>

        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-gutter text-left">
          {/* Search widget */}
          <div className="bg-white p-6 rounded-lg border border-outline-variant/30 shadow-sm">
            <h4 className="font-headline-md text-headline-md text-primary mb-4">Search</h4>
            <div className="relative">
              <input
                className="w-full border border-outline-variant rounded-lg p-3 pl-10 focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                placeholder="Keywords..."
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">
                search
              </span>
            </div>
          </div>

          {/* Categories widget */}
          <div className="bg-white p-6 rounded-lg border border-outline-variant/30 shadow-sm">
            <h4 className="font-headline-md text-headline-md text-primary mb-4">Categories</h4>
            <ul className="space-y-3">
              <li>
                <button
                  onClick={() => setSearchQuery('')}
                  className="flex justify-between items-center w-full text-on-surface-variant hover:text-secondary transition-colors text-left"
                >
                  <span className="font-body-md text-body-md">All Topics</span>
                  <span className="bg-surface-container-high px-2 py-0.5 rounded text-label-sm">
                    {blogs.length}
                  </span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => setSearchQuery('SBA')}
                  className="flex justify-between items-center w-full text-on-surface-variant hover:text-secondary transition-colors text-left"
                >
                  <span className="font-body-md text-body-md">SBA Loans</span>
                  <span className="bg-surface-container-high px-2 py-0.5 rounded text-label-sm">1</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => setSearchQuery('Franchise')}
                  className="flex justify-between items-center w-full text-on-surface-variant hover:text-secondary transition-colors text-left"
                >
                  <span className="font-body-md text-body-md">Franchise Business</span>
                  <span className="bg-surface-container-high px-2 py-0.5 rounded text-label-sm">1</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter card */}
          <div className="bg-primary text-on-primary p-6 rounded-lg shadow-sm">
            <h4 className="font-headline-md text-headline-md mb-2">Weekly Briefing</h4>
            <p className="font-body-md text-body-md text-on-primary-container mb-6">
              The latest market trends and funding tips delivered to your inbox.
            </p>
            <input
              className="w-full bg-primary-container border-none rounded-lg p-3 text-white placeholder-on-primary-fixed-variant mb-3 focus:ring-2 focus:ring-secondary outline-none"
              placeholder="email@business.com"
              type="email"
            />
            <button className="w-full bg-secondary text-white font-bold py-3 rounded-lg hover:shadow-lg transition-all active:scale-95">
              Subscribe
            </button>
          </div>
        </aside>
      </div>

      {/* Pre-footer consultation callout */}
      <section className="max-w-container-max mx-auto px-margin-desktop mt-16 border border-surface-variant bg-white rounded-2xl">
        <div className="p-8 md:p-16 flex flex-col md:flex-row items-center justify-between gap-gutter text-center md:text-left">
          <div className="md:w-2/3">
            <h2 className="font-headline-lg text-headline-lg text-primary mb-4">Ready to fuel your next big move?</h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant mb-0">
              Need help with funding or franchise setup? Our advisors are ready to help you navigate the path with expert precision.
            </p>
          </div>
          <div className="md:w-1/3 flex justify-center md:justify-end">
            <Link
              to="/contact"
              className="bg-secondary text-white px-8 py-4 rounded-lg font-headline-md text-headline-md font-bold shadow-lg hover:shadow-2xl transition-all active:scale-95 whitespace-nowrap"
            >
              Book a Free Consultation
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Blog;
