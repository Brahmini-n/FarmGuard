import {
  ArrowRight,
  CloudRain,
  Cpu,
  Droplets,
  PawPrint,
  Radio,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { FARM_IMAGES } from '../../data/farmData';
import { TRANSLATIONS } from '../../i18n/translations';
import type { Language, PageId } from '../../types/farmguard';
import { SafeImage } from '../SafeImage';

interface HomePageProps {
  language: Language;
  onNavigate: (page: PageId) => void;
  onTriggerDemoAnimal: () => void;
}

export function HomePage({
  language,
  onNavigate,
  onTriggerDemoAnimal,
}: HomePageProps) {
  const t = TRANSLATIONS[language];

  const featureHighlights: {
    id: PageId;
    title: string;
    description: string;
    highlight: string;
    icon: typeof ShieldCheck;
    accentBg: string;
  }[] = [
    {
      id: 'dashboard',
      title: t.home.features.dashboard.title,
      description: t.home.features.dashboard.desc,
      highlight: t.home.features.dashboard.highlight,
      icon: Sprout,
      accentBg: 'bg-[#E7F3EC] text-[#1B4332]',
    },
    {
      id: 'security',
      title: t.home.features.security.title,
      description: t.home.features.security.desc,
      highlight: t.home.features.security.highlight,
      icon: PawPrint,
      accentBg: 'bg-red-50 text-red-700',
    },
    {
      id: 'soil',
      title: t.home.features.soil.title,
      description: t.home.features.soil.desc,
      highlight: t.home.features.soil.highlight,
      icon: Droplets,
      accentBg: 'bg-[#EBF4F6] text-[#1D5B6E]',
    },
    {
      id: 'rain',
      title: t.home.features.rain.title,
      description: t.home.features.rain.desc,
      highlight: t.home.features.rain.highlight,
      icon: CloudRain,
      accentBg: 'bg-[#F5EDE6] text-[#7F5539]',
    },
  ];

  const galleryItems = [
    {
      src: FARM_IMAGES.womenFarmers,
      alt: 'Indian women farmers caring for groundnut and chilli plants in morning sunlight',
      ...t.home.gallery[0],
    },
    {
      src: FARM_IMAGES.chilliCotton,
      alt: 'Indian farmer inspecting cotton and red chilli crops using a smartphone',
      ...t.home.gallery[1],
    },
    {
      src: FARM_IMAGES.solarIrrigation,
      alt: 'Solar-powered drip irrigation panels beside groundnut rows in Andhra Pradesh',
      ...t.home.gallery[2],
    },
  ];

  const stepMeta = [
    { icon: Cpu, border: 'border-[#1B4332]', text: 'text-[#1B4332]' },
    { icon: Radio, border: 'border-[#7F5539]', text: 'text-[#7F5539]' },
    { icon: ShieldCheck, border: 'border-[#2D6A4F]', text: 'text-[#2D6A4F]' },
  ];

  const scrollToFeatures = () => {
    const el = document.getElementById('farmguard-features');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="animate-fade-up">
      {/* Full-Width Hero */}
      <section className="relative min-h-[580px] lg:min-h-[640px] flex items-center overflow-hidden bg-[#0F291E]">
        <div className="absolute inset-0">
          <SafeImage
            src={FARM_IMAGES.hero}
            alt="Indian farmer inspecting lush green paddy field at sunrise in Andhra Pradesh"
            loading="eager"
            fallbackTitle={t.brandName}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B2016]/90 via-[#0F291E]/72 to-[#0F291E]/32" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B2016]/75 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 w-full">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#95D5B2] tracking-wide mb-4">
              {t.home.kicker}
            </p>
            <h1
              className="font-display text-white font-extrabold tracking-tight leading-[1.12]"
              style={{
                fontSize: 'clamp(2.15rem, 4.4vw, 3.6rem)',
                textWrap: 'balance',
              }}
            >
              {t.home.heroTitle}
            </h1>
            <p className="mt-5 text-lg sm:text-xl text-[#E8F1EB] leading-relaxed max-w-xl">
              {t.home.heroSubtitle}
            </p>
            <p className="mt-4 text-sm sm:text-base text-[#C8DBD0] leading-relaxed max-w-xl">
              {t.home.heroIntro}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={scrollToFeatures}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#1B4332] hover:bg-[#E7F3EC] font-semibold text-sm sm:text-base transition-colors cursor-pointer shadow-sm"
              >
                <span>{t.home.exploreFeatures}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#40916C] hover:bg-[#52B788] text-white font-semibold text-sm sm:text-base transition-colors cursor-pointer"
              >
                <span>{t.home.monitorYourFarm}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section
        id="farmguard-features"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
          {featureHighlights.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="group text-left bg-white rounded-2xl border border-[#E1E6DE] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#2D6A4F]/50 cursor-pointer flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center ${item.accentBg}`}
                  >
                    <Icon className="w-5 h-5" strokeWidth={2.2} />
                  </div>
                  <div className="text-xs font-medium text-[#7F5539] mt-4">
                    {item.highlight}
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#1A241E] mt-1 group-hover:text-[#1B4332] transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-sm text-[#506055] leading-relaxed mt-2">
                    {item.description}
                  </p>
                </div>

                <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D6A4F] group-hover:gap-2.5 transition-all">
                  <span>{t.common.openModule}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Live Demo Preview Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="rounded-3xl bg-[#1B4332] text-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-center">
            <p className="text-xs font-semibold text-[#95D5B2] tracking-wide mb-2">
              {t.home.demoKicker}
            </p>
            <h2
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight leading-tight"
              style={{ textWrap: 'balance' }}
            >
              {t.home.demoTitle}
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#D4E6DA] leading-relaxed max-w-xl">
              {t.home.demoDesc}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onTriggerDemoAnimal}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white text-sm font-semibold transition-all cursor-pointer shadow-sm"
              >
                <PawPrint className="w-4 h-4" />
                <span>{t.home.simulateAnimalBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/12 hover:bg-white/20 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>{t.home.openFullDashboard}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[260px]">
            <SafeImage
              src={FARM_IMAGES.soilMoisture}
              alt="Indian farmer checking red loamy soil moisture with a handheld probe"
              fallbackTitle={t.nav.soil}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Indian Agriculture Visual Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 lg:pb-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold text-[#7F5539] mb-1.5">
              {t.home.galleryKicker}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A241E] tracking-tight">
              {t.home.galleryTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('awareness')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332] hover:text-[#2D6A4F] whitespace-nowrap cursor-pointer"
          >
            <span>{t.home.visitAwareness}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {galleryItems.map((item) => (
            <article
              key={item.title}
              className="bg-white rounded-2xl border border-[#E1E6DE] overflow-hidden group transition-all hover:border-[#2D6A4F]/40"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#E7F3EC]">
                <SafeImage
                  src={item.src}
                  alt={item.alt}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <h3 className="font-display text-base font-bold text-[#1A241E]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#506055] leading-relaxed mt-1.5">
                  {item.caption}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white border-y border-[#E1E6DE] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold text-[#2D6A4F] mb-1.5">
              {t.home.howKicker}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A241E] tracking-tight">
              {t.home.howTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#506055] mt-2 leading-relaxed">
              {t.home.howDesc}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {t.home.steps.map((step, idx) => {
              const meta = stepMeta[idx];
              const Icon = meta.icon;
              return (
                <div key={step.num} className={`pt-5 border-t-2 ${meta.border}`}>
                  <div className={`flex items-center gap-2.5 ${meta.text} mb-3`}>
                    <Icon className="w-5 h-5" />
                    <span className="font-mono text-xs font-semibold">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#1A241E]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#506055] leading-relaxed mt-2">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            <div className="rounded-2xl overflow-hidden aspect-[16/10] bg-[#E7F3EC]">
              <SafeImage
                src={FARM_IMAGES.rainField}
                alt="Monsoon rain falling on green paddy and chilli crops in India"
                fallbackTitle={t.nav.rain}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl bg-[#FBF7F3] border border-[#E6DCD2] p-7 sm:p-9 flex flex-col justify-center">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1A241E]">
                {t.home.closingTitle}
              </h3>
              <p className="text-sm sm:text-base text-[#506055] leading-relaxed mt-3">
                {t.home.closingDesc}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="px-5 py-2.5 rounded-lg border border-[#7F5539]/30 bg-white hover:bg-[#F5EDE6] text-[#6B442A] text-sm font-semibold transition-colors cursor-pointer"
                >
                  {t.home.aboutBtn}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="px-5 py-2.5 rounded-lg bg-[#1B4332] hover:bg-[#23533E] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {t.home.openDashboardBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
