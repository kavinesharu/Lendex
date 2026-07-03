import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import api from '../api/api';

interface MenuItem {
  id: string;
  label: string;
  url: string;
  sortOrder: number;
}

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSubmenuOpen, setMobileSubmenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch dynamic menu items
  useEffect(() => {
    api.get<MenuItem[]>('/menu')
      .then((res) => {
        setMenuItems(res.data);
      })
      .catch((err) => {
        console.error('Error fetching menu links:', err);
        // Secure Fallbacks
        setMenuItems([
          { id: '1', label: 'Home', url: '/', sortOrder: 1 },
          { id: '2', label: 'About', url: '/about', sortOrder: 2 },
          { id: '3', label: 'Services', url: '/services', sortOrder: 3 },
          { id: '4', label: 'Franchise', url: '/franchise', sortOrder: 4 },
          { id: '5', label: 'Membership', url: '/membership', sortOrder: 5 },
          { id: '6', label: 'Blog', url: '/blog', sortOrder: 6 },
          { id: '7', label: 'Contact', url: '/contact', sortOrder: 7 },
        ]);
      });
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileSubmenuOpen(false);
  }, [location]);

  return (
    <>
      <header
        className={`sticky top-0 w-full z-50 bg-surface-container-lowest shadow-sm border-b border-outline-variant transition-all duration-300 h-20 ${
          scrolled ? 'py-2 shadow-md' : ''
        }`}
      >
        <div className="flex justify-between items-center h-20 px-margin-desktop max-w-container-max mx-auto">
          {/* Logo Area */}
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-3 active:opacity-80 transition-opacity">
              <img
                alt="Lendex USA Logo"
                className="h-10 w-auto object-contain"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCQkQMFnSsg-jPTkWI3kg1cfortuBHsRbMaJSVg57edONjVCyWT9oEzyn68akvO181WGJvnqqzL5VEEl7563cHMSFMr1Os5Zrk7Ez1U3K7HOowRU_aEMdOoUmJ7uW_602Zr-KwEgIkJaIFYlgvpY62SX0_1imO0q2rv73fVFmLWiOoXKvAsGwBCyH0rA_XGbyPkLfjVAI1ztkdLINo2R2bx6OAavfnvFvgqTThyVOJsgvbq_GTHuCD_JZj0ZQboxNEerNd3E7tDgNaB"
              />
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-gutter h-full">
            {menuItems.map((item) => {
              // Special case: Render dropdown on "Services"
              if (item.url === '/services' || item.label.toLowerCase() === 'services') {
                const sublinks = menuItems.filter(
                  (sub) => sub.url === '/services' || sub.url === '/franchise' || sub.url === '/membership'
                );
                return (
                  <div key={item.id} className="relative nav-dropdown h-full flex items-center group">
                    <button className="flex items-center gap-1 font-label-md text-label-md text-on-surface-variant hover:text-secondary transition-colors duration-200 cursor-pointer">
                      {item.label}
                      <span className="material-symbols-outlined text-[18px]">expand_more</span>
                    </button>

                    {/* Dropdown Menu */}
                    <div className="dropdown-menu absolute top-[calc(100%-8px)] left-0 w-64 bg-surface border border-outline-variant shadow-xl rounded-lg opacity-0 visibility-hidden transform -translate-y-2 py-2 z-[60]">
                      {sublinks.map((sub) => {
                        let iconName = 'account_balance';
                        let subdesc = 'Small Business Administration';
                        if (sub.url === '/franchise') {
                          iconName = 'storefront';
                          subdesc = 'Growth & Operations Capital';
                        } else if (sub.url === '/membership') {
                          iconName = 'verified';
                          subdesc = 'Institutional Tier Access';
                        }
                        return (
                          <Link
                            key={sub.id}
                            className="flex items-center px-4 py-3 hover:bg-surface-container-high transition-colors text-on-surface"
                            to={sub.url}
                          >
                            <span className="material-symbols-outlined mr-3 text-primary">{iconName}</span>
                            <div className="flex flex-col">
                              <span className="font-label-md text-label-md">{sub.label}</span>
                              <span className="text-[10px] text-on-surface-variant leading-tight">{subdesc}</span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              // Hide sub-links from flat display in main menu list
              if (item.url === '/franchise' || item.url === '/membership') {
                return null;
              }

              return (
                <NavLink
                  key={item.id}
                  to={item.url}
                  className={({ isActive }) =>
                    `font-label-md text-label-md pb-1 cursor-pointer transition-colors duration-200 ${
                      isActive
                        ? 'text-primary border-b-2 border-secondary font-semibold'
                        : 'text-on-surface-variant hover:text-secondary'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Trailing Action */}
          <div className="flex items-center gap-4">
            <Link
              to="/contact"
              className="hidden lg:flex items-center gap-2 px-6 py-2.5 bg-secondary text-white rounded-lg font-label-md text-label-md shadow-sm hover:bg-opacity-90 hover:shadow-md active:scale-95 transition-all duration-200 cursor-pointer"
            >
              Free Consultation
            </Link>
            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden p-2 text-on-surface-variant hover:bg-surface-container-high rounded-full transition-colors cursor-pointer"
              onClick={() => setMobileMenuOpen(true)}
            >
              <span className="material-symbols-outlined">menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      <div
        className={`fixed inset-0 z-[100] bg-black/50 transition-opacity duration-300 md:hidden ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setMobileMenuOpen(false)}
      >
        <div
          className={`absolute inset-y-0 right-0 w-72 bg-surface shadow-2xl transition-transform duration-300 ease-out flex flex-col p-6 ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center mb-8">
            <span className="font-headline-sm text-primary font-bold">Menu</span>
            <button
              className="p-2 hover:bg-surface-container-high rounded-full transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <nav className="flex flex-col gap-2">
            {menuItems.map((item) => {
              // Collapsible Mobile Dropdown for Services
              if (item.url === '/services' || item.label.toLowerCase() === 'services') {
                const sublinks = menuItems.filter(
                  (sub) => sub.url === '/services' || sub.url === '/franchise' || sub.url === '/membership'
                );
                return (
                  <div key={item.id} className="flex flex-col">
                    <button
                      className="flex items-center justify-between gap-3 text-on-surface-variant px-4 py-3 font-label-md hover:bg-surface-container-low rounded-lg transition-colors w-full cursor-pointer"
                      onClick={() => setMobileSubmenuOpen(!mobileSubmenuOpen)}
                    >
                      <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined">account_balance</span>
                        {item.label}
                      </div>
                      <span
                        className="material-symbols-outlined transition-transform duration-200"
                        style={{ transform: mobileSubmenuOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                      >
                        expand_more
                      </span>
                    </button>

                    <div className={`flex-col pl-10 gap-1 mt-1 ${mobileSubmenuOpen ? 'flex' : 'hidden'}`}>
                      {sublinks.map((sub) => (
                        <Link
                          key={sub.id}
                          className="py-2 text-on-surface-variant font-body-sm hover:text-secondary"
                          to={sub.url}
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              }

              // Hide sub-links from flat list in mobile view
              if (item.url === '/franchise' || item.url === '/membership') {
                return null;
              }

              // Icon mapping helper
              let iconName = 'info';
              if (item.url === '/') iconName = 'home';
              else if (item.url === '/blog') iconName = 'article';
              else if (item.url === '/contact') iconName = 'mail';

              return (
                <NavLink
                  key={item.id}
                  to={item.url}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-4 py-3 font-label-md ${
                      isActive
                        ? 'bg-primary-fixed text-on-primary-fixed font-semibold'
                        : 'text-on-surface-variant hover:bg-surface-container-low'
                    }`
                  }
                >
                  <span className="material-symbols-outlined">{iconName}</span>
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-auto pt-6">
            <Link
              to="/contact"
              className="block w-full text-center py-4 bg-secondary text-white rounded-lg font-label-md shadow-md active:opacity-90"
            >
              Free Consultation
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;
