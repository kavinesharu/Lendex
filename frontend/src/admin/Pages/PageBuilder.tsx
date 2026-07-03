import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/api';

interface Section {
  id: string;
  type: string;
  title: string | null;
  subtitle: string | null;
  content: string | null;
  image: string | null;
  buttonText: string | null;
  buttonUrl: string | null;
  sortOrder: number;
  settings: any;
}

interface PageData {
  id: string;
  title: string;
  slug: string;
  metaTitle: string | null;
  metaDescription: string | null;
  sections: Section[];
}

export const PageBuilder: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [page, setPage] = useState<PageData | null>(null);
  const [selectedSection, setSelectedSection] = useState<Section | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form states for selected section editing
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [content, setContent] = useState('');
  const [image, setImage] = useState('');
  const [buttonText, setButtonText] = useState('');
  const [buttonUrl, setButtonUrl] = useState('');
  const [settingsJson, setSettingsJson] = useState('{}');
  const [sectionType, setSectionType] = useState('text_block');

  // Interactive styling states
  const [align, setAlign] = useState('left');
  const [padding, setPadding] = useState('medium');
  const [width, setWidth] = useState('normal');
  const [theme, setTheme] = useState('white');
  const [layout, setLayout] = useState('left');

  const [uploadLoading, setUploadLoading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('file', file);

    setUploadLoading(true);
    try {
      const response = await api.post<any>('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setImage(response.data.url);
      alert('Image uploaded and set successfully!');
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to upload image.');
    } finally {
      setUploadLoading(false);
      e.target.value = '';
    }
  };

  const fetchPageDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get<any>(`/pages`);
      const matchedPage = response.data.find((p: any) => p.id === id);
      if (matchedPage) {
        // Fetch detailed page with sections (by requesting by slug)
        const slugResponse = await api.get<PageData>(`/pages/${matchedPage.slug}`);
        setPage(slugResponse.data);
        if (slugResponse.data.sections.length > 0) {
          selectSection(slugResponse.data.sections[0]);
        } else {
          setSelectedSection(null);
        }
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load page structures.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPageDetails();
  }, [id]);

  const selectSection = (sec: Section) => {
    setSelectedSection(sec);
    setTitle(sec.title || '');
    setSubtitle(sec.subtitle || '');
    setContent(sec.content || '');
    setImage(sec.image || '');
    setButtonText(sec.buttonText || '');
    setButtonUrl(sec.buttonUrl || '');
    setSettingsJson(JSON.stringify(sec.settings || {}, null, 2));
    setSectionType(sec.type);

    // Sync visual dropdown fields
    const s = sec.settings || {};
    setAlign(s.align || 'left');
    setPadding(s.padding || 'medium');
    setWidth(s.width || 'normal');
    setTheme(s.theme || 'white');
    setLayout(s.layout || s.imagePosition || 'left');
  };

  const handleAddSection = async () => {
    if (!page) return;
    try {
      const lastOrder = page.sections.length > 0 
        ? Math.max(...page.sections.map(s => s.sortOrder)) 
        : 0;

      const response = await api.post<Section>(`/pages/${page.id}/sections`, {
        type: 'text_block',
        title: 'New Section Title',
        subtitle: 'Sub-headline',
        content: 'Edit section description content here.',
        sortOrder: lastOrder + 1,
        settings: {},
      });

      const updatedSections = [...page.sections, response.data].sort((a, b) => a.sortOrder - b.sortOrder);
      setPage({ ...page, sections: updatedSections });
      selectSection(response.data);
    } catch (err) {
      console.error(err);
      alert('Failed to add section');
    }
  };

  const handleDeleteSection = async (secId: string) => {
    if (!window.confirm('Are you sure you want to delete this section?')) return;
    try {
      await api.delete(`/pages/sections/${secId}`);
      const updated = page!.sections.filter((s) => s.id !== secId);
      setPage({ ...page!, sections: updated });
      if (selectedSection?.id === secId) {
        if (updated.length > 0) {
          selectSection(updated[0]);
        } else {
          setSelectedSection(null);
        }
      }
    } catch (err) {
      console.error(err);
      alert('Failed to delete section');
    }
  };

  const handleUpdateSection = async () => {
    if (!selectedSection || !page) return;
    setSaveLoading(true);
    try {
      let parsedSettings: any = {};
      try {
        parsedSettings = JSON.parse(settingsJson);
      } catch (e) {
        alert('Invalid Settings JSON. Please check syntax.');
        setSaveLoading(false);
        return;
      }

      // Merge visual style selections into the settings payload
      const finalSettings = {
        ...parsedSettings,
        align,
        padding,
        width,
        theme,
        layout,
      };

      const response = await api.put<Section>(`/pages/sections/${selectedSection.id}`, {
        type: sectionType,
        title,
        subtitle,
        content,
        image,
        buttonText,
        buttonUrl,
        settings: finalSettings,
      });

      const updated = page.sections.map((s) => (s.id === selectedSection.id ? response.data : s));
      setPage({ ...page, sections: updated });
      
      // Re-trigger selectSection to reload the merged values
      selectSection(response.data);
      alert('Section updated successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to save section changes.');
    } finally {
      setSaveLoading(false);
    }
  };

  const moveSection = async (index: number, direction: 'up' | 'down') => {
    if (!page) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= page.sections.length) return;

    const sectionsCopy = [...page.sections];
    const temp = sectionsCopy[index];
    sectionsCopy[index] = sectionsCopy[targetIndex];
    sectionsCopy[targetIndex] = temp;

    // Local swap of sortOrders
    const order1 = sectionsCopy[index].sortOrder;
    const order2 = sectionsCopy[targetIndex].sortOrder;
    sectionsCopy[index].sortOrder = order2;
    sectionsCopy[targetIndex].sortOrder = order1;

    try {
      // Send updates to backend
      await Promise.all([
        api.put(`/pages/sections/${sectionsCopy[index].id}`, { sortOrder: order2 }),
        api.put(`/pages/sections/${sectionsCopy[targetIndex].id}`, { sortOrder: order1 }),
      ]);
      
      const sorted = sectionsCopy.sort((a, b) => a.sortOrder - b.sortOrder);
      setPage({ ...page, sections: sorted });
    } catch (err) {
      console.error(err);
      alert('Failed to update sections sorting order');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <span className="material-symbols-outlined text-primary text-5xl animate-spin">sync</span>
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
        <span className="material-symbols-outlined">warning</span>
        <span>{error || 'Page not found.'}</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left animate-fadeIn">
      {/* Page Header */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-200">
        <div>
          <Link to="/admin/pages" className="inline-flex items-center gap-1 text-slate-500 hover:text-primary text-xs uppercase tracking-wider font-semibold mb-2">
            <span className="material-symbols-outlined text-sm">arrow_back</span> Back to Pages
          </Link>
          <h1 className="text-3xl font-extrabold text-slate-900">Page Layout Builder: {page.title}</h1>
          <p className="text-slate-500 text-sm">
            Slug: <span className="font-mono bg-slate-100 px-1 py-0.5 rounded text-secondary">/{page.slug === 'home' ? '' : page.slug}</span>
          </p>
        </div>
        <button
          onClick={handleAddSection}
          className="flex items-center gap-2 bg-secondary text-white font-bold px-5 py-2.5 rounded-lg text-sm"
        >
          <span className="material-symbols-outlined text-sm font-bold">add</span> Add Section
        </button>
      </div>

      {/* Main Grid: Left list, Right Form editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left column: sections list & ordering */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4 h-fit">
          <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3">Page Sections</h3>
          
          {page.sections.length === 0 ? (
            <p className="text-slate-400 text-sm py-6 text-center">No sections on this page. Click Add Section to start.</p>
          ) : (
            <div className="space-y-2">
              {page.sections.map((sec, idx) => (
                <div
                  key={sec.id}
                  onClick={() => selectSection(sec)}
                  className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                    selectedSection?.id === sec.id
                      ? 'border-secondary bg-red-50/30 shadow-sm'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] uppercase font-bold px-2 py-1 rounded bg-slate-200 text-slate-700 font-mono">
                      {sec.type}
                    </span>
                    <span className="font-bold text-sm text-slate-800 truncate max-w-[150px]">
                      {sec.title || 'Untitled Section'}
                    </span>
                  </div>
                  
                  {/* Ordering arrows */}
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => moveSection(idx, 'up')}
                      disabled={idx === 0}
                      className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded"
                    >
                      <span className="material-symbols-outlined text-sm font-bold">arrow_upward</span>
                    </button>
                    <button
                      onClick={() => moveSection(idx, 'down')}
                      disabled={idx === page.sections.length - 1}
                      className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded"
                    >
                      <span className="material-symbols-outlined text-sm font-bold">arrow_downward</span>
                    </button>
                    <button
                      onClick={() => handleDeleteSection(sec.id)}
                      className="p-1 hover:bg-white text-red-500 hover:text-red-700 rounded ml-2"
                    >
                      <span className="material-symbols-outlined text-sm font-bold">delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right column: section details editor form */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          {selectedSection ? (
            <div className="space-y-5">
              <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3">
                Edit Section Settings
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Section Type</label>
                  <select
                    value={sectionType}
                    onChange={(e) => setSectionType(e.target.value)}
                    className="border border-slate-350 rounded-lg p-2.5 text-sm bg-white"
                  >
                    <option value="hero">hero</option>
                    <option value="features">features</option>
                    <option value="image_text">image_text</option>
                    <option value="steps">steps</option>
                    <option value="cards">cards</option>
                    <option value="cta">cta</option>
                    <option value="text_block">text_block</option>
                  </select>
                </div>
                <div className="flex flex-col space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Section ID</label>
                  <input
                    type="text"
                    disabled
                    value={selectedSection.id}
                    className="border border-slate-200 rounded-lg p-2.5 text-sm bg-slate-50 text-slate-400 font-mono"
                  />
                </div>
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Title Heading</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-secondary"
                  placeholder="e.g. Core Features"
                />
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Subtitle Tag</label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-secondary"
                  placeholder="e.g. Engineered Success"
                />
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Content Description</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={4}
                  className="border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-secondary"
                  placeholder="Insert section description or details markdown content here."
                />
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Featured Image</label>
                <div className="flex items-center gap-4">
                  {image && (
                    <div className="w-16 h-16 rounded border border-slate-200 overflow-hidden bg-slate-100 flex-shrink-0">
                      <img src={image} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="flex-grow flex items-center gap-2">
                    <input
                      type="text"
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      className="border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-secondary font-mono flex-grow"
                      placeholder="https://... or upload image"
                    />
                    <label className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-secondary text-white font-bold rounded-lg text-sm cursor-pointer hover:bg-opacity-95 shadow-sm transition-all whitespace-nowrap">
                      {uploadLoading ? (
                        <>
                          <span className="material-symbols-outlined animate-spin text-sm">sync</span>
                          Uploading...
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-sm">cloud_upload</span>
                          Upload
                        </>
                      )}
                      <input
                        type="file"
                        onChange={handleImageUpload}
                        disabled={uploadLoading}
                        className="hidden"
                        accept="image/*"
                      />
                    </label>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400">Upload a new image file directly, or paste/edit any media URL here.</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Button Text</label>
                  <input
                    type="text"
                    value={buttonText}
                    onChange={(e) => setButtonText(e.target.value)}
                    className="border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-secondary"
                    placeholder="e.g. Book Session"
                  />
                </div>
                <div className="flex flex-col space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Button Target URL</label>
                  <input
                    type="text"
                    value={buttonUrl}
                    onChange={(e) => setButtonUrl(e.target.value)}
                    className="border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-secondary font-mono"
                    placeholder="e.g. /contact"
                  />
                </div>
              </div>

              {/* Styling & Layout Settings Controls */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">Styling & Layout Settings</h4>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {/* Theme Select */}
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Section Background</label>
                    <select
                      value={theme}
                      onChange={(e) => setTheme(e.target.value)}
                      className="border border-slate-300 rounded-lg p-2 text-xs bg-white"
                    >
                      <option value="white">White</option>
                      <option value="gray">Light Gray</option>
                      <option value="dark">Dark Blue</option>
                      <option value="accent">Accent Red</option>
                    </select>
                  </div>

                  {/* Padding Select */}
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Vertical Padding</label>
                    <select
                      value={padding}
                      onChange={(e) => setPadding(e.target.value)}
                      className="border border-slate-300 rounded-lg p-2 text-xs bg-white"
                    >
                      <option value="none">None (0px)</option>
                      <option value="small">Small (32px)</option>
                      <option value="medium">Medium (64px)</option>
                      <option value="large">Large (96px)</option>
                    </select>
                  </div>

                  {/* Alignment Select */}
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Text Alignment</label>
                    <select
                      value={align}
                      onChange={(e) => setAlign(e.target.value)}
                      className="border border-slate-300 rounded-lg p-2 text-xs bg-white"
                    >
                      <option value="left">Left</option>
                      <option value="center">Center</option>
                      <option value="right">Right</option>
                    </select>
                  </div>

                  {/* Width Select */}
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Container Width</label>
                    <select
                      value={width}
                      onChange={(e) => setWidth(e.target.value)}
                      className="border border-slate-300 rounded-lg p-2 text-xs bg-white"
                    >
                      <option value="narrow">Narrow (3xl)</option>
                      <option value="medium-width">Medium (5xl)</option>
                      <option value="normal">Normal (Default)</option>
                      <option value="full">Full Screen</option>
                    </select>
                  </div>

                  {/* Image Layout Select */}
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Image Alignment</label>
                    <select
                      value={layout}
                      onChange={(e) => setLayout(e.target.value)}
                      className="border border-slate-300 rounded-lg p-2 text-xs bg-white"
                    >
                      <option value="left">Image Left</option>
                      <option value="right">Image Right</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex flex-col space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-500 uppercase">Settings JSON Block</label>
                  <span className="text-[10px] text-slate-400 font-mono">Format: {"{ ... }"}</span>
                </div>
                <textarea
                  value={settingsJson}
                  onChange={(e) => setSettingsJson(e.target.value)}
                  rows={8}
                  className="border border-slate-300 rounded-lg p-3 text-xs outline-none focus:border-secondary font-mono bg-slate-950 text-emerald-400"
                  placeholder='{ "cards": [] }'
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                <button
                  onClick={handleUpdateSection}
                  disabled={saveLoading}
                  className="px-6 py-2.5 bg-secondary text-white font-bold rounded-lg text-sm shadow hover:bg-opacity-95 flex items-center gap-2"
                >
                  {saveLoading && <span className="material-symbols-outlined animate-spin text-sm">sync</span>}
                  Save Section Details
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <span className="material-symbols-outlined text-5xl mb-2">dashboard_customize</span>
              <p className="font-semibold">Select a section from the left side panel to edit its settings.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default PageBuilder;
