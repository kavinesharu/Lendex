import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';

interface MenuItem {
  id: string;
  label: string;
  url: string;
}

export const Footer: React.FC = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  useEffect(() => {
    api.get<MenuItem[]>('/menu')
      .then((res) => {
        setMenuItems(res.data);
      })
      .catch((err) => {
        console.error('Error fetching footer links:', err);
        // Fallbacks
        setMenuItems([
          { id: '1', label: 'Home', url: '/' },
          { id: '2', label: 'About Us', url: '/about' },
          { id: '3', label: 'SBA Loans', url: '/services' },
          { id: '4', label: 'Franchise Setup', url: '/franchise' },
          { id: '5', label: 'Growth Membership', url: '/membership' },
          { id: '6', label: 'Blog', url: '/blog' },
          { id: '7', label: 'Contact Us', url: '/contact' },
        ]);
      });
  }, []);

  const serviceLinks = menuItems.filter(
    (item) => item.url === '/services' || item.url === '/franchise' || item.url === '/membership'
  );

  const companyLinks = menuItems.filter(
    (item) => item.url === '/about' || item.url === '/contact' || item.url === '/blog'
  );

  return (
    <footer className="bg-primary text-on-primary text-left">
      <div className="w-full py-stack-xl px-margin-desktop max-w-container-max mx-auto grid grid-cols-1 md:grid-cols-[1.8fr_1fr_1fr_1fr] gap-gutter">
        <div className="space-y-6">
          <div className="h-10">
            <img
              alt="Lendex USA Logo"
              className="h-full w-auto object-contain brightness-0 invert"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDr3n4RC65rDiHRVfk6dvOec7LyVoRpKXTObYAH5CsMrMo5lCgYs4XW3L_IQwgHJ-9Text2u5SxJw6Rl22SAABn3Js7ulLphhA8oJ7tS2kWw2PjVVG-zE5patJVpQFkFuC39vnjhdCgU5hTgqEGTSnJ1qwymE8tKxgOWXyaIVi2mE-y2JFJtXgWeEAlPLI4_AFDLPyHv-5-1EyBFNazk4IeWTPTMdTJc_Wx1Y57-mJb65EpWFRox-9t9h3eYtEO5iUmR9DraV4__AY"
            />
          </div>
          <p className="text-on-primary-container text-body-md">
            Your premier bridge between ambition and financial execution. Expert SBA brokerage and business setup.
          </p>
          <div className="flex gap-4">
            <a
              className="w-10 h-10 rounded-full border border-on-primary-container flex items-center justify-center hover:bg-secondary transition-colors"
              href="#"
            >
              <span className="material-symbols-outlined text-lg">public</span>
            </a>
            <a
              className="w-10 h-10 rounded-full border border-on-primary-container flex items-center justify-center hover:bg-secondary transition-colors"
              href="#"
            >
              <span className="material-symbols-outlined text-lg">mail</span>
            </a>
          </div>
        </div>
        <div>
          <h5 className="font-bold text-lg mb-6">Services</h5>
          <ul className="space-y-4">
            {serviceLinks.map((item) => (
              <li key={item.id}>
                <Link className="text-on-primary-container hover:text-secondary-fixed-dim hover:underline transition-colors" to={item.url}>
                  {item.label}
                </Link>
              </li>
            ))}
            {serviceLinks.length === 0 && (
              <>
                <li><Link className="text-on-primary-container hover:text-secondary-fixed-dim hover:underline transition-colors" to="/services">SBA Loans</Link></li>
                <li><Link className="text-on-primary-container hover:text-secondary-fixed-dim hover:underline transition-colors" to="/franchise">Franchise Setup</Link></li>
                <li><Link className="text-on-primary-container hover:text-secondary-fixed-dim hover:underline transition-colors" to="/membership">Growth Membership</Link></li>
              </>
            )}
          </ul>
        </div>
        <div>
          <h5 className="font-bold text-lg mb-6">Company</h5>
          <ul className="space-y-4">
            {companyLinks.map((item) => (
              <li key={item.id}>
                <Link className="text-on-primary-container hover:text-secondary-fixed-dim hover:underline transition-colors" to={item.url}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <a className="text-on-primary-container hover:text-secondary-fixed-dim hover:underline transition-colors" href="#">
                Privacy Policy
              </a>
            </li>
            <li>
              <a className="text-on-primary-container hover:text-secondary-fixed-dim hover:underline transition-colors" href="#">
                Terms of Service
              </a>
            </li>
          </ul>
        </div>
        <div className="space-y-6">
          <h5 className="font-bold text-lg">Stay Informed</h5>
          <p className="text-on-primary-container text-sm">Subscribe to our newsletter for market insights.</p>
          <div className="relative flex items-center">
            <input
              className="w-full bg-white/10 border border-white/20 rounded-full py-2.5 px-4 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-1 focus:ring-secondary"
              placeholder="Email"
              type="email"
            />
            <button className="absolute right-1 bg-white text-primary px-4 py-1.5 rounded-full font-bold text-sm hover:bg-secondary hover:text-white transition-colors">
              Subscribe
            </button>
          </div>
        </div>
      </div>
      <div className="border-t border-on-primary-container/20 py-8 px-margin-desktop max-w-container-max mx-auto">
        <p className="text-center font-label-sm text-label-sm text-on-primary-container">
          © 2026 Lendex USA. All rights reserved.
        </p>
      </div>
    </footer>
  );
};
export default Footer;
