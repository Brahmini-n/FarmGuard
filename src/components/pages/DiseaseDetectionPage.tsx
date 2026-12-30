import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  ImagePlus,
  Loader2,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Stethoscope,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { FARM_IMAGES, formatDateTime } from '../../data/farmData';
import { DISEASE_STRINGS } from '../../i18n/diseaseStrings';
import type {
  CropDiseaseAnalysis,
  DiseaseHistoryRecord,
  DiseaseSeverity,
  Language,
} from '../../types/farmguard';
import {
  prepareCropImage,
  validateCropImageFile,
  type PreparedCropImage,
} from '../../utils/imageCompress';
import {
  deleteUserDiseaseReport,
  fetchUserDiseaseReports,
  logSystemActivity,
  saveUserDiseaseReport,
} from '../../lib/farmFirestore';
import { SafeImage } from '../SafeImage';

const MAX_HISTORY_ITEMS = 25;

function getSeverityVisual(severity: DiseaseSeverity, isHealthy: boolean) {
  if (isHealthy || severity === 'None') {
    return {
      border: 'border-[#2D6A4F]/50',
      headerBg: 'bg-[#1B4332] text-white',
      badge: 'bg-[#E7F3EC] text-[#1B4332] border-[#CBE3D4]',
      bar: 'bg-[#2D6A4F]',
      accentText: 'text-[#1B4332]',
      softBg: 'bg-[#F2F8F4] border-[#CBE3D4]',
    };
  }
  if (severity === 'High') {
    return {
      border: 'border-red-400',
      headerBg: 'bg-red-700 text-white',
      badge: 'bg-red-100 text-red-800 border-red-200',
      bar: 'bg-red-600',
      accentText: 'text-red-700',
      softBg: 'bg-red-50 border-red-200',
    };
  }
  // Low & Medium use yellow/amber warning tones
  return {
    border: 'border-amber-400',
    headerBg: 'bg-amber-600 text-white',
    badge: 'bg-amber-100 text-amber-900 border-amber-200',
    bar: 'bg-amber-500',
    accentText: 'text-amber-800',
    softBg: 'bg-amber-50 border-amber-200',
  };
}

interface DiseaseDetectionPageProps {
  language: Language;
  userUid: string;
  userName: string;
}

export function DiseaseDetectionPage({
  language,
  userUid,
  userName,
}: DiseaseDetectionPageProps) {
  const s = DISEASE_STRINGS[language];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [prepared, setPrepared] = useState<PreparedCropImage | null>(null);
  const [cropHint, setCropHint] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const [activeResult, setActiveResult] = useState<{
    analysis: CropDiseaseAnalysis;
    imageUrl: string;
    analyzedAt: string;
    fromHistory?: boolean;
  } | null>(null);

  const [history, setHistory] = useState<DiseaseHistoryRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setHistoryLoading(true);
    setHistory([]);
    setActiveResult(null);
    fetchUserDiseaseReports(userUid)
      .then((rows) => {
        if (active) setHistory(rows);
      })
      .catch(() => {
        if (active) setHistory([]);
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userUid]);

  const handleSelectedFile = async (file: File | undefined | null) => {
    if (!file) return;
    setUploadError(null);
    setApiError(null);

    const validationErr = validateCropImageFile(file);
    if (validationErr === 'INVALID_FORMAT') {
      setUploadError(s.invalidFormatErr);
      return;
    }
    if (validationErr === 'FILE_TOO_LARGE') {
      setUploadError(s.tooLargeErr);
      return;
    }

    try {
      const processed = await prepareCropImage(file);
      setPrepared(processed);
      setActiveResult(null);
    } catch {
      setUploadError(s.readErr);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    void handleSelectedFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    void handleSelectedFile(e.dataTransfer.files?.[0]);
  };

  const handleClearPhoto = () => {
    setPrepared(null);
    setUploadError(null);
    setApiError(null);
    if (activeResult && !activeResult.fromHistory) {
      setActiveResult(null);
    }
  };

  const handleAnalyze = async () => {
    if (!prepared || loading) return;
    setLoading(true);
    setApiError(null);

    try {
      const response = await fetch('/api/crop/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: prepared.base64,
          mimeType: prepared.mimeType,
          language,
          cropHint,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.analysis) {
        setApiError(data?.error || s.networkErr);
        return;
      }

      const analysis: CropDiseaseAnalysis = data.analysis;
      const nowIso = new Date().toISOString();

      setActiveResult({
        analysis,
        imageUrl: prepared.dataUrl,
        analyzedAt: nowIso,
        fromHistory: false,
      });

      // Persist recognizable crop scans privately to this user's Firestore subcollection
      if (analysis.isRecognizableCrop) {
        const record: DiseaseHistoryRecord = {
          id: `scan-${Date.now()}`,
          analyzedAt: nowIso,
          thumbnailDataUrl: prepared.thumbnailDataUrl,
          cropHint,
          analysis,
        };
        setHistory((prev) => [record, ...prev].slice(0, MAX_HISTORY_ITEMS));
        try {
          await saveUserDiseaseReport(userUid, record);
          void logSystemActivity({
            actorUid: userUid,
            actorName: userName,
            action: 'DISEASE_SCAN',
            detail: `Analyzed ${analysis.cropName || 'crop'} (${analysis.diseaseName}, ${analysis.severity}).`,
          });
        } catch {
          setApiError(
            'Report displayed below, but saving to your cloud history failed. Please check your connection.'
          );
        }
      }
    } catch {
      setApiError(s.networkErr);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenHistory = (record: DiseaseHistoryRecord) => {
    setApiError(null);
    setUploadError(null);
    setActiveResult({
      analysis: record.analysis,
      imageUrl: record.thumbnailDataUrl,
      analyzedAt: record.analyzedAt,
      fromHistory: true,
    });
    const el = document.getElementById('crop-analysis-result');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleDeleteHistory = async (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    await deleteUserDiseaseReport(userUid, id).catch(() => {});
  };

  const handleClearHistory = async () => {
    const ids = history.map((item) => item.id);
    setHistory([]);
    await Promise.all(ids.map((id) => deleteUserDiseaseReport(userUid, id).catch(() => {})));
  };

  const severityVisual = activeResult
    ? getSeverityVisual(activeResult.analysis.severity, activeResult.analysis.isHealthy)
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-10 animate-fade-up">
      {/* Split Header */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <p className="text-xs font-semibold text-[#2D6A4F] mb-2 inline-flex items-center gap-1.5">
            <Stethoscope className="w-4 h-4" />
            <span>{s.kicker}</span>
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A241E] tracking-tight">
            {s.title}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#506055] leading-relaxed max-w-2xl">
            {s.intro}
          </p>
          <p className="mt-4 text-xs text-[#6B442A] bg-[#FBF7F3] border border-[#E6DCD2] rounded-xl px-4 py-3 max-w-2xl">
            {s.noChemicalNote}
          </p>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#E1E6DE] min-h-[250px] bg-[#E7F3EC]">
          <SafeImage
            src={FARM_IMAGES.cropLeafInspect}
            alt="Indian farmer holding a rice leaf showing brown leaf spots for inspection"
            fallbackTitle={s.navShort}
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Upload + Photo Tips */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E1E6DE] p-6 sm:p-7 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1A241E]">
              {s.uploadTitle}
            </h2>
            <p className="text-sm text-[#506055] mt-1">{s.uploadSub}</p>
          </div>

          {/* Hidden Inputs */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,.jpg,.jpeg,.png"
            onChange={handleFileChange}
            className="hidden"
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Dropzone / Preview */}
          {!prepared ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              className={`rounded-2xl border-2 border-dashed p-8 sm:p-10 text-center transition-colors ${
                dragActive
                  ? 'border-[#2D6A4F] bg-[#E7F3EC]/60'
                  : 'border-[#CBD4C7] bg-[#F7F8F5] hover:border-[#2D6A4F]/60'
              }`}
            >
              <div className="w-14 h-14 rounded-2xl bg-white border border-[#E1E6DE] text-[#1B4332] mx-auto flex items-center justify-center mb-4">
                <ImagePlus className="w-7 h-7" strokeWidth={1.8} />
              </div>
              <p className="font-display text-base font-bold text-[#1A241E]">
                {s.dropPrompt}
              </p>
              <p className="text-xs text-[#506055] mt-1">{s.formatHint}</p>

              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1B4332] hover:bg-[#23533E] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>{s.chooseFileBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#2D6A4F]/35 bg-white hover:bg-[#F2F8F4] text-[#1B4332] text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>{s.cameraBtn}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden border border-[#E1E6DE] bg-[#0F291E] max-h-[420px] flex items-center justify-center">
                <img
                  src={prepared.dataUrl}
                  alt="Selected crop photograph preview"
                  className="w-full max-h-[420px] object-contain"
                />
                <button
                  type="button"
                  onClick={handleClearPhoto}
                  aria-label={s.clearPhotoBtn}
                  className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F291E]/80 hover:bg-[#0F291E] text-white text-xs font-semibold cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{s.clearPhotoBtn}</span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                <div className="flex-1">
                  <label
                    htmlFor="crop-hint-select"
                    className="block text-xs font-semibold text-[#506055] mb-1.5"
                  >
                    {s.cropHintLabel}
                  </label>
                  <select
                    id="crop-hint-select"
                    value={cropHint}
                    onChange={(e) => setCropHint(e.target.value)}
                    disabled={loading}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E1E6DE] bg-[#F7F8F5] text-sm font-medium text-[#1A241E] focus:outline-none focus:border-[#2D6A4F]"
                  >
                    <option value="">{s.autoDetect}</option>
                    {s.supportedCrops.map((crop) => (
                      <option key={crop} value={crop}>
                        {crop}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                    className="px-4 py-2.5 rounded-xl border border-[#E1E6DE] bg-white hover:bg-[#F7F8F5] text-xs font-semibold text-[#506055] disabled:opacity-50 cursor-pointer"
                  >
                    {s.chooseFileBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleAnalyze()}
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#23533E] text-white text-sm font-bold disabled:opacity-65 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{s.analyzingBtn}</span>
                      </>
                    ) : (
                      <>
                        <ScanSearch className="w-4 h-4" />
                        <span>{s.analyzeBtn}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Validation Error */}
          {uploadError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-start gap-2.5"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{uploadError}</span>
            </div>
          )}

          {/* Real API Error (Never Faked!) */}
          {apiError && (
            <div
              role="alert"
              className="p-5 rounded-xl bg-red-50 border border-red-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                <div>
                  <div className="font-display text-sm font-bold text-red-900">
                    {s.errorTitle}
                  </div>
                  <p className="text-sm text-red-800 mt-0.5">{apiError}</p>
                </div>
              </div>
              {prepared && (
                <button
                  type="button"
                  onClick={() => void handleAnalyze()}
                  className="px-4 py-2 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  {s.retryBtn}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Photo Tips + Sample Reference Image */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-2xl border border-[#E1E6DE] overflow-hidden">
            <div className="aspect-[16/10] overflow-hidden bg-[#E7F3EC]">
              <SafeImage
                src={FARM_IMAGES.tomatoChilliLeaves}
                alt="Healthy and curled green chilli and tomato leaves in Indian farm rows"
                fallbackTitle={s.photoTipsTitle}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5">
              <h3 className="font-display text-base font-bold text-[#1A241E]">
                {s.photoTipsTitle}
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#506055] leading-relaxed">
                {s.photoTips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2D6A4F] shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-[#F2F8F4] border border-[#CBE3D4] rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-[#1B4332]">
              {s.supportedTitle}
            </h3>
            <div>
              <div className="text-[11px] font-semibold text-[#506055] mb-1">
                {s.supportedCropsLabel}
              </div>
              <p className="text-xs text-[#1A241E] leading-relaxed">
                {s.supportedCrops.join(' · ')}
              </p>
            </div>
            <div className="pt-2 border-t border-[#CBE3D4]">
              <div className="text-[11px] font-semibold text-[#506055] mb-1">
                {s.commonDiseasesLabel}
              </div>
              <p className="text-xs text-[#1A241E] leading-relaxed">
                {s.commonDiseases.join(' · ')}
              </p>
            </div>
          </div>
        </aside>
      </section>

      {/* Analysis Result Card */}
      {activeResult && (
        <section id="crop-analysis-result" className="animate-fade-up">
          {!activeResult.analysis.isRecognizableCrop ? (
            <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-6 sm:p-8 flex flex-col md:flex-row items-start gap-6">
              <div className="w-full md:w-56 aspect-[4/3] rounded-xl overflow-hidden border border-amber-200 shrink-0 bg-white">
                <img
                  src={activeResult.imageUrl}
                  alt="Uploaded unclear crop image"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-amber-900 font-bold text-sm">
                  <AlertTriangle className="w-5 h-5" />
                  <span>{s.unclearTitle}</span>
                </div>
                <p className="text-sm text-amber-950/90 leading-relaxed">
                  {activeResult.analysis.unclearReason || s.unclearSub}
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    {s.chooseFileBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="px-4 py-2.5 rounded-lg border border-amber-300 bg-white hover:bg-amber-100 text-amber-900 text-xs font-semibold cursor-pointer"
                  >
                    {s.cameraBtn}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <article
              className={`rounded-2xl bg-white border-2 overflow-hidden shadow-sm ${severityVisual?.border}`}
            >
              {/* Colored Result Header */}
              <div className={`px-6 py-5 ${severityVisual?.headerBg}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {activeResult.analysis.isHealthy ||
                    activeResult.analysis.severity === 'None' ? (
                      <ShieldCheck className="w-7 h-7 shrink-0" />
                    ) : (
                      <ShieldAlert className="w-7 h-7 shrink-0" />
                    )}
                    <div>
                      <div className="text-xs opacity-90">
                        {activeResult.fromHistory
                          ? `${s.viewingSavedNote} ${formatDateTime(activeResult.analyzedAt, language)}`
                          : formatDateTime(activeResult.analyzedAt, language)}
                      </div>
                      <h2 className="font-display text-xl sm:text-2xl font-bold">
                        {activeResult.analysis.diseaseName}
                      </h2>
                    </div>
                  </div>
                  <div className="text-sm font-bold bg-white/18 px-3.5 py-1.5 rounded-lg self-start sm:self-center">
                    {s.severityValues[activeResult.analysis.severity]}
                  </div>
                </div>
              </div>

              {/* Result Body */}
              <div className="p-6 sm:p-8 space-y-7">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  <div className="md:col-span-4 rounded-xl overflow-hidden border border-[#E1E6DE] aspect-[4/3] bg-[#0F291E]">
                    <img
                      src={activeResult.imageUrl}
                      alt={activeResult.analysis.cropName}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="md:col-span-8 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-3.5 rounded-xl bg-[#F7F8F5] border border-[#E1E6DE]">
                        <div className="text-xs text-[#506055]">
                          {s.detectedCropLabel}
                        </div>
                        <div className="font-display text-base font-bold text-[#1A241E] mt-0.5">
                          {activeResult.analysis.cropName}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#F7F8F5] border border-[#E1E6DE]">
                        <div className="text-xs text-[#506055]">
                          {s.severityLabel}
                        </div>
                        <div
                          className={`font-display text-base font-bold mt-0.5 ${severityVisual?.accentText}`}
                        >
                          {s.severityValues[activeResult.analysis.severity]}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#F7F8F5] border border-[#E1E6DE]">
                        <div className="text-xs text-[#506055]">
                          {s.confidenceLabel}
                        </div>
                        <div className="font-mono text-base font-bold text-[#1A241E] tabular-nums mt-0.5">
                          {activeResult.analysis.confidencePct}%
                        </div>
                      </div>
                    </div>

                    {/* Confidence Bar */}
                    <div>
                      <div className="h-2.5 w-full rounded-full bg-[#E8ECE6] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${severityVisual?.bar}`}
                          style={{
                            width: `${activeResult.analysis.confidencePct}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className={`p-4 rounded-xl border ${severityVisual?.softBg}`}>
                      <div className="text-xs font-bold text-[#1A241E] mb-1">
                        {s.summaryTitle}
                      </div>
                      <p className="text-sm text-[#394A3F] leading-relaxed">
                        {activeResult.analysis.summaryExplanation}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Detailed Guidance Columns */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                  {activeResult.analysis.symptoms.length > 0 && (
                    <div className="p-5 rounded-xl bg-[#F7F8F5] border border-[#E1E6DE]">
                      <h3 className="font-display text-sm font-bold text-[#1A241E] mb-2.5">
                        {s.symptomsTitle}
                      </h3>
                      <ul className="space-y-2 text-sm text-[#394A3F]">
                        {activeResult.analysis.symptoms.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#7F5539] shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeResult.analysis.immediateActions.length > 0 && (
                    <div className="p-5 rounded-xl bg-[#F7F8F5] border border-[#E1E6DE]">
                      <h3 className="font-display text-sm font-bold text-[#1A241E] mb-2.5">
                        {s.immediateTitle}
                      </h3>
                      <ul className="space-y-2 text-sm text-[#394A3F]">
                        {activeResult.analysis.immediateActions.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#2D6A4F] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeResult.analysis.cropCare.length > 0 && (
                    <div className="p-5 rounded-xl bg-[#F7F8F5] border border-[#E1E6DE]">
                      <h3 className="font-display text-sm font-bold text-[#1A241E] mb-2.5">
                        {s.careTitle}
                      </h3>
                      <ul className="space-y-2 text-sm text-[#394A3F]">
                        {activeResult.analysis.cropCare.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <Sprout className="w-4 h-4 text-[#2D6A4F] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeResult.analysis.preventionMethods.length > 0 && (
                    <div className="p-5 rounded-xl bg-[#F7F8F5] border border-[#E1E6DE]">
                      <h3 className="font-display text-sm font-bold text-[#1A241E] mb-2.5">
                        {s.preventionTitle}
                      </h3>
                      <ul className="space-y-2 text-sm text-[#394A3F]">
                        {activeResult.analysis.preventionMethods.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <ShieldCheck className="w-4 h-4 text-[#1B4332] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Expert Advice + Mandatory Disclaimer */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[#F2F8F4] border border-[#CBE3D4]">
                    <div className="text-xs font-bold text-[#1B4332] mb-1">
                      {s.expertTitle}
                    </div>
                    <p className="text-xs sm:text-sm text-[#394A3F] leading-relaxed">
                      {activeResult.analysis.whenToContactExpert}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FBF7F3] border border-[#E6DCD2]">
                    <p className="text-xs text-[#6B442A] leading-relaxed font-medium">
                      {activeResult.analysis.disclaimer || s.defaultDisclaimer}
                    </p>
                    <p className="text-xs text-[#7F5539] mt-1.5">
                      {s.noChemicalNote}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          )}
        </section>
      )}

      {/* Disease History */}
      <section className="bg-white rounded-2xl border border-[#E1E6DE] overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[#E1E6DE] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A241E]">
              {s.historyTitle}
            </h2>
            <p className="text-sm text-[#506055] mt-0.5">{s.historySub}</p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={handleClearHistory}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E1E6DE] text-xs font-semibold text-[#506055] hover:bg-[#F7F8F5] hover:text-red-700 cursor-pointer self-start sm:self-center"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{s.clearHistoryBtn}</span>
            </button>
          )}
        </div>

        {historyLoading ? (
          <div className="px-6 py-10 flex items-center justify-center gap-2 text-sm text-[#506055]">
            <Loader2 className="w-4 h-4 animate-spin text-[#1B4332]" />
            <span>Loading your private disease reports...</span>
          </div>
        ) : history.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#F2F8F4] text-[#2D6A4F] mx-auto flex items-center justify-center mb-3">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="font-display text-base font-semibold text-[#1A241E]">
              {s.emptyHistoryTitle}
            </h3>
            <p className="text-sm text-[#506055] mt-1 max-w-md mx-auto">
              {s.emptyHistoryDesc}
            </p>
          </div>
        ) : (
          <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {history.map((rec) => {
              const vis = getSeverityVisual(rec.analysis.severity, rec.analysis.isHealthy);
              return (
                <article
                  key={rec.id}
                  className="rounded-xl border border-[#E1E6DE] bg-[#FAFBF9] overflow-hidden flex flex-col"
                >
                  <div className="flex items-start gap-3 p-4">
                    <img
                      src={rec.thumbnailDataUrl}
                      alt={rec.analysis.cropName}
                      className="w-16 h-16 rounded-lg object-cover border border-[#E1E6DE] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-sm font-bold text-[#1A241E] truncate">
                        {rec.analysis.diseaseName}
                      </div>
                      <div className="text-xs text-[#506055] truncate mt-0.5">
                        {rec.analysis.cropName} ·{' '}
                        <span className="font-mono tabular-nums">
                          {rec.analysis.confidencePct}%
                        </span>
                      </div>
                      <div className={`text-xs font-semibold mt-1 ${vis.accentText}`}>
                        {s.severityValues[rec.analysis.severity]}
                      </div>
                    </div>
                  </div>
                  <div className="mt-auto px-4 py-3 border-t border-[#E1E6DE] bg-white flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[11px] text-[#506055] tabular-nums truncate">
                      {formatDateTime(rec.analyzedAt, language)}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenHistory(rec)}
                        className="font-semibold text-[#1B4332] hover:text-[#2D6A4F] cursor-pointer"
                      >
                        {s.viewReportBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteHistory(rec.id)}
                        aria-label={s.deleteBtn}
                        className="text-[#6B7A70] hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
