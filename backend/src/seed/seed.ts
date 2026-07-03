import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seeding...');

  // 1. Seed Admin User
  const adminEmail = 'admin@example.com';
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  let adminId = '';
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.create({
      data: {
        name: 'System Admin',
        email: adminEmail,
        password: hashedPassword,
        role: 'ADMIN',
      },
    });
    adminId = admin.id;
    console.log('Admin user created successfully.');
  } else {
    adminId = existingAdmin.id;
    console.log('Admin user already exists.');
  }

  // 2. Clear existing pages to avoid unique constraints/duplicates on seed
  await prisma.pageSection.deleteMany({});
  await prisma.page.deleteMany({});
  await prisma.blog.deleteMany({});
  await prisma.media.deleteMany({});
  await prisma.menuItem.deleteMany({});

  console.log('Cleared existing Pages, Sections, Blogs, Media, and MenuItems.');

  // 3. Seed Media Assets
  const mediaSeed = [
    {
      filename: 'hero_office.jpg',
      url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDTYIDTNKeW55jYY3wjirVm_W-q81_0AW94j1WP-7hDxNqHJNcj22oXSFi945Egmkk5w1iiPcwwHVjaRKGNVspPT6Dcx62tcL-QWjs59V8FLeFUEX6gVZmVFoSCsqWwX_m84VWN3oj9U_buviukdV4PdXsJGT6aXVjCvdFeCmfQvMZzmtAJKorknMPy5CCaTbwsG2ObYPSYTsq0wDMP_AKg4KtyB9mZYzmgi3AWUIXU40pfOecZFCzmHwsDwu6hXjKzsvGr3j4rTWI',
      type: 'image/jpeg',
    },
    {
      filename: 'about_overview.jpg',
      url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB1CGbFtuElx8FuTs3B0aS-QgX6dwEoecqlEoG_9hrcOV5eDKpl0hkxOn_nR_k-W_75XYLpfNblM7lLkOPxMAwURhzBB0Kx_Nxg55e5_-4-58re5ehnJ4xe0jIQ6jVXS5NLqcbIBAe0lX_RQz_Jl_OmRDz5eZ3E5pk_Y1bonOVa7P9MwFPoc7lx-XWEdIU93TW1nJh78QoQ0MhpomV8ufQxiWS8GWUGFxBHKRSZL-ZjJyGxm0h80u1SOGDJi2UsRgXfRX9iUp51ez8',
      type: 'image/jpeg',
    },
    {
      filename: 'city_skyline.jpg',
      url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDfJwGdnTdSuGR7XLddQF2s9FyRfRWeFF4yR9w6vr86SFAn-yrvyI10gJl7bLmYaoXi8IKEPovcrxAdNmVkAFp2lAfoOquCL_LuVdLM92KCwMP-0PuUDjR5lwT80DBJdyoDpO4Q5wDspQ2TmIZyE7yOSCgoTm2QzVlPGB_9m0kaqLSt4Ucz5eS6p6Szkxf1RlLbD0dCG9W6PwZcg0hZNbEcxCEUKu9ttjRCoP7vUM2Bz5e65_bYXtQVzX0JDt2CgD41-gypp8R74JI',
      type: 'image/jpeg',
    },
  ];

  for (const m of mediaSeed) {
    await prisma.media.create({ data: m });
  }
  console.log('Seeded media items.');

  // 3.5 Seed Navigation Menu Items
  const menuSeed = [
    { label: 'Home', url: '/', sortOrder: 1 },
    { label: 'About', url: '/about', sortOrder: 2 },
    { label: 'Services', url: '/services', sortOrder: 3 },
    { label: 'Franchise', url: '/franchise', sortOrder: 4 },
    { label: 'Membership', url: '/membership', sortOrder: 5 },
    { label: 'Blog', url: '/blog', sortOrder: 6 },
    { label: 'Contact', url: '/contact', sortOrder: 7 },
  ];

  for (const item of menuSeed) {
    await prisma.menuItem.create({ data: item });
  }
  console.log('Seeded menu items.');

  // 4. Seed Pages and Sections
  
  // PAGE: HOME
  const homePage = await prisma.page.create({
    data: {
      title: 'Home',
      slug: 'home',
      metaTitle: 'Lendex USA | Strategic Business Growth & SBA Financing',
      metaDescription: 'Lendex USA acts as a bridge between customers and financial institutions, handling end-to-end business funding and setup support with algorithmic precision.',
      status: 'PUBLISHED',
    },
  });

  await prisma.pageSection.createMany({
    data: [
      {
        pageId: homePage.id,
        type: 'hero',
        title: 'Architecting the Future of Business Funding',
        subtitle: 'Institutional Trust • Financial Precision',
        content: 'Lendex USA acts as a bridge between customers and financial institutions, handling end-to-end business funding and setup support with algorithmic precision.',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDTYIDTNKeW55jYY3wjirVm_W-q81_0AW94j1WP-7hDxNqHJNcj22oXSFi945Egmkk5w1iiPcwwHVjaRKGNVspPT6Dcx62tcL-QWjs59V8FLeFUEX6gVZmVFoSCsqWwX_m84VWN3oj9U_buviukdV4PdXsJGT6aXVjCvdFeCmfQvMZzmtAJKorknMPy5CCaTbwsG2ObYPSYTsq0wDMP_AKg4KtyB9mZYzmgi3AWUIXU40pfOecZFCzmHwsDwu6hXjKzsvGr3j4rTWI',
        buttonText: 'Book Consultation',
        buttonUrl: '/contact',
        sortOrder: 1,
        settings: {
          secondaryButtonText: 'EXPLORE SERVICES',
          secondaryButtonUrl: '/services',
          videoUrl: '#',
          metricNumber: '$200M+',
          metricLabel: 'Capital Secured for Growth',
        },
      },
      {
        pageId: homePage.id,
        type: 'features',
        title: 'Comprehensive Financial Solutions',
        subtitle: 'Engineered Success',
        content: 'Precision-engineered financial services designed to accelerate your business trajectory through data-driven strategies.',
        image: '',
        buttonText: '',
        buttonUrl: '',
        sortOrder: 2,
        settings: {
          cards: [
            {
              icon: 'account_balance',
              title: 'SBA Loan Brokerage Services',
              description: 'Expert guidance through the SBA loan process, ensuring maximum approval rates and favorable terms with institutional rigor.',
              linkUrl: '/services',
            },
            {
              icon: 'storefront',
              title: 'Franchise Business Setup',
              description: 'Professional assistance in launching and scaling your franchise with structural compliance and financial architecture.',
              linkUrl: '/franchise',
            },
            {
              icon: 'trending_up',
              title: 'Growth Membership Plans',
              description: 'Ongoing strategic support and monthly portfolio management to keep your enterprise ahead of the market curve.',
              linkUrl: '/membership',
            },
          ],
        },
      },
      {
        pageId: homePage.id,
        type: 'image_text',
        title: 'The Lendex Advantage',
        subtitle: 'Why Business Leaders Choose Lendex USA',
        content: 'Our mission is to provide the bridge to financial freedom for every ambitious entrepreneur in the USA, built on a foundation of precision and trust.',
        image: '',
        buttonText: '',
        buttonUrl: '',
        sortOrder: 3,
        settings: {
          items: [
            {
              icon: 'security',
              title: 'End-to-end loan assistance',
              description: 'We handle every step of the complex banking process so you can focus on running your business.',
            },
            {
              icon: 'description',
              title: 'Documentation & Report Preparation',
              description: 'Precision-engineered documents designed to satisfy rigorous institutional underwriting standards.',
            },
            {
              icon: 'hub',
              title: 'Franchise Consultation Support',
              description: 'Specialized advisory for franchise acquisition, setup, and sustainable scaling strategies.',
            },
          ],
          metrics: [
            { label: 'Capital Secured', value: '$200M+' },
            { label: 'Success Rate', value: '94%' },
          ],
          quote: '"Our mission is to provide the bridge to financial freedom for every ambitious entrepreneur in the USA, built on a foundation of precision and trust."',
          quoteAuthor: 'Lendex Leadership Team',
        },
      },
      {
        pageId: homePage.id,
        type: 'steps',
        title: 'Strategic Execution Pipeline',
        subtitle: 'Operational Framework',
        content: '',
        image: '',
        buttonText: '',
        buttonUrl: '',
        sortOrder: 4,
        settings: {
          steps: [
            {
              number: '01',
              phase: 'Consultation',
              icon: 'forum',
              description: 'Initial deep-dive into your business goals and financial requirements via our proprietary assessment framework.',
            },
            {
              number: '02',
              phase: 'Evaluation',
              icon: 'inventory_2',
              description: 'Full preparation of required documentation and comprehensive risk assessment to ensure institutional alignment.',
            },
            {
              number: '03',
              phase: 'Execution',
              icon: 'task_alt',
              description: 'Funding release and professional support for operational setup, ensuring a seamless transition to growth.',
            },
          ],
        },
      },
      {
        pageId: homePage.id,
        type: 'cards',
        title: 'Client Portfolio Insights',
        subtitle: 'Trusted by high-growth entrepreneurs across all 50 states.',
        content: '',
        image: '',
        buttonText: '',
        buttonUrl: '',
        sortOrder: 5,
        settings: {
          testimonials: [
            {
              stars: 5,
              quote: 'Lendex USA was instrumental in securing our $2.5M SBA loan. Their attention to documentation was incredible and their process is unmatched.',
              name: 'Marcus Sterling',
              role: 'CEO, Sterling Tech',
              image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBOfvPx-Ul6OOek1aRe9aizUs_s8gZLCRwbMJaOUBkM3zZS3IufS2Oc421fQBnCyVN4NJwNqZejBqYtKflPEtZeBwxSPROZsa_9rVkPaElTKakoPdPd_4tazQVWiQTtk0UqeJqsthTIHZpLwZwJFKQIH4A51vhXp64KzhJ2OXiA9Ogn3jZOncTDxkauJDCm0H5Snt7H8pRfJz1GOCi2Sm7a2E9fQwjzK90nv-g9JXv87DkkGca77y6unnRh6x-DZiU0UJAty2NXlSg',
            },
            {
              stars: 5,
              quote: 'The franchise support they provided saved us months of research and countless headaches. A true architectural partner for our business.',
              name: 'Elena Rodriguez',
              role: 'Founder, Urban Eats',
              image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDV8gdVlpibNz4kN2gLKuH4n9gxrphLzO1uT-sHo3RzP7DloSgKyRH4AgRJmq3AGLiJr3Rb9y0FR3IwkNSBpzxHIqZvyiWhx4qtfYVbWKLiu2eYU93vIyrrotG_skyd25tNLxY0DIVcNqFwdsYS1b0V6Wi-QgUqu8jMp5VMARPXDSxYUWBc_YAYg8smuuyrClx2qxYyTC4Y4-j0p5-x5z0fZCoPyx_diRvrG7_0PT5SqArRrehWWFNGcM-WIG2vOki65Clf4-joVvk',
            },
            {
              stars: 5,
              quote: 'Their monthly growth membership is a game-changer. Data-driven insights led to a 30% revenue increase in just six months.',
              name: 'Julian Chen',
              role: 'Partner, Apex Logistics',
              image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC-3_MFGWMM2CFIbMs_8zWXI5ObwBAKfWYR5_WRsF270NUznPfG6_vttsHyUyEma7KWhm2fdiBI6IyjosTO1H3SSTCa1hhSKS8q8aj_vu0YEpmUdvrEC4_wGzS6Xz2x315LNQOrdFi7_KZOPuQyV-hCKBz-2Cyc308SG4rK1OX66Nv6Kl5MwbZn9nAywJgrjH5IucmWqcN0JRy2Da8Kb30LaueMgRlBPJyl-nSUADqxgNPUJ6EhjqnbXjy_myK1WST5Qb2o3JG9HJw',
            },
          ],
        },
      },
      {
        pageId: homePage.id,
        type: 'cta',
        title: 'Ready to scale with precision?',
        subtitle: '',
        content: 'Take the first step toward secure funding and strategic growth today. Our team of financial specialists is standing by to architect your success.',
        image: '',
        buttonText: 'Book Your Session',
        buttonUrl: '/contact',
        sortOrder: 6,
        settings: {
          secondaryButtonText: 'Contact Team',
          secondaryButtonUrl: '/contact',
        },
      },
    ],
  });

  // PAGE: ABOUT
  const aboutPage = await prisma.page.create({
    data: {
      title: 'About Us',
      slug: 'about',
      metaTitle: 'About Us | Lendex USA - Your Business Growth Partner',
      metaDescription: 'Connecting businesses with funding, franchise opportunities, and long-term growth solutions. We bridge the gap between ambition and execution.',
      status: 'PUBLISHED',
    },
  });

  await prisma.pageSection.createMany({
    data: [
      {
        pageId: aboutPage.id,
        type: 'hero',
        title: 'About Lendex USA',
        subtitle: 'Institutional Trust • Financial Precision',
        content: 'Connecting businesses with funding, franchise opportunities, and long-term growth solutions. We bridge the gap between ambition and execution.',
        image: '',
        buttonText: '',
        buttonUrl: '',
        sortOrder: 1,
        settings: {},
      },
      {
        pageId: aboutPage.id,
        type: 'image_text',
        title: 'Your Strategic Intermediary',
        subtitle: 'Company Overview',
        content: `Lendex USA acts as a premier broker and intermediary, specializing in the intricate landscape of business finance and expansion. We don't just provide options; we provide a curated path to success.

Our team provides full-service support, managing everything from complex documentation for SBA loans to identifying the perfect franchise partnership. We combine the reliability of a traditional bank with the agility of a modern fintech platform to ensure your growth is never stalled by red tape.`,
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB1CGbFtuElx8FuTs3B0aS-QgX6dwEoecqlEoG_9hrcOV5eDKpl0hkxOn_nR_k-W_75XYLpfNblM7lLkOPxMAwURhzBB0Kx_Nxg55e5_-4-58re5ehnJ4xe0jIQ6jVXS5NLqcbIBAe0lX_RQz_Jl_OmRDz5eZ3E5pk_Y1bonOVa7P9MwFPoc7lx-XWEdIU93TW1nJh78QoQ0MhpomV8ufQxiWS8GWUGFxBHKRSZL-ZjJyGxm0h80u1SOGDJi2UsRgXfRX9iUp51ez8',
        buttonText: '',
        buttonUrl: '',
        sortOrder: 2,
        settings: {
          stats: [
            { label: 'Capital Secured', value: '$500M+' },
            { label: 'Clients Assisted', value: '2.5k+' },
          ],
        },
      },
      {
        pageId: aboutPage.id,
        type: 'features',
        title: 'Our Mission & Vision',
        subtitle: 'Core Directives',
        content: '',
        image: '',
        buttonText: '',
        buttonUrl: '',
        sortOrder: 3,
        settings: {
          cards: [
            {
              icon: 'rocket_launch',
              title: 'Our Mission',
              description: 'To simplify business funding and growth by providing end-to-end support with transparency and trust. We believe that every entrepreneur deserves a clear, unobstructed path to their goals.',
              theme: 'secondary',
            },
            {
              icon: 'visibility',
              title: 'Our Vision',
              description: 'To become a leading business enablement partner for entrepreneurs across the United States, fostering a landscape where professional capital is accessible and growth is predictable.',
              theme: 'primary',
            },
          ],
        },
      },
      {
        pageId: aboutPage.id,
        type: 'features',
        title: 'Our Core Expertise',
        subtitle: 'Specialized solutions designed to handle the complexities of modern business scaling.',
        content: '',
        image: '',
        buttonText: '',
        buttonUrl: '',
        sortOrder: 4,
        settings: {
          columns: [
            {
              icon: 'account_balance',
              title: 'SBA Loan Assistance',
              description: 'Navigating government-backed funding with precision and expert documentation management.',
              bullets: ['7(a) & 504 Programs', 'Paperwork Optimization'],
            },
            {
              icon: 'storefront',
              title: 'Franchise Business Setup Support',
              description: 'Identifying and securing franchise opportunities that align with your local market and financial profile.',
              bullets: ['Brand Matching', 'Operational Insights'],
            },
            {
              icon: 'insights',
              title: 'Growth Membership',
              description: 'Ongoing advisory and membership plans to maintain momentum after the initial funding is secured.',
              bullets: ['Monthly Strategy Calls', 'Risk Assessment'],
            },
          ],
        },
      },
      {
        pageId: aboutPage.id,
        type: 'image_text',
        title: 'A Foundation of Professionalism',
        subtitle: 'Trust & Credibility',
        content: 'We operate with the understanding that your business is your legacy. Our end-to-end service ensures no detail is overlooked, from the first consultation to the final closing.',
        image: '',
        buttonText: '',
        buttonUrl: '',
        sortOrder: 5,
        settings: {
          bullets: [
            { icon: 'verified', label: 'Certified Brokers' },
            { icon: 'speed', label: 'Rapid Processing' },
            { icon: 'gavel', label: 'Legal Transparency' },
            { icon: 'support_agent', label: 'Dedicated Support' },
          ],
          quote: '"Lendex USA took the complexity out of our SBA application. They were professional, responsive, and truly felt like a partner in our success."',
          quoteAuthor: 'Jonathan Davis, CEO, Apex Logistics',
        },
      },
      {
        pageId: aboutPage.id,
        type: 'cta',
        title: 'Ready to scale your business?',
        subtitle: '',
        content: 'Take the first step toward secured funding and expert business growth support. Your professional future starts with a conversation.',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB1CGbFtuElx8FuTs3B0aS-QgX6dwEoecqlEoG_9hrcOV5eDKpl0hkxOn_nR_k-W_75XYLpfNblM7lLkOPxMAwURhzBB0Kx_Nxg55e5_-4-58re5ehnJ4xe0jIQ6jVXS5NLqcbIBAe0lX_RQz_Jl_OmRDz5eZ3E5pk_Y1bonOVa7P9MwFPoc7lx-XWEdIU93TW1nJh78QoQ0MhpomV8ufQxiWS8GWUGFxBHKRSZL-ZjJyGxm0h80u1SOGDJi2UsRgXfRX9iUp51ez8',
        buttonText: 'Book a Free Consultation',
        buttonUrl: '/contact',
        sortOrder: 6,
        settings: {},
      },
    ],
  });

  // PAGE: SERVICES
  const servicesPage = await prisma.page.create({
    data: {
      title: 'Services',
      slug: 'services',
      metaTitle: 'Services | Lendex USA - SBA & Capital Solutions',
      metaDescription: 'Discover our comprehensive suites of SBA Loans, Franchise Setup Services, and Growth Membership plans designed to take your business forward.',
      status: 'PUBLISHED',
    },
  });

  await prisma.pageSection.createMany({
    data: [
      {
        pageId: servicesPage.id,
        type: 'hero',
        title: 'Comprehensive Business Solutions',
        subtitle: 'Our Services',
        content: 'Empowering business owners with the funding, support, and consulting required to launch, expand, and scale successfully.',
        image: '',
        buttonText: 'Get Started Today',
        buttonUrl: '/contact',
        sortOrder: 1,
        settings: {},
      },
      {
        pageId: servicesPage.id,
        type: 'features',
        title: 'SBA Loan Brokerage Services',
        subtitle: 'Service Detail',
        content: 'We represent clients before premier financial institutions, structuring application packages that meet institutional underwriting criteria.',
        image: '',
        buttonText: 'Apply for SBA Loan',
        buttonUrl: '/contact',
        sortOrder: 2,
        settings: {
          bullets: [
            'SBA 7(a) & 504 loan formatting and documentation',
            'SBA express application packaging and review',
            'Business valuation, capital stack optimization, and presentation development',
            'Full support for SBA-approved franchise acquisition financing',
          ],
        },
      },
      {
        pageId: servicesPage.id,
        type: 'features',
        title: 'Franchise Setup & Advisory',
        subtitle: 'Service Detail',
        content: 'Comprehensive consultation and support to match your capital profile and goals with a high-growth franchise model.',
        image: '',
        buttonText: 'Schedule Franchise Sync',
        buttonUrl: '/contact',
        sortOrder: 3,
        settings: {
          bullets: [
            'Franchise brand evaluation and territory validation',
            'Business entity setup, structural legal support, and operational filings',
            'SBA franchise registry alignment and underwriting support',
            'Post-acquisition integration guidance',
          ],
        },
      },
      {
        pageId: servicesPage.id,
        type: 'features',
        title: 'Growth Membership Plans',
        subtitle: 'Service Detail',
        content: 'Get ongoing access to our institutional Advisory, monthly compliance updates, and priority financial reviews to keep your business optimized.',
        image: '',
        buttonText: 'Explore Membership Plans',
        buttonUrl: '/membership',
        sortOrder: 4,
        settings: {
          bullets: [
            'Priority consultation slots with financial structuring leads',
            'Monthly compliance dashboard monitoring and market updates',
            'Discounts on supplemental reports and business plans',
            'Lender relation representation and credit building support',
          ],
        },
      },
    ],
  });

  // PAGE: FRANCHISE
  const franchisePage = await prisma.page.create({
    data: {
      title: 'Franchise',
      slug: 'franchise',
      metaTitle: 'Franchise Solutions | Lendex USA',
      metaDescription: 'Launch and scale your franchise with absolute confidence. We structure your financing and legal compliance from the ground up.',
      status: 'PUBLISHED',
    },
  });

  await prisma.pageSection.createMany({
    data: [
      {
        pageId: franchisePage.id,
        type: 'hero',
        title: 'Scale Fast with Franchise Solutions',
        subtitle: 'Franchise Expansion',
        content: 'Turn key expansion strategies backed by institutional financing. We handle everything from territory validation to SBA-approved backing.',
        image: '',
        buttonText: 'Franchise Consultation',
        buttonUrl: '/contact',
        sortOrder: 1,
        settings: {},
      },
      {
        pageId: franchisePage.id,
        type: 'features',
        title: 'Complete Setup & Integration',
        subtitle: 'Expansion Architecture',
        content: 'Launching a franchise requires careful balance of legal guidelines and operational strategy. Our specialists take you step-by-step.',
        image: '',
        buttonText: '',
        buttonUrl: '',
        sortOrder: 2,
        settings: {
          features: [
            { title: 'Territory Mapping', desc: 'Identify open, protected markets with positive demographic profiles.' },
            { title: 'LLC & Entity Filing', desc: 'Incorporate with ideal tax and liability layout designs.' },
            { title: 'FDD Analysis', desc: 'Ensure the Franchise Disclosure Document is fully audited and fair.' },
            { title: 'Capital Procurement', desc: 'Secure the backing necessary to fulfill your multi-unit developer contracts.' },
          ],
        },
      },
    ],
  });

  // PAGE: MEMBERSHIP
  const membershipPage = await prisma.page.create({
    data: {
      title: 'Membership',
      slug: 'membership',
      metaTitle: 'Membership Plans | Lendex USA',
      metaDescription: 'Secure your institutional-tier support with a Lendex Growth Membership. Select from Silver, Gold, or Platinum tiers.',
      status: 'PUBLISHED',
    },
  });

  await prisma.pageSection.createMany({
    data: [
      {
        pageId: membershipPage.id,
        type: 'hero',
        title: 'Growth Membership Plans',
        subtitle: 'Institutional Access',
        content: 'Gain continuous advisory backing, regular capital health checks, and priority lender relation representation.',
        image: '',
        buttonText: '',
        buttonUrl: '',
        sortOrder: 1,
        settings: {},
      },
      {
        pageId: membershipPage.id,
        type: 'features',
        title: 'Choose Your Tier',
        subtitle: 'Flexible pricing designed to fuel scalable business models.',
        content: '',
        image: '',
        buttonText: '',
        buttonUrl: '',
        sortOrder: 2,
        settings: {
          tiers: [
            {
              name: 'Silver Starter',
              price: '$299/mo',
              desc: 'Ideal for early-stage companies setting up their credit profile and core documentation.',
              benefits: ['1 Monthly Advisory Call', 'Document Review', 'Lender Match Assistance', 'Standard Email Support'],
            },
            {
              name: 'Gold Growth',
              price: '$599/mo',
              desc: 'For active companies scaling operations, pursuing SBA funding, or acquiring assets.',
              benefits: ['Bi-Weekly Strategy Reviews', 'Priority Doc Pack Assembly', 'Direct Broker Access', 'Standard Phone + Email Support'],
              popular: true,
            },
            {
              name: 'Platinum Premium',
              price: '$999/mo',
              desc: 'Designed for enterprise accounts and multi-unit franchise builders requiring rapid deployment.',
              benefits: ['Unlimited Strategy Syncs', 'Dedicated Financial Representative', 'End-to-End Deal Representation', '24/7 Priority Support Hotlines'],
            },
          ],
        },
      },
    ],
  });

  // PAGE: CONTACT
  const contactPage = await prisma.page.create({
    data: {
      title: 'Contact',
      slug: 'contact',
      metaTitle: 'Contact Lendex USA | Professional Business Growth Partner',
      metaDescription: 'Get expert guidance for SBA loans, franchise setup, and business growth solutions. Our team of institutional experts is ready to accelerate your journey.',
      status: 'PUBLISHED',
    },
  });

  await prisma.pageSection.createMany({
    data: [
      {
        pageId: contactPage.id,
        type: 'hero',
        title: 'Contact Lendex USA',
        subtitle: 'Get In Touch',
        content: 'Get expert guidance for SBA loans, franchise setup, and business growth solutions. Our team of institutional experts is ready to accelerate your journey.',
        image: '',
        buttonText: '',
        buttonUrl: '',
        sortOrder: 1,
        settings: {},
      },
      {
        pageId: contactPage.id,
        type: 'image_text',
        title: 'Direct Channels',
        subtitle: 'Direct Contacts',
        content: 'Reach out to our teams via standard contact channels or schedule a slot directly through our booking calendar.',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDfJwGdnTdSuGR7XLddQF2s9FyRfRWeFF4yR9w6vr86SFAn-yrvyI10gJl7bLmYaoXi8IKEPovcrxAdNmVkAFp2lAfoOquCL_LuVdLM92KCwMP-0PuUDjR5lwT80DBJdyoDpO4Q5wDspQ2TmIZyE7yOSCgoTm2QzVlPGB_9m0kaqLSt4Ucz5eS6p6Szkxf1RlLbD0dCG9W6PwZcg0hZNbEcxCEUKu9ttjRCoP7vUM2Bz5e65_bYXtQVzX0JDt2CgD41-gypp8R74JI',
        buttonText: '',
        buttonUrl: '',
        sortOrder: 2,
        settings: {
          email: 'contact@lendexusa.com',
          phone: '(555) 123-4567',
          hours: 'Mon-Fri, 9:00 AM - 6:00 PM EST',
          address: '180 Leveleand, Modesto CA',
        },
      },
    ],
  });

  // PAGE: BLOG (Stub for routing lookup, though mostly dynamic list)
  await prisma.page.create({
    data: {
      title: 'Blog',
      slug: 'blog',
      metaTitle: 'Insights & Articles | Lendex USA',
      metaDescription: 'Stay informed on the latest business funding options, SBA regulations, and scaling tips from the Lendex USA finance experts.',
      status: 'PUBLISHED',
    },
  });

  console.log('Seeded pages and dynamic sections.');

  // 5. Seed Blogs
  const blogsSeed = [
    {
      title: 'How SBA Financing Can Drive Your Strategic Growth',
      slug: 'how-sba-financing-can-drive-your-strategic-growth',
      excerpt: 'Understand the core features of SBA 7(a) and 504 loan programs and how they help companies expand facility space, acquire equipment, and secure working capital.',
      content: `<p>Strategic growth requires capital. For small to mid-sized businesses in the United States, <strong>Small Business Administration (SBA) loans</strong> represent the gold standard of growth capital. Because SBA loans are partially backed by the federal government, banks are willing to offer longer terms, lower down payments, and competitive interest rates that traditional commercial loans cannot match.</p>

<h3>The Two Pillars: SBA 7(a) vs. 504</h3>
<p>Most business owners choose between the highly versatile SBA 7(a) loan and the fixed-asset focused SBA 504 loan. The 7(a) loan is ideal for working capital, business acquisitions, refinancing debt, or purchasing inventory, offering loan amounts up to $5 million. The 504 loan is tailored specifically for real estate purchases or major equipment acquisitions, allowing for up to 90% financing.</p>

<h3>How Lendex USA Helps You Succeed</h3>
<p>While SBA loans are highly advantageous, the application process is notoriously document-heavy and complex. Traditional lenders require rigorous business plans, three years of audited tax forms, cash flow projections, and compliance checks. Lendex USA serves as your professional guide, structuring your pack to meet exact underwriting criteria and speeding up the approval pipeline.</p>`,
      featuredImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDTYIDTNKeW55jYY3wjirVm_W-q81_0AW94j1WP-7hDxNqHJNcj22oXSFi945Egmkk5w1iiPcwwHVjaRKGNVspPT6Dcx62tcL-QWjs59V8FLeFUEX6gVZmVFoSCsqWwX_m84VWN3oj9U_buviukdV4PdXsJGT6aXVjCvdFeCmfQvMZzmtAJKorknMPy5CCaTbwsG2ObYPSYTsq0wDMP_AKg4KtyB9mZYzmgi3AWUIXU40pfOecZFCzmHwsDwu6hXjKzsvGr3j4rTWI',
      status: 'PUBLISHED',
      publishedAt: new Date(),
    },
    {
      title: 'The Checklist for Franchise Business Success in 2026',
      slug: 'the-checklist-for-franchise-business-success-in-2026',
      excerpt: 'Considering a franchise expansion? Review our standard checkbox guidelines from territorial analysis to securing SBA-approved capital packages.',
      content: `<p>Entering the franchise market is an excellent way to scale operations with a pre-validated business model. However, brand recognition alone does not guarantee a return on investment. Successful franchise developers follow a structured methodology to ensure compliance and capital efficiency.</p>

<h3>The Key Checkpoints for Franchise Developers</h3>
<ul>
  <li><strong>Territorial Analysis:</strong> Confirm the franchise registry allows protected territory options that cover positive local demographic circles.</li>
  <li><strong>Franchise Disclosure Document (FDD) Review:</strong> Carefully audit Item 19 (Financial Performance Representations) to map out realistic revenue timelines.</li>
  <li><strong>Legal Architecture:</strong> Set up appropriate corporate entities (LLCs or S-Corps) to isolate liabilities and minimize corporate taxes.</li>
</ul>

<p>Our advisors at Lendex USA assist in each step, matching your goals with validated franchises and preparing loan packages that get approved in record time.</p>`,
      featuredImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB1CGbFtuElx8FuTs3B0aS-QgX6dwEoecqlEoG_9hrcOV5eDKpl0hkxOn_nR_k-W_75XYLpfNblM7lLkOPxMAwURhzBB0Kx_Nxg55e5_-4-58re5ehnJ4xe0jIQ6jVXS5NLqcbIBAe0lX_RQz_Jl_OmRDz5eZ3E5pk_Y1bonOVa7P9MwFPoc7lx-XWEdIU93TW1nJh78QoQ0MhpomV8ufQxiWS8GWUGFxBHKRSZL-ZjJyGxm0h80u1SOGDJi2UsRgXfRX9iUp51ez8',
      status: 'PUBLISHED',
      publishedAt: new Date(),
    },
  ];

  for (const b of blogsSeed) {
    await prisma.blog.create({ data: b });
  }

  console.log('Seeded sample blogs.');
  console.log('Database seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('Error during database seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
