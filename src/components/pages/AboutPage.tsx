import {
  ArrowRight,
  CloudRain,
  Cpu,
  Droplets,
  Eye,
  PawPrint,
  Target,
} from 'lucide-react';
import { ESP32_SAMPLE_PAYLOAD, FARM_IMAGES } from '../../data/farmData';
import { TRANSLATIONS } from '../../i18n/translations';
import type { Language, PageId } from '../../types/farmguard';
import { SafeImage } from '../SafeImage';

interface AboutPageProps {
  language: Language;
  onNavigate: (page: PageId) => void;
}

export function AboutPage({ language, onNavigate }: AboutPageProps) {
  const t = TRANSLATIONS[language];
  const sensorIcons = [
    { icon: Droplets, style: 'bg-[#E7F3EC] text-[#1B4332]' },
    { icon: PawPrint, style: 'bg-red-50 text-red-700' },
    { icon: CloudRain, style: 'bg-[#F5EDE6] text-[#7F5539]' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-12 animate-fade-up">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs font-semibold text-[#7F5539] mb-2">
            {t.aboutPage.kicker}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A241E] tracking-tight leading-tight">
            {t.aboutPage.title}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#506055] leading-relaxed">
            {t.aboutPage.p1}
          </p>
          <p className="mt-3 text-sm sm:text-base text-[#506055] leading-relaxed">
            {t.aboutPage.p2}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1B4332] hover:bg-[#23533E] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>{t.aboutPage.ctaBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#E1E6DE] min-h-[280px] bg-[#E7F3EC]">
          <SafeImage
            src={FARM_IMAGES.womenFarmers}
            alt="Indian women farmers working together in a sunlit groundnut and chilli field"
            fallbackTitle={t.brandName}
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#1B4332] text-white rounded-2xl p-8">
          <div className="w-11 h-11 rounded-xl bg-white/12 flex items-center justify-center mb-4">
            <Target className="w-5 h-5 text-[#95D5B2]" />
          </div>
          <h2 className="font-display text-xl font-bold">
            {t.aboutPage.missionTitle}
          </h2>
          <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#E7F3EC]">
            {t.aboutPage.missionQuote}
          </p>
        </div>

        <div className="bg-[#FBF7F3] border border-[#E6DCD2] text-[#1A241E] rounded-2xl p-8">
          <div className="w-11 h-11 rounded-xl bg-[#7F5539]/12 flex items-center justify-center mb-4">
            <Eye className="w-5 h-5 text-[#7F5539]" />
          </div>
          <h2 className="font-display text-xl font-bold">
            {t.aboutPage.visionTitle}
          </h2>
          <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#3D4B41]">
            {t.aboutPage.visionQuote}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#E1E6DE] min-h-[260px] bg-[#E7F3EC]">
          <SafeImage
            src={FARM_IMAGES.solarIrrigation}
            alt="Solar panels powering drip irrigation beside groundnut and cotton rows"
            fallbackTitle={t.aboutPage.sensorsTitle}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A241E] tracking-tight">
            {t.aboutPage.sensorsTitle}
          </h2>

          <div className="space-y-4">
            {t.aboutPage.sensors.map((sensor, idx) => {
              const meta = sensorIcons[idx];
              const Icon = meta.icon;
              return (
                <div key={sensor.title} className="flex items-start gap-3.5">
                  <span
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${meta.style}`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#1A241E]">
                      {sensor.title}
                    </h3>
                    <p className="text-sm text-[#506055] mt-0.5 leading-relaxed">
                      {sensor.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-[#0F291E] text-white p-7 sm:p-9 border border-[#1B4332]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#95D5B2] mb-2">
              <Cpu className="w-4 h-4" />
              <span>{t.aboutPage.roadmapKicker}</span>
            </div>
            <h2 className="font-display text-2xl font-bold">
              {t.aboutPage.roadmapTitle}
            </h2>
            <p className="mt-3 text-sm text-[#CBE3D4] leading-relaxed">
              {t.aboutPage.roadmapDesc}
            </p>
            <div className="mt-5 text-xs text-[#A8C9B5] space-y-1.5">
              {t.aboutPage.roadmapSpecs.map((spec) => (
                <div key={spec}>{spec}</div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="text-xs font-mono text-[#95D5B2] mb-2">
              {t.aboutPage.payloadLabel}
            </div>
            <pre className="p-4 rounded-xl bg-[#0A1C14] border border-[#23533E] text-xs font-mono text-[#E7F3EC] overflow-x-auto leading-relaxed">
              {ESP32_SAMPLE_PAYLOAD}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
