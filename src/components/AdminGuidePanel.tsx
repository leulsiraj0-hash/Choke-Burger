import React from 'react';
import { BookOpen, CheckCircle2, Image as ImageIcon } from 'lucide-react';

const GUIDE_TOPICS = [
  {
    step: '01',
    title: 'How to Update Menu Prices',
    body: 'Open Menu Manager, type the item name in the search box, click Edit, change the Price (ETB) number, and click Save & Publish. Changes appear on the live menu right away.',
  },
  {
    step: '02',
    title: 'How to Add a Burger or Drink',
    body: 'Click "Add Menu Item", follow the 3-step guided form (Details → Photo & Tags → Save as Draft or Publish). Keep descriptions concise (1–2 sentences) and select the right category.',
  },
  {
    step: '03',
    title: 'How to Replace a Photograph',
    body: 'Upload or paste a clean food photo URL (recommended size: 1200×900px, 4:3 landscape ratio, WebP or JPG under 350KB for fast mobile loading). Always add descriptive Alt Text for SEO.',
  },
  {
    step: '04',
    title: 'How to Change Branch Information',
    body: 'Open Branch Manager, pick Lebu, Kazanchis, Tulu Dimtu, or Ayat, and update the street address, phone number (automatically updates clickable tel: links), or Google Maps coordinates.',
  },
  {
    step: '05',
    title: 'How to Update Opening Hours',
    body: 'Inside Branch Manager, edit the Opening Hours field (for example: "Daily: 8:30 AM – 10:30 PM") and click Save Branch. Both the Locations page and local SEO pages update together.',
  },
  {
    step: '06',
    title: 'How to Publish a Branch Announcement',
    body: 'Use Branch Manager to post a branch-specific announcement (such as late-night grill hours or weekend specials) right on the branch page.',
  },
  {
    step: '07',
    title: 'How to Edit Homepage Content',
    body: 'Open Homepage Manager to edit the main Hero headline, supporting subtitle, CTA button labels, featured burgers, and the vertical order of homepage sections.',
  },
];

export const AdminGuidePanel: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#0A0A0C] text-[#FAF7F2] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FBB019]">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Quick-Start Business Manual</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            HOW TO MANAGE YOUR CHOKE BURGER WEBSITE
          </h2>
          <p className="text-sm text-[#FAF7F2]/75">
            Step-by-step instructions designed for daily restaurant management without any coding.
          </p>
        </div>

        <div className="rounded-xl bg-white/10 border border-white/15 p-4 text-xs space-y-1.5 shrink-0">
          <div className="inline-flex items-center gap-1.5 font-bold text-[#FBB019]">
            <ImageIcon className="w-4 h-4" aria-hidden="true" />
            <span>Recommended Image Specs</span>
          </div>
          <p className="text-white/80">Menu &amp; Gallery Cards: 1200 × 900px (4:3)</p>
          <p className="text-white/80">Branch Banners: 1600 × 900px (16:9)</p>
          <p className="text-white/80">Format: WebP / AVIF / JPG under 350 KB</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {GUIDE_TOPICS.map((topic) => (
          <div
            key={topic.step}
            className="p-5 rounded-2xl bg-white border border-black/10 space-y-2"
          >
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-[#E51919]">{topic.step}.</span>
              <h3 className="font-display text-base font-bold text-[#111113]">
                {topic.title}
              </h3>
            </div>
            <p className="text-sm text-[#111113]/75 leading-relaxed">{topic.body}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-white border border-black/10 p-6 space-y-3">
        <h3 className="font-display text-lg font-bold text-[#111113]">
          Search Indexing Checklist
        </h3>
        <ul className="space-y-2 text-sm text-[#111113]/80">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#E51919] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Google Search Console:</strong> Submit <code className="font-mono text-xs">/sitemap.xml</code> once your custom domain is connected and request indexing for all four branch pages.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#E51919] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Consistent Phone &amp; Hours:</strong> Keep Lebu, Kazanchis, Tulu Dimtu, and Ayat phone numbers and hours synced in Branch Manager so search cards always stay accurate.
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
};
