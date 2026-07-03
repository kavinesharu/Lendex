import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/api';
import DynamicSection, { type SectionData } from '../components/DynamicSection';

interface PageData {
  id: string;
  title: string;
  slug: string;
  metaTitle: string | null;
  metaDescription: string | null;
  sections: SectionData[];
}

export const DynamicPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [page, setPage] = useState<PageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPage = async () => {
      if (!slug) return;
      setLoading(true);
      setError(null);
      try {
        const response = await api.get<PageData>(`/pages/${slug}`);
        setPage(response.data);
        if (response.data.metaTitle) {
          document.title = response.data.metaTitle;
        } else if (response.data.title) {
          document.title = `${response.data.title} | Lendex USA`;
        }
        
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc && response.data.metaDescription) {
          metaDesc.setAttribute('content', response.data.metaDescription);
        }
      } catch (err: any) {
        console.error(`Error loading dynamic page (${slug}):`, err);
        setError('Page not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchPage();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <span className="material-symbols-outlined text-primary text-5xl animate-spin">sync</span>
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <span className="material-symbols-outlined text-secondary text-5xl">warning</span>
        <p className="text-on-surface-variant font-semibold">{error || 'Page not found.'}</p>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn">
      {page.sections.map((section) => (
        <DynamicSection key={section.id} data={section} />
      ))}
    </div>
  );
};

export default DynamicPage;
