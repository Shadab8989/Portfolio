// Single source for profile copy and numbers. Numbers must match the resume.

export const profile = {
  name: 'Shadab Ahmed Khan',
  role: 'Backend and full-stack engineer',
  headline: 'Backend & full-stack engineer',
  employer: '2.5 years at Ergode Ecommerce, Mumbai',
  // First-screen thesis. Plain words; every system on the site holds a record for a person when unsure.
  thesis: 'I build automation that does the manual work, and stops when it’s unsure.',
  status: 'Mumbai or remote, 30-day notice.',
  stack: 'Python, FastAPI, PHP, Laravel, MySQL, Redis, OpenAI, Gemini',
  // Referral intro for the Copy intro button; the page URL is appended at copy time.
  intro: 'Shadab Ahmed Khan is a backend engineer in Mumbai with 2.5 years at Ergode Ecommerce (Python, FastAPI, PHP, Laravel, AI integrations). He built a finance pipeline that matched 94K+ purchases to the card charges that paid them, and a delisting automation across 71+ marketplace accounts that won a company-wide Ownership Award. Open to backend and AI roles, Mumbai or remote, 30 days’ notice.',
  location: 'Mumbai, India',
  email: 'shadabkhan.sk8989@gmail.com',
  linkedin: 'https://www.linkedin.com/in/shadab-ahmed-khan-910788191/',
  resume: 'https://drive.google.com/file/d/1UKb6u4c8gSviDF57ovMVyOvOcy0dScIB/view?usp=drive_link',
  photo: '/shadab-880.webp',
};

// Numbers across four areas, honestly rounded to match the resume.
export const readings = [
  { value: '~100K', what: 'purchases matched to their card charges', how: '94,393 matched, Dec 2026', href: '/work/zoho-finance-pipeline/' },
  { value: '~4M', what: 'customer emails handled by the support CRM', how: '3.8M+ emails, 150+ users', href: '/work/crm-ai/' },
  { value: '71+', what: 'marketplace accounts cleaned automatically', how: 'Company-wide award, Nov 2026', href: '/work/delisting-automation/' },
  { value: '~15K', what: 'customs documents read, scanned ones too', how: '14,746 documents, OCR included', href: '/work/document-pipelines/' },
];

// Company recognition, quoted from the company-wide award note (17 Nov 2026).
export const award = {
  quote: '71 Accounts. Zero Manual Work.',
  body: 'The listing team spent 59 to 71 working hours a month, “nearly two full working weeks”, removing dead products across 71+ accounts. My automation does it now (company estimate).',
  source: 'Ergode company-wide Ownership Award, November 2026. One of five company awards in 2.5 years.',
  href: '/work/delisting-automation/',
};

// icon = Simple Icons slug; missing slugs render as text-only chips.
export const skills = [
  { group: 'Languages', items: [['Python', 'python'], ['PHP', 'php'], ['TypeScript', 'typescript'], ['JavaScript', 'javascript'], ['SQL']] },
  { group: 'Backend', items: [['FastAPI', 'fastapi'], ['Laravel', 'laravel'], ['Node.js', 'nodedotjs'], ['Express', 'express']] },
  { group: 'Data', items: [['MySQL', 'mysql'], ['PostgreSQL', 'postgresql'], ['Redis', 'redis']] },
  { group: 'AI and documents', items: [['OpenAI', 'openai'], ['Gemini', 'googlegemini'], ['Tesseract OCR']] },
  { group: 'AI I use daily', items: [['Claude Code', 'claude'], ['Codex']] },
  { group: 'Frontend and mobile', items: [['React', 'react'], ['React Native', 'expo']] },
  { group: 'Delivery', items: [['AWS S3', 'amazons3'], ['Git', 'git'], ['Jenkins', 'jenkins'], ['GitLab CI', 'gitlab'], ['pytest', 'pytest']] },
  { group: 'Connected in production', items: [['Zoho Books', 'zoho'], ['PayPal', 'paypal'], ['Amazon SP-API', 'amazon'], ['eBay', 'ebay'], ['Walmart', 'walmart'], ['Gmail API', 'gmail'], ['OnBuy']] },
] as { group: string; items: [string, string?][] }[];

export const learning = 'RAG, agents, Docker and system design, by hand.';

// Growth path.
export const trail = [
  { when: '2024', what: 'Joined Ergode, built the support CRM', note: 'Email intake, filters, order threads, reply deadlines.' },
  { when: '2025', what: 'CRM AI and marketplace integrations', note: 'AI reply drafts; OnBuy in 10 countries.' },
  { when: '2026', what: 'Documents, finance and delisting', note: 'Customs OCR, Zoho reconciliation, a company-wide award.' },
  { when: 'Aug to Oct 2026', what: 'Zob Connect HRMS, freelance', note: 'Android app, live on Google Play.' },
]

export const updated = 'December 2026';

// How I work: the story first, then three principles with proof.
export const story = {
  title: 'Measure before fixing.',
  bug: 'A retry wrote an old amount on some bills.',
  did: 'I checked all 152K bills first: only 41 were hit. Fixed with approval; a guard shipped that day.',
  href: '/work/zoho-finance-pipeline/',
};
export const principles = [
  { title: 'Check the real result.', proof: 'Refund runs read Amazon’s own answer: 27.8K+ confirmed.', href: '/work/order-operations/' },
  { title: 'Safety checks before deleting.', proof: 'Delisting keeps products another supplier still sells.', href: '/work/delisting-automation/' },
  { title: 'AI helps, I check the work.', proof: 'Claude Code and Codex daily; fixes checked on live data.', href: '/work/crm-ai/' },
];

// About: first person.
export const about = [
  'I’m Shadab. Ergode Ecommerce is my first job, and in 2.5 years I built its support CRM, finance pipeline and delisting automation.',
  'Outside work, I was a freelance developer on an HR app that is live on Google Play.',
];

// Experience header.
export const job = { title: 'Full Stack Developer', org: 'Ergode Ecommerce, Mumbai', when: 'May 2024 to now' };

// Awards. Only the delisting award has a known date.
export const awards = [
  { name: 'Ownership Award, Nov 2026', what: 'Delisting automation, announced company-wide.' },
  { name: 'Ownership Award', what: 'Customs document extraction for finance.' },
  { name: 'Ownership Award', what: 'OnBuy listing and pricing automation.' },
  { name: 'Ownership Award', what: 'Order processing across several bots.' },
  { name: 'Growth Attitude Award', what: 'Fast ramp-up in the first month.' },
];

// One plain line on AI in production.
export const aiLine = 'OpenAI and Gemini run in production: reply drafts, translation, refund emails and customs codes.';
