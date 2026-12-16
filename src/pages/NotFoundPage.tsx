import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface NotFoundPageProps {
  onNavigate: (path: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-[70vh] bg-white flex items-center justify-center px-4 py-20">
      <div className="max-w-lg text-center space-y-5">
        <p className="font-mono text-sm font-bold text-[#E51919]">404 · Page Not Found</p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#111113]">
          Nothing Cooking on This Page
        </h1>
        <p className="text-sm sm:text-base text-neutral-600">
          The page you looked for may have moved. Jump straight back to the CHOKE BURGER menu or find one of our four Addis Ababa branches.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#111113] hover:bg-[#E51919] text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/menu')}
            className="px-5 py-3 rounded-lg bg-white border border-neutral-200 hover:border-neutral-400 text-[#111113] font-semibold text-sm transition-colors cursor-pointer"
          >
            Explore Menu
          </button>
        </div>
      </div>
    </div>
  );
};
