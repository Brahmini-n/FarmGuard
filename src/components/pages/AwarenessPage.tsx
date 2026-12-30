import { useState } from 'react';
import { BookOpen, CheckCircle2 } from 'lucide-react';
import { AWARENESS_TOPICS } from '../../data/farmData';
import { TRANSLATIONS } from '../../i18n/translations';
import type { AwarenessTopic, Language } from '../../types/farmguard';
import { SafeImage } from '../SafeImage';

const CATEGORIES: ('All' | AwarenessTopic['category'])[] = [
  'All',
  'Water Conservation',
  'Soil Health',
  'Crop Protection',
  'Rain Protection',
  'Sustainable Farming',
  'Smart Technology',
];

interface AwarenessPageProps {
  language: Language;
}

export function AwarenessPage({ language }: AwarenessPageProps) {
  const t = TRANSLATIONS[language];
  const [selected, setSelected] = useState<'All' | AwarenessTopic['category']>(
    'All'
  );

  const visibleTopics =
    selected === 'All'
      ? AWARENESS_TOPICS
      : AWARENESS_TOPICS.filter((topic) => topic.category === selected);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8 animate-fade-up">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold text-[#2D6A4F] mb-2 inline-flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5" />
          <span>{t.awarenessPage.kicker}</span>
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A241E] tracking-tight">
          {t.awarenessPage.title}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#506055] leading-relaxed">
          {t.awarenessPage.intro}
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((category) => {
          const active = selected === category;
          const label =
            category === 'All'
              ? t.awarenessPage.allCategory
              : t.awarenessPage.categories[category] ?? category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelected(category)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                active
                  ? 'bg-[#1B4332] text-white border-[#1B4332]'
                  : 'bg-white text-[#506055] border-[#E1E6DE] hover:border-[#2D6A4F]/40 hover:text-[#1B4332]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Educational Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visibleTopics.map((topic) => {
          const localized = t.awarenessPage.topics[topic.id];
          const catLabel =
            t.awarenessPage.categories[topic.category] ?? topic.category;
          const title = localized?.title ?? topic.title;
          const summary = localized?.summary ?? topic.summary;
          const season = localized?.seasonNote ?? topic.seasonNote;
          const tips = localized?.tips ?? topic.tips;

          return (
            <article
              key={topic.id}
              className="bg-white rounded-2xl border border-[#E1E6DE] overflow-hidden flex flex-col hover:border-[#2D6A4F]/40 transition-colors"
            >
              <div className="aspect-[16/9] overflow-hidden bg-[#E7F3EC]">
                <SafeImage
                  src={topic.image}
                  alt={topic.imageAlt}
                  fallbackTitle={catLabel}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <div className="text-xs font-medium text-[#7F5539]">
                  {catLabel} · {season}
                </div>
                <h2 className="font-display text-xl font-bold text-[#1A241E] mt-1.5">
                  {title}
                </h2>
                <p className="text-sm text-[#506055] leading-relaxed mt-2">
                  {summary}
                </p>

                <ul className="mt-5 pt-4 border-t border-[#E1E6DE] space-y-2.5 text-sm text-[#1A241E]">
                  {tips.map((tip) => (
                    <li key={tip} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#2D6A4F] shrink-0 mt-0.5" />
                      <span className="leading-snug text-[#394A3F]">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
