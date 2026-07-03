import React, { useState, useEffect } from 'react';
import api from '../../api/api';

interface MediaItem {
  id: string;
  filename: string;
  url: string;
  type: string;
  createdAt: string;
}

export const MediaList: React.FC = () => {
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMedia = async () => {
    try {
      setLoading(true);
      const response = await api.get<MediaItem[]>('/media');
      setMediaList(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch media assets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('file', file);

    setUploadLoading(true);
    try {
      const response = await api.post<MediaItem>('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setMediaList([response.data, ...mediaList]);
      alert('File uploaded successfully!');
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to upload file.');
    } finally {
      setUploadLoading(false);
      // Reset input
      e.target.value = '';
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this file? This will remove the file from the disk.')) return;
    try {
      await api.delete(`/media/${id}`);
      setMediaList(mediaList.filter((m) => m.id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete media file');
    }
  };

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    alert('Image URL copied to clipboard!');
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Media Library</h1>
          <p className="text-slate-500 text-sm mt-1">Upload and copy links to images/files used inside your CMS Pages and Blogs</p>
        </div>
        <div className="relative">
          <label className="flex items-center gap-2 bg-secondary hover:bg-opacity-95 text-white font-bold px-6 py-3 rounded-lg text-sm tracking-wide shadow-sm cursor-pointer">
            {uploadLoading ? (
              <>
                <span className="material-symbols-outlined animate-spin text-sm">sync</span>
                Uploading File...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-sm font-bold">cloud_upload</span>
                Upload Image / Video
              </>
            )}
            <input
              type="file"
              onChange={handleFileUpload}
              disabled={uploadLoading}
              className="hidden"
              accept="image/*,video/*"
            />
          </label>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
          <span className="material-symbols-outlined">warning</span>
          <span>{error}</span>
        </div>
      )}

      {/* Gallery Grid */}
      {mediaList.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-400">
          <span className="material-symbols-outlined text-5xl mb-2">image_not_supported</span>
          <p className="font-semibold">No media items uploaded yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {mediaList.map((media) => (
            <div
              key={media.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm group hover:border-secondary transition-all"
            >
              <div className="h-44 relative bg-slate-900 flex items-center justify-center overflow-hidden">
                {media.type.startsWith('image/') ? (
                  <img
                    src={media.url}
                    alt={media.filename}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                ) : (
                  <span className="material-symbols-outlined text-white text-5xl">video_file</span>
                )}
                {/* Actions overlay */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-all duration-200">
                  <button
                    onClick={() => copyToClipboard(media.url)}
                    className="p-2 bg-white text-slate-800 rounded-lg shadow hover:bg-slate-100 flex items-center justify-center"
                    title="Copy URL to Clipboard"
                  >
                    <span className="material-symbols-outlined text-sm font-bold">content_copy</span>
                  </button>
                  <button
                    onClick={() => handleDelete(media.id)}
                    className="p-2 bg-white text-red-600 rounded-lg shadow hover:bg-red-50 flex items-center justify-center"
                    title="Delete Asset"
                  >
                    <span className="material-symbols-outlined text-sm font-bold">delete</span>
                  </button>
                </div>
              </div>
              <div className="p-3 border-t border-slate-150">
                <p className="font-bold text-xs truncate text-slate-800" title={media.filename}>
                  {media.filename}
                </p>
                <button
                  onClick={() => copyToClipboard(media.url)}
                  className="text-secondary hover:underline text-[10px] font-bold mt-1 inline-flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[12px]">link</span> Copy Link
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MediaList;
