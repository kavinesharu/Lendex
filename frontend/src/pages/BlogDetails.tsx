import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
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

export const BlogDetails: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        const response = await api.get<BlogPost>(`/blogs/${slug}`);
        setBlog(response.data);
        document.title = `${response.data.title} | Lendex USA`;
      } catch (err: any) {
        console.error('Error fetching blog details:', err);
        setError('Failed to load blog post details.');
      } finally {
        setLoading(false);
      }
    };
    if (slug) {
      fetchBlog();
    }
  }, [slug]);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Recent';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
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

  if (error || !blog) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <span className="material-symbols-outlined text-secondary text-5xl">warning</span>
        <p className="text-on-surface-variant font-semibold">{error || 'Blog post not found.'}</p>
        <Link to="/blog" className="text-secondary font-bold hover:underline">
          Back to Blog Feed
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn pb-stack-xl pt-28">
      {/* Blog Detail Main Layout */}
      <div className="max-w-container-max mx-auto px-margin-desktop grid grid-cols-1 lg:grid-cols-12 gap-gutter mt-6">
        
        {/* Left Post Content Column */}
        <article className="lg:col-span-8 text-left">
          {/* Back Button */}
          <Link to="/blog" className="inline-flex items-center gap-2 text-on-surface-variant hover:text-secondary font-bold text-label-md mb-6 uppercase tracking-wider">
            <span className="material-symbols-outlined text-sm">arrow_back</span> Back to Blog Feed
          </Link>

          {/* Featured Image */}
          {blog.featuredImage && (
            <div className="w-full h-[400px] rounded-xl overflow-hidden mb-8 border border-outline-variant/30 shadow-sm">
              <img src={blog.featuredImage} alt={blog.title} className="w-full h-full object-cover" />
            </div>
          )}

          {/* Header Info */}
          <div className="space-y-4 mb-8">
            <span className="text-secondary font-bold text-label-sm uppercase tracking-widest block">
              Strategic Advisory
            </span>
            <h1 className="font-headline-xl text-primary leading-tight text-4xl md:text-5xl">
              {blog.title}
            </h1>
            <div className="flex items-center gap-6 text-on-surface-variant text-label-sm pt-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-outline text-lg">calendar_month</span>
                <span>{formatDate(blog.publishedAt)}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-outline text-lg">schedule</span>
                <span>6 min read</span>
              </div>
            </div>
          </div>

          {/* Main rich text content */}
          <div 
            className="prose max-w-none text-on-surface-variant leading-relaxed text-body-lg space-y-6 border-t border-outline-variant/30 pt-8"
            dangerouslySetInnerHTML={{ __html: blog.content }}
          />

          {/* Mock Author Bio Card */}
          <div className="mt-stack-xl p-8 bg-surface-container-low rounded-xl flex flex-col md:flex-row gap-8 items-center md:items-start border border-outline-variant">
            <img 
              className="w-24 h-24 rounded-full object-cover shadow-md" 
              alt="Sarah Williams" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuC92QiumDzqBz8LzppJB-Z25U1d-vxgkkLjGMheMVFsvPaTgf2bnUAcgBfbJVizpzMcdwpeLlhZw6WDp8cRv98MiHLoobUhI5QJwdA1YwuC2r__njJqDvzzRUPE9C84WeRrFE7v_aPo4bHDBpl4SBCeiG5-JRqXa7xS_w4LCDR0pCX1Fq59YPFkkZKDl84jOaGpKGujCptO-j0PTT7iRAp02Y_gYISFHK7P22akqOcej6dwlT8k5vYHrYdElTBDtOtpIflzT4ygGLo" 
            />
            <div className="text-center md:text-left flex-1">
              <h4 className="font-headline-md text-headline-md text-primary mb-2">Sarah Williams</h4>
              <p className="font-label-md text-label-md text-secondary uppercase tracking-wider mb-4">Senior Financial Advisor</p>
              <p className="text-on-surface-variant text-sm mb-4">
                Sarah has over 15 years of experience in middle-market commercial lending. She specializes in helping high-growth startups bridge the gap between early-stage funding and institutional capital.
              </p>
            </div>
          </div>

          {/* Mock Comments */}
          <section className="mt-stack-xl">
            <h3 className="font-headline-md text-headline-md text-primary mb-6">Comments</h3>
            <div className="space-y-6">
              <div className="flex gap-4 items-start bg-white p-6 rounded-xl border border-outline-variant/30 shadow-sm">
                <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-outline">person</span>
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-primary">Mark Thompson</span>
                    <span className="text-xs text-outline">2 days ago</span>
                  </div>
                  <p className="text-on-surface-variant text-sm">
                    This was exactly what I needed. We are looking at a 504 loan for a new warehouse in Austin. The 10% down payment is the key factor for us.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </article>

        {/* Right Column: Sidebar (Sticky) */}
        <aside className="lg:col-span-4 text-left">
          <div className="sticky top-24 flex flex-col gap-stack-lg">
            {/* SideNavBar: TOC */}
            <nav className="bg-surface-container-low p-6 rounded-xl shadow-sm border border-outline-variant">
              <div className="flex items-center gap-3 mb-6">
                <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>
                  list_alt
                </span>
                <h4 className="font-bold text-primary">Table of Contents</h4>
              </div>
              <ul className="space-y-1">
                <li>
                  <a className="flex items-center gap-3 p-3 rounded-lg text-secondary font-bold bg-secondary-fixed dark:bg-secondary-container" href="#">
                    <span className="material-symbols-outlined text-sm">trending_up</span>
                    <span className="font-label-sm text-label-sm">Strategic Growth</span>
                  </a>
                </li>
                <li>
                  <a className="flex items-center gap-3 p-3 rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors" href="#">
                    <span className="material-symbols-outlined text-sm">account_balance</span>
                    <span className="font-label-sm text-label-sm">Tax Advisory</span>
                  </a>
                </li>
                <li>
                  <a className="flex items-center gap-3 p-3 rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors" href="#">
                    <span className="material-symbols-outlined text-sm">security</span>
                    <span className="font-label-sm text-label-sm">Risk Management</span>
                  </a>
                </li>
              </ul>
            </nav>

            {/* Newsletter widget */}
            <div className="bg-primary p-8 rounded-xl shadow-lg relative overflow-hidden">
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-secondary opacity-20 rounded-full blur-2xl"></div>
              <h4 className="font-headline-md text-headline-md text-white mb-2 relative z-10">Get the Intel</h4>
              <p className="text-primary-fixed-dim text-label-md mb-6 relative z-10">Bi-weekly financial insights delivered to your inbox.</p>
              <form className="space-y-4 relative z-10" onSubmit={(e) => e.preventDefault()}>
                <input className="w-full bg-white border-none rounded-lg p-3 text-label-md outline-none focus:ring-2 focus:ring-secondary" placeholder="work@company.com" type="email" />
                <button className="w-full bg-secondary text-on-primary py-3 rounded-lg font-bold hover:bg-opacity-90 transition-opacity uppercase tracking-widest text-label-sm">
                  Subscribe
                </button>
              </form>
            </div>

            {/* Consultation CTA */}
            <div className="bg-surface-container-lowest p-8 rounded-xl border-2 border-secondary shadow-sm">
              <span className="material-symbols-outlined text-secondary text-4xl mb-4">support_agent</span>
              <h4 className="font-bold text-primary mb-2">Need Direct Help?</h4>
              <p className="text-on-surface-variant text-body-md mb-6">Our advisors can help you determine the best SBA structure for your specific 2026 growth targets.</p>
              <Link to="/contact" className="block w-full text-center bg-primary text-on-primary py-3 rounded-lg font-bold hover:bg-primary-container transition-colors">
                Book Consultation
              </Link>
              <p className="text-center mt-4 text-label-sm text-outline font-medium">No obligation. 30-min call.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default BlogDetails;
