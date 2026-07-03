import React, { useState, useEffect } from 'react';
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

export const Home: React.FC = () => {
  const [page, setPage] = useState<PageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPage = async () => {
      try {
        const response = await api.get<PageData>('/pages/home');
        setPage(response.data);
        if (response.data.metaTitle) {
          document.title = response.data.metaTitle;
        }
        // Set meta description
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc && response.data.metaDescription) {
          metaDesc.setAttribute('content', response.data.metaDescription);
        }
      } catch (err: any) {
        console.error('Error loading home page:', err);
        setError('Failed to load page content.');
      } finally {
        setLoading(false);
      }
    };
    fetchPage();
  }, []);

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

export default Home;
