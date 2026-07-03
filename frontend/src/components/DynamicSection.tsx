import React from 'react';
import { Link } from 'react-router-dom';

export interface SectionData {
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

export const DynamicSection: React.FC<{ data: SectionData }> = ({ data }) => {
  const { type, title, subtitle, content, image, buttonText, buttonUrl, settings = {} } = data;

  // Parse general layout properties from settings
  const alignClass = settings.align === 'center' ? 'text-center' : settings.align === 'right' ? 'text-right' : 'text-left';
  
  // Padding mapping
  let paddingClass = 'py-stack-xl'; // default
  if (settings.padding === 'none') paddingClass = 'py-0';
  else if (settings.padding === 'small') paddingClass = 'py-8';
  else if (settings.padding === 'medium') paddingClass = 'py-16';
  else if (settings.padding === 'large') paddingClass = 'py-24';
  
  // Width mapping
  let widthClass = 'max-w-container-max'; // default
  if (settings.width === 'narrow') widthClass = 'max-w-3xl';
  else if (settings.width === 'normal') widthClass = 'max-w-container-max';
  else if (settings.width === 'full') widthClass = 'max-w-none';
  else if (settings.width === 'medium-width') widthClass = 'max-w-5xl';
  
  // Theme/Background mapping
  let themeClass = 'bg-surface'; // default
  if (settings.theme === 'white') themeClass = 'bg-white';
  else if (settings.theme === 'gray' || settings.theme === 'light-gray') themeClass = 'bg-surface-container-low';
  else if (settings.theme === 'dark') themeClass = 'bg-primary text-white';
  else if (settings.theme === 'accent') themeClass = 'bg-primary-container text-on-primary-container';

  // 1. HERO SECTION
  if (type === 'hero') {
    // If it is the Home Hero (contains secondary button or videoUrl or metrics in settings)
    const isHomeHero = settings.metricNumber || settings.secondaryButtonText;

    if (isHomeHero) {
      return (
        <section className="relative min-h-[90vh] flex flex-col justify-center overflow-hidden bg-primary pt-20">
          <div className="absolute inset-0 z-0">
            <div className="absolute inset-0 bg-primary/60 z-10"></div>
            {settings.videoUrl ? (
              <video autoPlay className="w-full h-full object-cover" loop muted>
                <source src={settings.videoUrl} type="video/mp4" />
              </video>
            ) : image ? (
              <img src={image} alt="Background" className="w-full h-full object-cover" />
            ) : null}
          </div>
          <div className="absolute inset-0 grid-pattern opacity-10 z-0"></div>
          <div className="relative z-20 w-full max-w-container-max mx-auto px-margin-desktop pt-10 pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div className={`space-y-stack-lg text-left ${settings.layout === 'left' || settings.imagePosition === 'left' ? 'lg:order-2' : 'lg:order-1'}`}>
                {subtitle && (
                  <div className="inline-flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-1.5 rounded text-white text-label-sm uppercase tracking-widest font-semibold backdrop-blur-sm">
                    <span className="w-2 h-2 bg-secondary animate-pulse rounded-full"></span>
                    {subtitle}
                  </div>
                )}
                <div className="space-y-6">
                  {title && (
                    <h1 className="font-headline-xl text-6xl text-white leading-[1.1] text-balance">
                      {title.includes('Business Funding') ? (
                        <>
                          {title.split('Business Funding')[0]}
                          <span className="text-secondary">Business Funding</span>
                          {title.split('Business Funding')[1]}
                        </>
                      ) : (
                        title
                      )}
                    </h1>
                  )}
                  {content && (
                    <p className="font-body-lg text-body-lg text-on-primary-container/80 max-w-xl border-l-2 border-secondary/50 pl-6 py-2">
                      {content}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-4 pt-6">
                    {buttonText && buttonUrl && (
                      <Link
                        to={buttonUrl}
                        className="bg-secondary text-on-secondary px-10 py-4 rounded font-bold text-label-md uppercase tracking-widest hover:bg-secondary/90 transition-all min-w-[240px] text-center"
                      >
                        {buttonText}
                      </Link>
                    )}
                    {settings.secondaryButtonText && settings.secondaryButtonUrl && (
                      <Link
                        to={settings.secondaryButtonUrl}
                        className="group flex items-center justify-center gap-3 text-white border border-white/30 px-10 py-4 rounded font-bold text-label-md tracking-widest hover:border-white transition-all min-w-[240px]"
                      >
                        {settings.secondaryButtonText}
                        <span className="material-symbols-outlined group-hover:translate-x-2 transition-transform">
                          arrow_right_alt
                        </span>
                      </Link>
                    )}
                  </div>
                  <div className="flex items-center gap-3 pt-12">
                    <div className="h-[2px] w-12 bg-secondary rounded-full"></div>
                    <div className="h-[2px] w-8 bg-white/20 rounded-full"></div>
                    <div className="h-[2px] w-8 bg-white/20 rounded-full"></div>
                  </div>
                </div>
              </div>
              <div className={`relative flex items-center justify-center ${settings.layout === 'left' || settings.imagePosition === 'left' ? 'lg:order-1' : 'lg:order-2'}`}>
                <div className="relative z-10 tech-border p-2 bg-white/5 backdrop-blur-sm w-full transition-all duration-700 ease-out opacity-100 translate-y-0">
                  {image && (
                    <img
                      alt="Office Interior"
                      className="w-full h-[550px] object-cover grayscale contrast-125"
                      src={image}
                    />
                  )}
                  <button className="absolute inset-0 m-auto w-24 h-24 bg-secondary/90 rounded-full flex items-center justify-center text-white hover:scale-110 transition-transform shadow-2xl z-30">
                    <span className="material-symbols-outlined text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                      play_arrow
                    </span>
                  </button>
                  {settings.metricNumber && (
                    <div className="absolute -bottom-10 -left-10 glass-card p-8 shadow-2xl border-l-4 border-l-secondary w-72 z-20 text-left">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-secondary material-symbols-outlined text-4xl">analytics</span>
                        <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
                          Live Metrics
                        </span>
                      </div>
                      <p className="text-primary font-bold text-4xl tracking-tighter">{settings.metricNumber}</p>
                      <p className="text-on-surface-variant text-label-sm font-medium mt-1">
                        {settings.metricLabel}
                      </p>
                      <div className="mt-4 h-1 bg-surface-container rounded-full overflow-hidden">
                        <div className="h-full bg-secondary w-3/4"></div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="absolute -top-10 -right-10 w-32 h-32 border-t-2 border-r-2 border-secondary/30"></div>
              </div>
            </div>
          </div>
        </section>
      );
    }

    // Default Hero for Inner Pages
    return (
      <section className={`relative overflow-hidden pt-28 ${paddingClass} ${themeClass} ${alignClass}`}>
        <div className="absolute inset-0 hero-pattern z-0"></div>
        <div className={`${widthClass} mx-auto px-margin-desktop relative z-10`}>
          <div className="max-w-3xl">
            {subtitle && (
              <span className="inline-block py-1 px-3 bg-primary-container text-on-primary-container rounded-full text-label-sm font-label-sm mb-stack-md">
                {subtitle}
              </span>
            )}
            {title && <h1 className={`font-headline-xl text-headline-xl mb-stack-md ${themeClass.includes('text-white') ? 'text-white' : 'text-primary'}`}>{title}</h1>}
            {content && <p className={`font-body-lg text-body-lg leading-relaxed ${themeClass.includes('text-white') ? 'text-white/80' : 'text-on-surface-variant'}`}>{content}</p>}
            {buttonText && buttonUrl && (
              <Link
                to={buttonUrl}
                className="mt-6 inline-block bg-secondary text-white px-8 py-3 rounded-lg font-bold hover:bg-secondary/90 transition-all shadow-md"
              >
                {buttonText}
              </Link>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 2. FEATURES / CARDS GRID / BULLET LISTS SECTION
  if (type === 'features') {
    // Check template: cards array (Services Preview on Home)
    if (settings.cards) {
      return (
        <section className={`relative ${paddingClass} ${themeClass} ${alignClass}`}>
          <div className={`${widthClass} mx-auto px-margin-desktop`}>
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-stack-xl gap-6">
              <div>
                {subtitle && (
                  <span className="text-secondary font-bold text-label-sm uppercase tracking-[0.3em] mb-4 block">
                    {subtitle}
                  </span>
                )}
                {title && <h2 className={`font-headline-lg text-headline-lg ${themeClass.includes('text-white') ? 'text-white' : 'text-primary'}`}>{title}</h2>}
              </div>
              {content && <p className={`max-w-md text-body-md ${themeClass.includes('text-white') ? 'text-white/70' : 'text-on-surface-variant'}`}>{content}</p>}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
              {settings.cards.map((card: any, idx: number) => (
                <div
                  key={idx}
                  className="group relative bg-white border border-outline-variant/30 p-10 hover:shadow-[0_20px_50px_rgba(0,15,34,0.1)] transition-all duration-500 overflow-hidden rounded-lg"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-surface-container -mr-12 -mt-12 rounded-full group-hover:bg-secondary/10 transition-colors"></div>
                  <div className="relative z-10">
                    <div className="w-16 h-16 border border-secondary/20 flex items-center justify-center mb-8 text-secondary group-hover:bg-secondary group-hover:text-white transition-all rounded">
                      <span className="material-symbols-outlined text-3xl">{card.icon || 'star'}</span>
                    </div>
                    <h3 className="font-headline-md text-headline-md text-primary mb-4 group-hover:text-secondary transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-on-surface-variant mb-8 text-body-md leading-relaxed">{card.description}</p>
                    <Link
                      className="text-primary font-bold text-label-md inline-flex items-center gap-2 uppercase tracking-widest hover:gap-4 transition-all"
                      to={card.linkUrl || '#'}
                    >
                      Analyze Details <span className="material-symbols-outlined text-secondary">arrow_forward</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    // Check template: columns array (Expertise on About)
    if (settings.columns) {
      return (
        <section className={`${paddingClass} ${themeClass} ${alignClass}`}>
          <div className={`${widthClass} mx-auto px-margin-desktop`}>
            <div className="text-center mb-stack-xl">
              {title && <h2 className={`font-headline-lg text-headline-lg mb-stack-sm ${themeClass.includes('text-white') ? 'text-white' : 'text-primary'}`}>{title}</h2>}
              {subtitle && <p className={`${themeClass.includes('text-white') ? 'text-white/70' : 'text-on-surface-variant'} max-w-2xl mx-auto`}>{subtitle}</p>}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-stack-lg">
              {settings.columns.map((col: any, idx: number) => (
                <div
                  key={idx}
                  className="group p-8 bg-white border border-outline-variant rounded-xl hover:shadow-[0px_12px_24px_rgba(10,37,64,0.1)] transition-all duration-300"
                >
                  <div className="w-12 h-12 bg-surface-container-low text-primary flex items-center justify-center rounded-lg mb-stack-md group-hover:bg-primary group-hover:text-white transition-colors">
                    <span className="material-symbols-outlined">{col.icon || 'bolt'}</span>
                  </div>
                  <h4 className="font-headline-md text-headline-md mb-stack-sm">{col.title}</h4>
                  <p className="text-on-surface-variant mb-stack-md text-sm">{col.description}</p>
                  {col.bullets && (
                    <ul className="space-y-2 text-label-sm text-on-surface">
                      {col.bullets.map((b: string, bidx: number) => (
                        <li key={bidx} className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-sm text-secondary">check_circle</span>
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    // Check template: bullets array (Details list on Services)
    if (settings.bullets) {
      return (
        <section className={`${paddingClass} ${themeClass} border-b border-outline-variant/30 ${alignClass}`}>
          <div className={`${widthClass} mx-auto px-margin-desktop`}>
            <div className="max-w-3xl space-y-6">
              {subtitle && <span className="text-secondary font-bold text-label-sm uppercase tracking-wider">{subtitle}</span>}
              {title && <h2 className={`font-headline-lg text-headline-lg ${themeClass.includes('text-white') ? 'text-white' : 'text-primary'}`}>{title}</h2>}
              {content && <p className={`leading-relaxed text-body-lg ${themeClass.includes('text-white') ? 'text-white/80' : 'text-on-surface-variant'}`}>{content}</p>}
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                {settings.bullets.map((bullet: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-secondary mt-0.5">check_circle</span>
                    <span className="text-on-surface-variant text-body-md">{bullet}</span>
                  </li>
                ))}
              </ul>
              {buttonText && buttonUrl && (
                <div className="pt-6">
                  <Link
                    to={buttonUrl}
                    className="inline-block bg-primary text-white px-8 py-3 rounded-lg font-bold hover:bg-primary-container transition-all"
                  >
                    {buttonText}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }

    // Check template: franchise features list
    if (settings.features) {
      return (
        <section className={`${paddingClass} ${themeClass} ${alignClass}`}>
          <div className={`${widthClass} mx-auto px-margin-desktop`}>
            <div className="max-w-3xl mb-12">
              {subtitle && <span className="text-secondary font-bold text-label-sm uppercase tracking-wider block mb-2">{subtitle}</span>}
              {title && <h2 className={`font-headline-lg text-headline-lg mb-4 ${themeClass.includes('text-white') ? 'text-white' : 'text-primary'}`}>{title}</h2>}
              {content && <p className={`text-body-lg ${themeClass.includes('text-white') ? 'text-white/80' : 'text-on-surface-variant'}`}>{content}</p>}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {settings.features.map((feat: any, idx: number) => (
                <div key={idx} className="bg-white p-8 rounded-xl border border-outline-variant/30 space-y-3">
                  <div className="w-10 h-10 rounded-full bg-secondary-fixed text-secondary flex items-center justify-center font-bold">
                    {idx + 1}
                  </div>
                  <h4 className="font-headline-md text-primary font-bold">{feat.title}</h4>
                  <p className="text-on-surface-variant text-sm">{feat.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    // Check template: membership pricing tiers
    if (settings.tiers) {
      return (
        <section className={`${paddingClass} ${themeClass} ${alignClass}`}>
          <div className={`${widthClass} mx-auto px-margin-desktop`}>
            <div className="text-center mb-16">
              {title && <h2 className={`font-headline-lg text-headline-lg mb-4 ${themeClass.includes('text-white') ? 'text-white' : 'text-primary'}`}>{title}</h2>}
              {subtitle && <p className={`max-w-2xl mx-auto ${themeClass.includes('text-white') ? 'text-white/70' : 'text-on-surface-variant'}`}>{subtitle}</p>}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
              {settings.tiers.map((tier: any, idx: number) => (
                <div
                  key={idx}
                  className={`bg-white border rounded-2xl p-8 flex flex-col justify-between hover:shadow-xl transition-all duration-300 relative ${
                    tier.popular ? 'border-secondary border-2 shadow-lg scale-105 z-10' : 'border-outline-variant/50'
                  }`}
                >
                  {tier.popular && (
                    <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-secondary text-white text-[10px] uppercase font-bold tracking-widest px-4 py-1.5 rounded-full">
                      Most Popular
                    </span>
                  )}
                  <div>
                    <h3 className="font-headline-md text-primary font-bold text-2xl mb-2">{tier.name}</h3>
                    <p className="text-on-surface-variant text-xs mb-6 min-h-[40px]">{tier.desc}</p>
                    <p className="font-bold text-4xl text-primary mb-8">{tier.price}</p>
                    <ul className="space-y-4 border-t border-outline-variant/30 pt-6 mb-8">
                      {tier.benefits.map((benefit: string, bidx: number) => (
                        <li key={bidx} className="flex items-start gap-3">
                          <span className="material-symbols-outlined text-secondary text-lg mt-0.5">verified</span>
                          <span className="text-on-surface text-sm">{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    to="/contact"
                    className={`w-full py-3.5 rounded-lg text-center font-bold text-sm uppercase tracking-wider transition-colors ${
                      tier.popular
                        ? 'bg-secondary text-white hover:bg-secondary/90'
                        : 'bg-primary text-white hover:bg-primary-container'
                    }`}
                  >
                    Select Plan
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }
  }

  // 3. IMAGE TEXT / WHY CHOOSE US / CREDIBILITY BLOCK
  if (type === 'image_text') {
    // Mapped: Home Advantage style (contains items in settings)
    if (settings.items) {
      return (
        <section className="py-stack-xl bg-primary text-white relative overflow-hidden text-left">
          <div className="absolute inset-0 grid-pattern opacity-5"></div>
          <div className="max-w-container-max mx-auto px-margin-desktop grid grid-cols-1 lg:grid-cols-2 gap-20 items-center relative z-10">
            <div className="order-2 lg:order-1">
              <div className="tech-border bg-white/5 p-12 backdrop-blur-sm rounded-lg">
                {title && <h2 className="font-headline-lg text-headline-lg mb-12">{title}</h2>}
                <div className="space-y-10">
                  {settings.items.map((item: any, idx: number) => (
                    <div key={idx} className="flex gap-6 group">
                      <div className="flex-shrink-0 w-14 h-14 bg-secondary/10 border border-secondary/30 flex items-center justify-center text-secondary group-hover:bg-secondary group-hover:text-white transition-all rounded">
                        <span className="material-symbols-outlined text-2xl">{item.icon || 'check'}</span>
                      </div>
                      <div>
                        <h4 className="font-bold text-xl mb-2 tracking-tight">{item.title}</h4>
                        <p className="text-on-primary-container/70 leading-relaxed">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2 space-y-12">
              {settings.metrics && (
                <div className="grid grid-cols-2 gap-8">
                  {settings.metrics.map((m: any, idx: number) => (
                    <div key={idx} className="bg-white/5 p-8 border-l-4 border-secondary backdrop-blur-md rounded-r-lg">
                      <p className="text-secondary font-bold text-label-sm uppercase tracking-widest mb-2">
                        {m.label}
                      </p>
                      <h3 className="text-5xl font-bold tracking-tighter">{m.value}</h3>
                    </div>
                  ))}
                </div>
              )}
              {settings.quote && (
                <div className="bg-secondary p-10 relative overflow-hidden group rounded-lg">
                  <div className="absolute -right-10 -bottom-10 opacity-20 group-hover:scale-110 transition-transform">
                    <span className="material-symbols-outlined text-[120px]">format_quote</span>
                  </div>
                  <p className="text-white text-xl font-medium leading-relaxed relative z-10 italic">
                    {settings.quote}
                  </p>
                  {settings.quoteAuthor && (
                    <div className="mt-6 flex items-center gap-3 relative z-10">
                      <div className="w-8 h-[2px] bg-white/50"></div>
                      <span className="text-white/80 font-bold uppercase tracking-widest text-xs">
                        {settings.quoteAuthor}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }

    // Mapped: About Company Overview style (contains stats in settings and image)
    if (settings.stats && image) {
      const isReverse = settings.layout === 'right' || settings.imagePosition === 'right';
      return (
        <section className={`${paddingClass} ${themeClass} text-left`}>
          <div className="max-w-container-max mx-auto px-margin-desktop">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-stack-xl items-center">
              <div className={`relative rounded-xl overflow-hidden aspect-video shadow-lg ${isReverse ? 'lg:order-2' : 'lg:order-1'}`}>
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent z-10"></div>
                <img className="w-full h-full object-cover" src={image} alt={title || 'Image'} />
              </div>
              <div className={`space-y-stack-md ${isReverse ? 'lg:order-1' : 'lg:order-2'}`}>
                {subtitle && <span className="text-secondary font-bold text-label-sm uppercase">{subtitle}</span>}
                {title && <h2 className={`font-headline-lg text-headline-lg ${themeClass.includes('text-white') ? 'text-white' : 'text-primary'}`}>{title}</h2>}
                {content && (
                  <div className={`text-on-surface-variant leading-relaxed whitespace-pre-line ${themeClass.includes('text-white') ? 'text-white/80' : ''}`}>
                    {content}
                  </div>
                )}
                <div className="pt-stack-md flex gap-stack-lg">
                  {settings.stats.map((stat: any, idx: number) => (
                    <React.Fragment key={idx}>
                      {idx > 0 && <div className="w-px bg-outline-variant h-full self-stretch"></div>}
                      <div className="flex flex-col">
                        <span className="font-headline-md text-secondary">{stat.value}</span>
                        <span className={`text-label-sm uppercase tracking-wider ${themeClass.includes('text-white') ? 'text-white/70' : 'text-on-surface-variant'}`}>
                          {stat.label}
                        </span>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      );
    }

    // Mapped: Credibility / Professionalism block (contains bullets and blockquote)
    if (settings.bullets && !image) {
      return (
        <section className="py-stack-xl bg-primary-container text-on-primary text-left">
          <div className="max-w-container-max mx-auto px-margin-desktop">
            <div className="flex flex-col md:flex-row items-center justify-between gap-stack-xl">
              <div className="md:w-1/2">
                {title && <h2 className="font-headline-lg text-headline-lg mb-stack-md">{title}</h2>}
                {content && <p className="text-on-primary-container leading-relaxed mb-stack-lg">{content}</p>}
                <div className="grid grid-cols-2 gap-stack-md">
                  {settings.bullets.map((b: any, idx: number) => (
                    <div key={idx} className="flex items-center gap-stack-sm">
                      <span className="material-symbols-outlined text-secondary">{b.icon || 'verified'}</span>
                      <span className="font-label-md">{b.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              {settings.quote && (
                <div className="md:w-1/3 p-8 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
                  <blockquote className="italic text-lg mb-stack-md">{settings.quote}</blockquote>
                  <div className="flex items-center gap-stack-md">
                    <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center font-bold text-white">
                      {settings.quoteAuthor ? settings.quoteAuthor.substring(0, 2).toUpperCase() : 'LD'}
                    </div>
                    <div>
                      <p className="font-bold">{settings.quoteAuthor || 'Lendex Client'}</p>
                      <p className="text-xs opacity-70">Verified Partner</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }

    // Mapped: Contact Channels page info
    if (settings.email || settings.phone) {
      return (
        <section className="bg-primary-container text-on-primary-container p-stack-lg rounded-xl space-y-6 text-left">
          {title && <h3 className="font-headline-md text-headline-md text-white border-b border-on-primary-fixed-variant pb-4">{title}</h3>}
          <div className="space-y-4">
            {settings.email && (
              <div className="flex items-start space-x-4">
                <div className="bg-white/10 p-2 rounded-lg">
                  <span className="material-symbols-outlined text-white">mail</span>
                </div>
                <div>
                  <p className="font-label-sm text-white/70">Email Us</p>
                  <p className="font-body-md font-semibold text-white">{settings.email}</p>
                </div>
              </div>
            )}
            {settings.phone && (
              <div className="flex items-start space-x-4">
                <div className="bg-white/10 p-2 rounded-lg">
                  <span className="material-symbols-outlined text-white">call</span>
                </div>
                <div>
                  <p className="font-label-sm text-white/70">Phone Support</p>
                  <p className="font-body-md font-semibold text-white">{settings.phone}</p>
                </div>
              </div>
            )}
            {settings.hours && (
              <div className="flex items-start space-x-4">
                <div className="bg-white/10 p-2 rounded-lg">
                  <span className="material-symbols-outlined text-white">schedule</span>
                </div>
                <div>
                  <p className="font-label-sm text-white/70">Business Hours</p>
                  <p className="font-body-md font-semibold text-white">{settings.hours}</p>
                </div>
              </div>
            )}
          </div>
          <div className="bg-white/5 p-4 rounded-lg flex items-center space-x-3 mt-8">
            <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>
              verified
            </span>
            <p className="font-label-md italic">Institutional growth partner responding within 24–48 hours.</p>
          </div>
        </section>
      );
    }

    // General image_text fallback if specific structures (stats, items, bullets) are not defined
    const isReverse = settings.layout === 'right' || settings.imagePosition === 'right';
    return (
      <section className={`${paddingClass} ${themeClass} ${alignClass}`}>
        <div className={`${widthClass} mx-auto px-margin-desktop`}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {image && (
              <div className={`relative rounded-xl overflow-hidden aspect-video shadow-lg ${isReverse ? 'lg:order-2' : 'lg:order-1'}`}>
                <img className="w-full h-full object-cover" src={image} alt={title || 'Image'} />
              </div>
            )}
            <div className={`space-y-6 ${!image ? 'lg:col-span-2' : ''} ${isReverse ? 'lg:order-1' : 'lg:order-2'}`}>
              {subtitle && (
                <span className="text-secondary font-bold text-label-sm uppercase tracking-wider block">
                  {subtitle}
                </span>
              )}
              {title && (
                <h2 className={`font-headline-lg text-headline-lg ${themeClass.includes('text-white') ? 'text-white' : 'text-primary'}`}>
                  {title}
                </h2>
              )}
              {content && (
                <div className={`leading-relaxed text-body-md whitespace-pre-line ${themeClass.includes('text-white') ? 'text-white/80' : 'text-on-surface-variant'}`}>
                  {content}
                </div>
              )}
              {buttonText && buttonUrl && (
                <div className="pt-4">
                  <Link
                    to={buttonUrl}
                    className={`inline-block px-8 py-3 rounded-lg font-bold transition-all ${
                      themeClass.includes('text-white')
                        ? 'bg-secondary text-white hover:bg-secondary/90'
                        : 'bg-primary text-white hover:bg-primary-container'
                    }`}
                  >
                    {buttonText}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 4. TIMELINE STEPS PIPELINE SECTION
  if (type === 'steps') {
    return (
      <section className={`overflow-hidden ${paddingClass} ${themeClass} ${alignClass}`}>
        <div className={`${widthClass} mx-auto px-margin-desktop`}>
          <div className="text-center mb-20">
            {subtitle && (
              <span className="text-secondary font-bold text-label-sm uppercase tracking-[0.3em] mb-4 block">
                {subtitle}
              </span>
            )}
            {title && <h2 className={`font-headline-lg text-headline-lg mb-4 ${themeClass.includes('text-white') ? 'text-white' : 'text-primary'}`}>{title}</h2>}
          </div>
          <div className="relative">
            {/* Progress Line */}
            <div className="hidden md:block absolute top-10 left-0 w-full h-[2px] bg-surface-container-highest">
              <div className="absolute top-0 left-0 w-2/3 h-full bg-secondary"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-16 relative z-10">
              {settings.steps &&
                settings.steps.map((step: any, idx: number) => (
                  <div key={idx} className="relative group">
                    <div className="w-20 h-20 bg-secondary text-white rounded-full flex items-center justify-center mb-8 shadow-[0_0_30px_rgba(222,44,60,0.4)] relative z-10">
                      <span className="text-2xl font-bold">{step.number}</span>
                      {idx === 0 && (
                        <div className="absolute inset-0 bg-secondary rounded-full animate-ping opacity-20"></div>
                      )}
                    </div>
                    <div className="p-8 bg-white border border-outline-variant/30 tech-border hover:border-secondary/50 transition-colors rounded-lg">
                      <span className="material-symbols-outlined text-secondary text-4xl mb-6">
                        {step.icon || 'forum'}
                      </span>
                      <h3 className="font-bold text-primary text-xl mb-4 uppercase tracking-tight">
                        Phase: {step.phase}
                      </h3>
                      <p className="text-on-surface-variant leading-relaxed">{step.description}</p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 5. TESTIMONIALS SECTION
  if (type === 'cards' && settings.testimonials) {
    return (
      <section className={`${paddingClass} ${themeClass} ${alignClass}`}>
        <div className={`${widthClass} mx-auto px-margin-desktop`}>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-8">
            <div>
              {title && <h2 className={`font-headline-lg text-headline-lg mb-4 ${themeClass.includes('text-white') ? 'text-white' : 'text-primary'}`}>{title}</h2>}
              {subtitle && <p className={`text-body-lg ${themeClass.includes('text-white') ? 'text-white/70' : 'text-on-surface-variant'}`}>{subtitle}</p>}
            </div>
            <div className="flex gap-4">
              <button className="w-14 h-14 border border-primary/20 flex items-center justify-center hover:bg-primary hover:text-white transition-all group rounded">
                <span className="material-symbols-outlined group-hover:translate-x-[-4px] transition-transform">
                  chevron_left
                </span>
              </button>
              <button className="w-14 h-14 bg-primary text-white flex items-center justify-center hover:bg-secondary transition-all group rounded">
                <span className="material-symbols-outlined group-hover:translate-x-[4px] transition-transform">
                  chevron_right
                </span>
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {settings.testimonials.map((t: any, idx: number) => (
              <div
                key={idx}
                className="bg-white p-10 border border-outline-variant/30 flex flex-col h-full hover:border-secondary transition-colors rounded-lg"
              >
                <div className="flex text-secondary mb-8 gap-1">
                  {Array.from({ length: t.stars || 5 }).map((_, sidx) => (
                    <span
                      key={sidx}
                      className="material-symbols-outlined text-sm"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                  ))}
                </div>
                <p className="text-primary text-body-md flex-grow italic mb-10 leading-relaxed">"{t.quote}"</p>
                <div className="flex items-center gap-4 pt-6 border-t border-surface-container">
                  {t.image && (
                    <img className="w-12 h-12 rounded grayscale object-cover" src={t.image} alt={t.name} />
                  )}
                  <div>
                    <p className="font-bold text-primary uppercase tracking-tight">{t.name}</p>
                    <p className="text-xs text-secondary font-bold uppercase tracking-widest">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 6. CALL TO ACTION (CTA) SECTION
  if (type === 'cta') {
    return (
      <section className={`${paddingClass} px-margin-desktop ${themeClass} ${alignClass}`}>
        <div className={`${widthClass} mx-auto bg-primary relative overflow-hidden rounded-xl`}>
          <div className="absolute inset-0 grid-pattern opacity-10"></div>
          <div className="absolute top-0 right-0 w-1/3 h-full bg-secondary/10 skew-x-[-20deg]"></div>
          <div className="relative z-10 py-16 px-8 lg:p-20 flex flex-col lg:flex-row items-center justify-between gap-12">
            <div className="lg:max-w-2xl text-center lg:text-left">
              {title && (
                <h2 className="font-headline-xl text-white mb-6 leading-tight">
                  {title.includes('precision?') ? (
                    <>
                      {title.split('precision?')[0]}
                      <span className="text-secondary italic">precision?</span>
                    </>
                  ) : (
                    title
                  )}
                </h2>
              )}
              {content && <p className="text-body-lg text-white/70 max-w-xl">{content}</p>}
            </div>
            <div className="flex flex-col sm:flex-row gap-6 shrink-0">
              {buttonText && buttonUrl && (
                <Link
                  to={buttonUrl}
                  className="bg-secondary text-on-secondary px-10 py-5 rounded font-bold text-headline-md hover:bg-secondary/90 transition-all uppercase tracking-widest text-center"
                >
                  {buttonText}
                </Link>
              )}
              {settings.secondaryButtonText && settings.secondaryButtonUrl && (
                <Link
                  to={settings.secondaryButtonUrl}
                  className="bg-transparent border border-white/30 text-white px-10 py-5 rounded font-bold text-headline-md hover:bg-white hover:text-primary transition-all uppercase tracking-widest text-center"
                >
                  {settings.secondaryButtonText}
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 7. TEXT BLOCK SECTION (explicitly configured)
  if (type === 'text_block') {
    const isReverse = settings.layout === 'right' || settings.imagePosition === 'right';
    return (
      <section className={`${paddingClass} ${themeClass} border-b border-outline-variant/10 ${alignClass}`}>
        <div className={`${widthClass} mx-auto px-margin-desktop`}>
          <div className={`grid grid-cols-1 ${image ? 'lg:grid-cols-2 gap-12' : ''} items-center max-w-3xl mx-auto`}>
            {image && (
              <div className={`relative rounded-xl overflow-hidden aspect-video shadow-lg ${isReverse ? 'lg:order-2' : 'lg:order-1'}`}>
                <img className="w-full h-full object-cover" src={image} alt={title || 'Image'} />
              </div>
            )}
            <div className={`space-y-4 ${isReverse ? 'lg:order-1' : 'lg:order-2'}`}>
              {subtitle && (
                <span className="text-secondary font-bold text-label-sm uppercase tracking-wider block">
                  {subtitle}
                </span>
              )}
              {title && (
                <h2 className={`font-headline-lg text-headline-lg ${themeClass.includes('text-white') ? 'text-white' : 'text-primary'}`}>
                  {title}
                </h2>
              )}
              {content && (
                <div className={`leading-relaxed text-body-lg whitespace-pre-line ${themeClass.includes('text-white') ? 'text-white/80' : 'text-on-surface-variant'}`}>
                  {content}
                </div>
              )}
              {buttonText && buttonUrl && (
                <div className="pt-4">
                  <Link
                    to={buttonUrl}
                    className={`inline-block px-8 py-3 rounded-lg font-bold transition-all ${
                      themeClass.includes('text-white')
                        ? 'bg-secondary text-white hover:bg-secondary/90'
                        : 'bg-primary text-white hover:bg-primary-container'
                    }`}
                  >
                    {buttonText}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Fallback default rendering if type is unfamiliar
  return (
    <section className={`${paddingClass} ${themeClass} border-t border-outline-variant/30 ${alignClass}`}>
      <div className={`${widthClass} mx-auto px-margin-desktop`}>
        {title && <h2 className={`text-2xl font-bold mb-4 ${themeClass.includes('text-white') ? 'text-white' : 'text-primary'}`}>{title}</h2>}
        {subtitle && <h4 className="text-lg font-semibold text-secondary mb-2">{subtitle}</h4>}
        {content && <p className={`${themeClass.includes('text-white') ? 'text-white/80' : 'text-on-surface-variant'}`}>{content}</p>}
      </div>
    </section>
  );
};

export default DynamicSection;
