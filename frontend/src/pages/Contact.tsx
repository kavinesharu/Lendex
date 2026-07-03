import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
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

interface ContactFormInput {
  name: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
}

export const Contact: React.FC = () => {
  const [page, setPage] = useState<PageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormInput>();

  useEffect(() => {
    const fetchPage = async () => {
      try {
        const response = await api.get<PageData>('/pages/contact');
        setPage(response.data);
        if (response.data.metaTitle) {
          document.title = response.data.metaTitle;
        }
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc && response.data.metaDescription) {
          metaDesc.setAttribute('content', response.data.metaDescription);
        }
      } catch (err: any) {
        console.error('Error loading contact page:', err);
        setError('Failed to load page content.');
      } finally {
        setLoading(false);
      }
    };
    fetchPage();
  }, []);

  const onSubmit = async (data: ContactFormInput) => {
    setSubmitLoading(true);
    try {
      await api.post('/contact', {
        name: data.name,
        email: data.email,
        phone: data.phone,
        message: `[Interest: ${data.interest}] ${data.message}`,
      });
      setIsSubmitted(true);
      reset();
    } catch (err: any) {
      console.error('Error submitting form:', err);
      alert('Failed to submit request. Please try again.');
    } finally {
      setSubmitLoading(false);
    }
  };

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

  // Find sections
  const heroSection = page.sections.find((s) => s.type === 'hero');
  const detailsSection = page.sections.find((s) => s.type === 'image_text');

  // Contact details fallbacks
  const contactDetails = detailsSection?.settings || {
    email: 'contact@lendexusa.com',
    phone: '(555) 123-4567',
    hours: 'Mon-Fri, 9:00 AM - 6:00 PM EST',
    address: '180 Leveleand, Modesto CA',
  };

  return (
    <div className="animate-fadeIn pb-stack-xl">
      {/* 1. Hero */}
      {heroSection ? (
        <DynamicSection data={heroSection} />
      ) : (
        <section className="bg-surface pt-28 pb-12 text-left">
          <div className="max-w-container-max mx-auto px-margin-desktop">
            <h1 className="font-headline-xl text-headline-xl text-primary mb-4">Contact Lendex USA</h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant">
              Get expert guidance for SBA loans, franchise setup, and business growth solutions.
            </p>
          </div>
        </section>
      )}

      {/* 2. Main Content Grid */}
      <section className="max-w-container-max mx-auto px-margin-desktop grid grid-cols-1 md:grid-cols-12 gap-gutter mt-12">
        {/* Left Form */}
        <div className="md:col-span-7 bg-surface-container-lowest p-stack-lg rounded-xl shadow-[0px_4px_12px_rgba(0,0,0,0.05)] text-left">
          {isSubmitted ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4 text-center">
              <span className="material-symbols-outlined text-green-500 text-6xl">check_circle</span>
              <h3 className="text-2xl font-bold text-primary">Inquiry Submitted!</h3>
              <p className="text-on-surface-variant max-w-sm">
                Thank you for contacting Lendex USA. One of our financial structure specialists will review your submission and reply within 24 to 48 hours.
              </p>
              <button
                onClick={() => setIsSubmitted(false)}
                className="mt-4 px-6 py-2.5 bg-primary text-white font-bold rounded-lg hover:bg-opacity-95"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form className="space-y-stack-md" onSubmit={handleSubmit(onSubmit)}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-stack-md">
                <div className="flex flex-col space-y-2">
                  <label className="font-label-sm text-label-sm text-on-surface-variant px-1">Full Name</label>
                  <input
                    {...register('name', { required: 'Name is required' })}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md form-input-focus placeholder:text-outline"
                    placeholder="John Doe"
                    type="text"
                  />
                  {errors.name && <span className="text-xs text-red-500">{errors.name.message}</span>}
                </div>
                <div className="flex flex-col space-y-2">
                  <label className="font-label-sm text-label-sm text-on-surface-variant px-1">Email</label>
                  <input
                    {...register('email', {
                      required: 'Email is required',
                      pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' },
                    })}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md form-input-focus placeholder:text-outline"
                    placeholder="john@company.com"
                    type="email"
                  />
                  {errors.email && <span className="text-xs text-red-500">{errors.email.message}</span>}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-stack-md">
                <div className="flex flex-col space-y-2">
                  <label className="font-label-sm text-label-sm text-on-surface-variant px-1">Phone Number</label>
                  <input
                    {...register('phone')}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md form-input-focus placeholder:text-outline"
                    placeholder="(555) 000-0000"
                    type="tel"
                  />
                </div>
                <div className="flex flex-col space-y-2">
                  <label className="font-label-sm text-label-sm text-on-surface-variant px-1">Service Interest</label>
                  <select
                    {...register('interest', { required: 'Please select a service' })}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md form-input-focus"
                  >
                    <option value="">Select a service</option>
                    <option value="SBA Loan">SBA Loan</option>
                    <option value="Franchise">Franchise</option>
                    <option value="Membership Plan">Membership Plan</option>
                  </select>
                  {errors.interest && <span className="text-xs text-red-500">{errors.interest.message}</span>}
                </div>
              </div>
              <div className="flex flex-col space-y-2">
                <label className="font-label-sm text-label-sm text-on-surface-variant px-1">Message</label>
                <textarea
                  {...register('message', { required: 'Message is required' })}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md form-input-focus placeholder:text-outline"
                  placeholder="How can we help your business grow?"
                  rows={4}
                ></textarea>
                {errors.message && <span className="text-xs text-red-500">{errors.message.message}</span>}
              </div>
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="w-full md:w-auto px-10 py-4 bg-secondary text-white font-bold rounded-lg btn-primary-gradient shadow-md transition-all duration-200 active:scale-95 hover:opacity-90 flex items-center justify-center gap-2"
                >
                  {submitLoading && (
                    <span className="material-symbols-outlined text-sm animate-spin">sync</span>
                  )}
                  Request Consultation
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right Info Card & Calendar Widget */}
        <div className="md:col-span-5 space-y-stack-lg text-left">
          {/* Info Card */}
          <div className="bg-primary-container text-on-primary-container p-stack-lg rounded-xl space-y-6">
            <h3 className="font-headline-md text-headline-md text-white border-b border-on-primary-fixed-variant pb-4">
              Direct Channels
            </h3>
            <div className="space-y-4">
              <div className="flex items-start space-x-4">
                <div className="bg-white/10 p-2 rounded-lg">
                  <span className="material-symbols-outlined text-white">mail</span>
                </div>
                <div>
                  <p className="font-label-sm text-white/70">Email Us</p>
                  <p className="font-body-md font-semibold text-white">{contactDetails.email}</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="bg-white/10 p-2 rounded-lg">
                  <span className="material-symbols-outlined text-white">call</span>
                </div>
                <div>
                  <p className="font-label-sm text-white/70">Phone Support</p>
                  <p className="font-body-md font-semibold text-white">{contactDetails.phone}</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="bg-white/10 p-2 rounded-lg">
                  <span className="material-symbols-outlined text-white">schedule</span>
                </div>
                <div>
                  <p className="font-label-sm text-white/70">Business Hours</p>
                  <p className="font-body-md font-semibold text-white">{contactDetails.hours}</p>
                </div>
              </div>
            </div>
            <div className="bg-white/5 p-4 rounded-lg flex items-center space-x-3 mt-8">
              <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>
                verified
              </span>
              <p className="font-label-md italic">Institutional growth partner responding within 24–48 hours.</p>
            </div>
          </div>

          {/* Calendar Widget */}
          <div className="bg-white p-stack-md rounded-xl border border-outline-variant shadow-sm overflow-hidden">
            <div className="flex justify-between items-center mb-4 px-2">
              <h4 className="font-label-md text-primary font-bold">Schedule a Discovery Call</h4>
              <span className="material-symbols-outlined text-outline">calendar_month</span>
            </div>
            <div className="bg-surface-container-low rounded-lg p-4">
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-bold text-on-surface-variant uppercase">Available Slots: Oct 2024</span>
                <div className="flex space-x-2">
                  <span className="material-symbols-outlined text-xs cursor-pointer">chevron_left</span>
                  <span className="material-symbols-outlined text-xs cursor-pointer">chevron_right</span>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center mb-4">
                <div className="text-[10px] text-outline font-bold">M</div>
                <div className="text-[10px] text-outline font-bold">T</div>
                <div className="text-[10px] text-outline font-bold">W</div>
                <div className="text-[10px] text-outline font-bold">T</div>
                <div className="text-[10px] text-outline font-bold">F</div>
                <div className="text-[10px] text-outline font-bold opacity-40">S</div>
                <div className="text-[10px] text-outline font-bold opacity-40">S</div>
                <div className="p-2 text-xs hover:bg-secondary hover:text-white rounded cursor-pointer transition-colors">14</div>
                <div className="p-2 text-xs hover:bg-secondary hover:text-white rounded cursor-pointer transition-colors bg-secondary-container text-white font-bold">15</div>
                <div className="p-2 text-xs hover:bg-secondary hover:text-white rounded cursor-pointer transition-colors">16</div>
                <div className="p-2 text-xs hover:bg-secondary hover:text-white rounded cursor-pointer transition-colors">17</div>
                <div className="p-2 text-xs hover:bg-secondary hover:text-white rounded cursor-pointer transition-colors">18</div>
                <div className="p-2 text-xs opacity-20">19</div>
                <div className="p-2 text-xs opacity-20">20</div>
              </div>
              <button className="w-full py-2 bg-primary text-white font-bold text-xs rounded-md hover:bg-primary/90 transition-colors">
                View More Times
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Location Image Section */}
      <section className="max-w-container-max mx-auto px-margin-desktop mt-12 text-left">
        <div className="rounded-2xl overflow-hidden h-96 relative group shadow-xl">
          <div className="absolute inset-0 bg-primary/20 z-10 group-hover:bg-primary/10 transition-colors"></div>
          <div
            className="w-full h-full bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDfJwGdnTdSuGR7XLddQF2s9FyRfRWeFF4yR9w6vr86SFAn-yrvyI10gJl7bLmYaoXi8IKEPovcrxAdNmVkAFp2lAfoOquCL_LuVdLM92KCwMP-0PuUDjR5lwT80DBJdyoDpO4Q5wDspQ2TmIZyE7yOSCgoTm2QzVlPGB_9m0kaqLSt4Ucz5eS6p6Szkxf1RlLbD0dCG9W6PwZcg0hZNbEcxCEUKu9ttjRCoP7vUM2Bz5e65_bYXtQVzX0JDt2CgD41-gypp8R74JI')",
            }}
          ></div>
          <div className="absolute bottom-8 left-8 z-20 bg-white p-6 rounded-xl shadow-lg max-w-xs">
            <p className="font-label-sm text-secondary font-bold mb-1">HEADQUARTERS</p>
            <p className="font-headline-md text-primary mb-2">Modesto, California</p>
            <p className="font-body-md text-on-surface-variant">{contactDetails.address}</p>
          </div>
        </div>
      </section>

      {/* 4. Map Placeholder */}
      <section className="max-w-container-max mx-auto px-margin-desktop mt-12">
        <div className="w-full h-96 bg-surface-container-low rounded-2xl border border-outline-variant flex items-center justify-center relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: 'radial-gradient(#74777e 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          ></div>
          <div className="flex flex-col items-center space-y-4 z-10">
            <span className="material-symbols-outlined text-outline text-headline-xl">map</span>
            <p className="font-label-md text-on-surface-variant uppercase tracking-wider">
              Interactive Map ({contactDetails.address})
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
