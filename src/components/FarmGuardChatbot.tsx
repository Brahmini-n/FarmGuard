import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Copy,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Sprout,
  Trash2,
  X,
} from 'lucide-react';
import { getSoilStatus } from '../data/farmData';
import {
  clearUserChatMessages,
  fetchUserChatMessages,
  fetchUserDiseaseReports,
  fetchUserFarmPlans,
  saveUserChatMessage,
} from '../lib/farmFirestore';
import type {
  AlertEvent,
  ChatLanguage,
  ChatMessage,
  FarmChatContext,
  Language,
  PageId,
  SensorSnapshot,
  SensorSourceMode,
  UserProfile,
} from '../types/farmguard';

interface FarmGuardChatbotProps {
  appLanguage: Language;
  isAuthenticated: boolean;
  userUid: string | null;
  profile: UserProfile | null;
  mode: SensorSourceMode;
  sensor: SensorSnapshot;
  alerts: AlertEvent[];
  onNavigate: (page: PageId) => void;
}

const SUGGESTED_QUESTIONS: Record<ChatLanguage, string[]> = {
  en: [
    'How can I improve soil health?',
    'Why are my crop leaves turning yellow?',
    'How do I protect my farm from animals?',
    'Which crops are suitable for my land?',
    'How can I save water?',
    'How does integrated farming work?',
  ],
  te: [
    'నేల ఆరోగ్యాన్ని ఎలా మెరుగుపరచాలి?',
    'నా పంట ఆకులు ఎందుకు పసుపు రంగులోకి మారుతున్నాయి?',
    'జంతువుల నుండి నా పొలాన్ని ఎలా రక్షించుకోవాలి?',
    'నా భూమికి ఏ పంటలు అనుకూలం?',
    'నీటిని ఎలా ఆదా చేయవచ్చు?',
    'సమీకృత వ్యవసాయం (Integrated Farming) ఎలా పనిచేస్తుంది?',
  ],
};

const PAGE_LINK_LABELS: Record<ChatLanguage, Partial<Record<PageId, string>>> = {
  en: {
    dashboard: 'Farmer Dashboard',
    soil: 'Soil Moisture',
    rain: 'Rain Monitoring',
    security: 'Animal Alerts',
    disease: 'Crop Disease Detection',
    planner: 'Smart Farm Planner',
    awareness: 'Farmer Awareness',
  },
  te: {
    dashboard: 'రైతు డ్యాష్‌బోర్డ్',
    soil: 'నేల తేమ పర్యవేక్షణ',
    rain: 'వర్షం పర్యవేక్షణ',
    security: 'జంతువుల రక్షణ',
    disease: 'పంట వ్యాధి గుర్తింపు',
    planner: 'స్మార్ట్ ఫార్మ్ ప్లానర్',
    awareness: 'రైతు అవగాహన',
  },
};

const UI_COPY: Record<
  ChatLanguage,
  {
    title: string;
    subtitle: string;
    welcome: string;
    suggestionsHeading: string;
    inputPlaceholder: string;
    typing: string;
    clearConfirm: string;
    yes: string;
    no: string;
    copied: string;
    copy: string;
    retry: string;
    connectedBadge: string;
    demoNote: string;
    guestNote: string;
    signInLink: string;
    safetyNote: string;
    followUpHeading: string;
  }
> = {
  en: {
    title: 'FarmGuard AI',
    subtitle: 'Your Personal Smart Farming Assistant',
    welcome:
      'Namaste! I am FarmGuard AI. Ask me about crop diseases, soil moisture, irrigation, animal protection, integrated farming, or planning your land in simple English or Telugu.',
    suggestionsHeading: 'Quick questions to start',
    inputPlaceholder: 'Ask about crops, soil, water, animals...',
    typing: 'FarmGuard AI is thinking...',
    clearConfirm: 'Clear chat history?',
    yes: 'Clear',
    no: 'Cancel',
    copied: 'Copied',
    copy: 'Copy',
    retry: 'Retry',
    connectedBadge: 'Connected to your private farm data',
    demoNote: 'Demo Mode',
    guestNote: 'Sign in to save chat history & connect your farm readings.',
    signInLink: 'Sign in',
    safetyNote:
      'AI advice is preliminary. Always consult your local Agricultural Officer / KVK for serious crop problems.',
    followUpHeading: 'Follow-up ideas',
  },
  te: {
    title: 'FarmGuard AI',
    subtitle: 'మీ వ్యక్తిగత స్మార్ట్ వ్యవసాయ సహాయకుడు',
    welcome:
      'నమస్కారం! నేను FarmGuard AI. పంట వ్యాధులు, నేల తేమ, నీటిపారుదల, జంతువుల రక్షణ, సమీకృత వ్యవసాయం లేదా మీ పొలం ప్రణాళిక గురించి సులభమైన తెలుగు లేదా ఇంగ్లీష్‌లో అడగండి.',
    suggestionsHeading: 'ప్రారంభించడానికి కొన్ని ప్రశ్నలు',
    inputPlaceholder: 'పంటలు, నేల, నీరు, జంతువుల గురించి అడగండి...',
    typing: 'FarmGuard AI ఆలోచిస్తోంది...',
    clearConfirm: 'చాట్ చరిత్రను తొలగించాలా?',
    yes: 'తొలగించు',
    no: 'రద్దు',
    copied: 'కాపీ అయింది',
    copy: 'కాపీ',
    retry: 'మళ్లీ ప్రయత్నించు',
    connectedBadge: 'మీ వ్యక్తిగత పొలం డేటాతో కనెక్ట్ చేయబడింది',
    demoNote: 'డెమో మోడ్',
    guestNote: 'చాట్ చరిత్రను సేవ్ చేయడానికి మరియు మీ పొలం డేటా చూడటానికి సైన్ ఇన్ చేయండి.',
    signInLink: 'సైన్ ఇన్',
    safetyNote:
      'AI సలహా ప్రాథమికమైనది మాత్రమే. తీవ్రమైన పంట సమస్యలకు మీ స్థానిక వ్యవసాయ అధికారి / KVK ను సంప్రదించండి.',
    followUpHeading: 'తదుపరి ప్రశ్నలు',
  },
};

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function FarmGuardChatbot({
  appLanguage,
  isAuthenticated,
  userUid,
  profile,
  mode,
  sensor,
  alerts,
  onNavigate,
}: FarmGuardChatbotProps) {
  const [open, setOpen] = useState(false);
  const [chatLang, setChatLang] = useState<ChatLanguage>(
    appLanguage === 'te' ? 'te' : 'en'
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedText, setLastFailedText] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Lazy-loaded private farmer context (disease reports + latest farm plan)
  const [diseaseReportsSummary, setDiseaseReportsSummary] = useState<
    FarmChatContext['recentDiseaseReports']
  >([]);
  const [latestPlanSummary, setLatestPlanSummary] =
    useState<FarmChatContext['recentFarmPlan']>(null);
  const loadedContextUidRef = useRef<string | null>(null);
  const loadedHistoryUidRef = useRef<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const copy = UI_COPY[chatLang];

  // Sync chat language gently when user switches site language to Telugu/English
  useEffect(() => {
    if (appLanguage === 'te') setChatLang('te');
    else if (appLanguage === 'en') setChatLang('en');
  }, [appLanguage]);

  // Clear private state on logout
  useEffect(() => {
    if (!isAuthenticated || !userUid) {
      if (loadedHistoryUidRef.current !== null) {
        setMessages([]);
      }
      loadedHistoryUidRef.current = null;
      loadedContextUidRef.current = null;
      setDiseaseReportsSummary([]);
      setLatestPlanSummary(null);
    }
  }, [isAuthenticated, userUid]);

  // Load private chat history + personal reports/plans when chat is opened while signed in
  useEffect(() => {
    if (!open || !isAuthenticated || !userUid || !profile) return;
    if (profile.accountStatus === 'suspended') return;

    if (loadedHistoryUidRef.current !== userUid) {
      loadedHistoryUidRef.current = userUid;
      setLoadingHistory(true);
      fetchUserChatMessages(userUid)
        .then((list) => {
          setMessages(list);
        })
        .catch(() => {
          // Non-blocking: user can still chat even if history list fails
        })
        .finally(() => {
          setLoadingHistory(false);
        });
    }

    if (loadedContextUidRef.current !== userUid) {
      loadedContextUidRef.current = userUid;
      Promise.all([
        fetchUserDiseaseReports(userUid).catch(() => []),
        fetchUserFarmPlans(userUid).catch(() => []),
      ]).then(([reports, plans]) => {
        setDiseaseReportsSummary(
          reports.slice(0, 3).map((r) => ({
            cropName: r.analysis.cropName,
            diseaseName: r.analysis.diseaseName,
            isHealthy: r.analysis.isHealthy,
            severity: r.analysis.severity,
            confidencePct: r.analysis.confidencePct,
            analyzedAt: r.analyzedAt,
            summaryExplanation: r.analysis.summaryExplanation,
          }))
        );
        if (plans.length > 0) {
          const latest = plans[0];
          setLatestPlanSummary({
            name: latest.name,
            totalAreaDisplay: latest.result.totalAreaDisplay,
            generatedBy: latest.result.generatedBy,
            summary: latest.result.summary,
            updatedAt: latest.updatedAt,
          });
        } else {
          setLatestPlanSummary(null);
        }
      });
    }
  }, [open, isAuthenticated, userUid, profile]);

  // Scroll to bottom when new messages arrive or typing starts
  useEffect(() => {
    if (!open) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [open, messages, sending, errorMsg]);

  // Focus input when opened
  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [open]);

  const buildFarmerContext = (): FarmChatContext => {
    if (!isAuthenticated || !userUid || !profile) {
      return { isAuthenticated: false };
    }
    const soil = getSoilStatus(sensor.moisturePct);
    return {
      isAuthenticated: true,
      farmerName: profile.fullName,
      village: profile.village,
      state: profile.state,
      mode,
      sensor: {
        moisturePct: sensor.moisturePct,
        soilStatus: soil.status,
        rainDetected: sensor.rainDetected,
        rainRateMmHr: sensor.rainRateMmHr,
        animalDetected: sensor.animalDetected,
        detectedAnimal: sensor.detectedAnimal,
        detectedZone: sensor.detectedZone,
        source: sensor.source,
        hardwareConnected: sensor.hardwareConnected,
        updatedAt: sensor.updatedAt,
      },
      recentAlerts: alerts.slice(0, 4).map((a) => ({
        type: a.type,
        title: a.title,
        severity: a.severity,
        acknowledged: a.acknowledged,
        timestamp: a.timestamp,
      })),
      recentDiseaseReports: diseaseReportsSummary,
      recentFarmPlan: latestPlanSummary,
    };
  };

  const handleSend = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || sending) return;

    setErrorMsg(null);
    setLastFailedText(null);
    setInput('');
    setConfirmClear(false);

    const userMsg: ChatMessage = {
      id: makeId('u'),
      role: 'user',
      content: text,
      language: chatLang,
      createdAt: new Date().toISOString(),
      followUps: [],
      suggestedPageIds: [],
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setSending(true);

    if (isAuthenticated && userUid) {
      void saveUserChatMessage(userUid, userMsg).catch(() => {});
    }

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language: chatLang,
          history: messages.slice(-10).map((m) => ({
            role: m.role,
            content: m.content,
          })),
          farmerContext: buildFarmerContext(),
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        reply?: string;
        followUps?: string[];
        suggestedPageIds?: PageId[];
        error?: string;
      };

      if (!response.ok || !payload.reply) {
        setErrorMsg(
          payload.error ||
            (chatLang === 'te'
              ? 'ఇప్పుడు FarmGuard AI అందుబాటులో లేదు. దయచేసి మళ్లీ ప్రయత్నించండి.'
              : 'FarmGuard AI could not respond right now. Please try again.')
        );
        setLastFailedText(text);
        return;
      }

      const botMsg: ChatMessage = {
        id: makeId('a'),
        role: 'assistant',
        content: payload.reply,
        language: chatLang,
        createdAt: new Date().toISOString(),
        followUps: Array.isArray(payload.followUps) ? payload.followUps : [],
        suggestedPageIds: Array.isArray(payload.suggestedPageIds)
          ? payload.suggestedPageIds
          : [],
      };

      setMessages((prev) => [...prev, botMsg]);

      if (isAuthenticated && userUid) {
        void saveUserChatMessage(userUid, botMsg).catch(() => {});
      }
    } catch {
      setErrorMsg(
        chatLang === 'te'
          ? 'నెట్‌వర్క్ లోపం ఏర్పడింది. మీ ఇంటర్నెట్ కనెక్షన్ తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.'
          : 'Network error while reaching FarmGuard AI. Please check your connection and try again.'
      );
      setLastFailedText(text);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleSend(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend(input);
    }
  };

  const handleCopy = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(msg.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === msg.id ? null : prev)), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleClearHistory = async () => {
    setClearing(true);
    const ids = messages.map((m) => m.id);
    setMessages([]);
    setErrorMsg(null);
    setLastFailedText(null);
    setConfirmClear(false);
    if (isAuthenticated && userUid && ids.length > 0) {
      await clearUserChatMessages(userUid, ids).catch(() => {});
    }
    setClearing(false);
  };

  const handleQuickNavigate = (pageId: PageId) => {
    onNavigate(pageId);
    if (window.innerWidth < 768) {
      setOpen(false);
    }
  };

  const lastAssistantMsg =
    messages.length > 0 && messages[messages.length - 1].role === 'assistant'
      ? messages[messages.length - 1]
      : null;

  return (
    <>
      {/* Floating Chat Trigger Button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open FarmGuard AI Assistant"
          className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 pl-3.5 pr-4 py-3 rounded-full bg-[#1B4332] hover:bg-[#23533E] text-white shadow-xl border border-[#40916C]/50 transition-all duration-200 hover:scale-[1.03] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2D6A4F]"
        >
          <span className="relative w-8 h-8 rounded-full bg-[#40916C] flex items-center justify-center shrink-0">
            <Sprout className="w-4 h-4 text-white" />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#95D5B2] ring-2 ring-[#1B4332]" />
          </span>
          <span className="text-left leading-tight hidden sm:block">
            <span className="block font-display text-xs font-bold">
              FarmGuard AI
            </span>
            <span className="block text-[10px] text-[#CBE3D4]">
              {chatLang === 'te' ? 'సహాయం అడగండి' : 'Ask anything'}
            </span>
          </span>
          <MessageSquare className="w-4 h-4 sm:hidden" />
        </button>
      )}

      {/* Responsive Chat Window */}
      {open && (
        <section
          role="dialog"
          aria-label="FarmGuard AI Assistant"
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:bottom-5 sm:right-5 z-50 sm:w-[410px] h-[min(640px,calc(100vh-2rem))] rounded-3xl bg-white border border-[#C9DEC9] shadow-2xl flex flex-col overflow-hidden animate-fade-up"
        >
          {/* Header */}
          <header className="bg-[#1B4332] text-white px-4 py-3.5 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-[#2D6A4F] border border-[#52B788]/40 flex items-center justify-center shrink-0 relative">
                <Sprout className="w-5 h-5 text-[#95D5B2]" />
                <Sparkles className="w-3 h-3 text-amber-300 absolute -top-1 -right-1" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-sm font-bold leading-tight truncate">
                  {copy.title}
                </h2>
                <p className="text-[11px] text-[#CBE3D4] truncate">
                  {copy.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Language Switcher EN / Telugu */}
              <div
                className="inline-flex items-center p-0.5 rounded-lg bg-[#0F291E] border border-[#2D6A4F]"
                role="group"
                aria-label="Chat language"
              >
                <button
                  type="button"
                  onClick={() => setChatLang('en')}
                  className={`px-2 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                    chatLang === 'en'
                      ? 'bg-[#52B788] text-[#0F291E]'
                      : 'text-[#CBE3D4] hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setChatLang('te')}
                  className={`px-2 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                    chatLang === 'te'
                      ? 'bg-[#52B788] text-[#0F291E]'
                      : 'text-[#CBE3D4] hover:text-white'
                  }`}
                >
                  తెలుగు
                </button>
              </div>

              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setConfirmClear((v) => !v)}
                  title="Clear chat history"
                  aria-label="Clear chat history"
                  className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center text-[#CBE3D4] hover:text-white cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close FarmGuard AI"
                className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center text-[#CBE3D4] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Context Status Bar */}
          <div className="px-4 py-2 bg-[#F2F8F4] border-b border-[#DCE8DF] flex items-center justify-between gap-2 text-[11px] shrink-0">
            {isAuthenticated && profile ? (
              <>
                <span className="inline-flex items-center gap-1.5 text-[#1B4332] font-semibold truncate">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2D6A4F] shrink-0" />
                  <span className="truncate">{copy.connectedBadge}</span>
                </span>
                {mode === 'demo' && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-bold text-[10px] shrink-0">
                    {copy.demoNote}
                  </span>
                )}
              </>
            ) : (
              <>
                <span className="text-[#506055] truncate">{copy.guestNote}</span>
                <button
                  type="button"
                  onClick={() => handleQuickNavigate('login')}
                  className="text-[#1B4332] font-bold underline underline-offset-2 shrink-0 cursor-pointer"
                >
                  {copy.signInLink}
                </button>
              </>
            )}
          </div>

          {/* Inline Clear Confirmation */}
          {confirmClear && (
            <div className="px-4 py-2.5 bg-red-50 border-b border-red-200 flex items-center justify-between gap-2 text-xs shrink-0">
              <span className="font-semibold text-red-800">
                {copy.clearConfirm}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleClearHistory()}
                  disabled={clearing}
                  className="px-2.5 py-1 rounded-md bg-red-600 hover:bg-red-700 text-white font-semibold cursor-pointer"
                >
                  {clearing ? '...' : copy.yes}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-1 rounded-md bg-white border border-red-200 text-red-800 font-semibold cursor-pointer"
                >
                  {copy.no}
                </button>
              </div>
            </div>
          )}

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[#F9FBF8]">
            {loadingHistory ? (
              <div className="h-full flex flex-col items-center justify-center gap-2 text-xs text-[#506055]">
                <Loader2 className="w-5 h-5 animate-spin text-[#2D6A4F]" />
                <span>Loading your chat history...</span>
              </div>
            ) : (
              <>
                {/* Welcome Card */}
                <div className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-xl bg-[#1B4332] text-[#95D5B2] flex items-center justify-center shrink-0 mt-0.5">
                    <Sprout className="w-4 h-4" />
                  </div>
                  <div className="rounded-2xl rounded-tl-md bg-white border border-[#DCE5DA] px-3.5 py-3 text-xs sm:text-[13px] text-[#1A241E] leading-relaxed shadow-xs">
                    <p>{copy.welcome}</p>
                  </div>
                </div>

                {/* Starter Smart Suggestions */}
                {messages.length === 0 && (
                  <div className="pl-9 space-y-2">
                    <p className="text-[11px] font-bold text-[#506055]">
                      {copy.suggestionsHeading}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {SUGGESTED_QUESTIONS[chatLang].map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => void handleSend(q)}
                          className="text-left text-[11.5px] font-medium px-3 py-1.5 rounded-xl bg-white hover:bg-[#E7F3EC] text-[#1B4332] border border-[#C9DEC9] transition-colors cursor-pointer"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Conversation Thread */}
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  const msgLang = msg.language === 'te' ? 'te' : 'en';
                  return (
                    <div
                      key={msg.id}
                      className={`flex items-start gap-2.5 ${
                        isUser ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {!isUser && (
                        <div className="w-7 h-7 rounded-xl bg-[#1B4332] text-[#95D5B2] flex items-center justify-center shrink-0 mt-0.5">
                          <Sprout className="w-4 h-4" />
                        </div>
                      )}

                      <div
                        className={`max-w-[85%] space-y-2 ${
                          isUser ? 'items-end flex flex-col' : ''
                        }`}
                      >
                        <div
                          className={`rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words ${
                            isUser
                              ? 'bg-[#1B4332] text-white rounded-tr-md'
                              : 'bg-white border border-[#DCE5DA] text-[#1A241E] rounded-tl-md shadow-xs'
                          }`}
                        >
                          {msg.content}
                        </div>

                        {!isUser && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleCopy(msg)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-semibold text-[#506055] hover:text-[#1B4332] hover:bg-[#E7F3EC] transition-colors cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="w-3 h-3 text-[#2D6A4F]" />
                                  <span className="text-[#1B4332]">{copy.copied}</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>{copy.copy}</span>
                                </>
                              )}
                            </button>

                            {(msg.suggestedPageIds ?? []).map((pid) => {
                              const label =
                                PAGE_LINK_LABELS[msgLang][pid] ??
                                PAGE_LINK_LABELS.en[pid];
                              if (!label) return null;
                              return (
                                <button
                                  key={pid}
                                  type="button"
                                  onClick={() => handleQuickNavigate(pid)}
                                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#E7F3EC] hover:bg-[#D4EBDD] text-[#1B4332] border border-[#B7DBC6] text-[10.5px] font-bold transition-colors cursor-pointer"
                                >
                                  <span>{label}</span>
                                  <ArrowUpRight className="w-3 h-3" />
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Suggested Follow-Ups */}
                {!sending &&
                  lastAssistantMsg &&
                  (lastAssistantMsg.followUps?.length ?? 0) > 0 && (
                    <div className="pl-9 space-y-1.5">
                      <p className="text-[10.5px] font-bold text-[#506055]">
                        {copy.followUpHeading}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {lastAssistantMsg.followUps?.map((fq) => (
                          <button
                            key={fq}
                            type="button"
                            onClick={() => void handleSend(fq)}
                            className="text-left text-[11px] font-medium px-2.5 py-1 rounded-lg bg-[#F2F8F4] hover:bg-[#E7F3EC] text-[#1B4332] border border-[#C9DEC9] transition-colors cursor-pointer"
                          >
                            {fq}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Typing Animation */}
                {sending && (
                  <div className="flex items-start gap-2.5">
                    <div className="w-7 h-7 rounded-xl bg-[#1B4332] text-[#95D5B2] flex items-center justify-center shrink-0 mt-0.5">
                      <Sprout className="w-4 h-4" />
                    </div>
                    <div className="rounded-2xl rounded-tl-md bg-white border border-[#DCE5DA] px-4 py-3 flex items-center gap-2 shadow-xs">
                      <span className="flex items-center gap-1" aria-hidden="true">
                        <span className="w-2 h-2 rounded-full bg-[#2D6A4F] animate-bounce [animation-delay:-0.2s]" />
                        <span className="w-2 h-2 rounded-full bg-[#40916C] animate-bounce [animation-delay:-0.1s]" />
                        <span className="w-2 h-2 rounded-full bg-[#74C69D] animate-bounce" />
                      </span>
                      <span className="text-[11px] font-medium text-[#506055]">
                        {copy.typing}
                      </span>
                    </div>
                  </div>
                )}

                {/* Honest Error Card */}
                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-2xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 space-y-2"
                  >
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                      <p className="leading-relaxed">{errorMsg}</p>
                    </div>
                    {lastFailedText && (
                      <button
                        type="button"
                        onClick={() => void handleSend(lastFailedText)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-red-300 text-red-800 font-semibold text-[11px] hover:bg-red-100 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{copy.retry}</span>
                      </button>
                    )}
                  </div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input Footer */}
          <footer className="bg-white border-t border-[#E1E6DE] p-3 space-y-2 shrink-0">
            <form onSubmit={handleSubmit} className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                maxLength={1200}
                placeholder={copy.inputPlaceholder}
                aria-label={copy.inputPlaceholder}
                disabled={sending}
                className="flex-1 max-h-24 resize-none px-3.5 py-2.5 rounded-2xl border border-[#DCE1D9] bg-[#F7F8F5] text-xs sm:text-sm text-[#1A241E] placeholder:text-[#76867B] focus:outline-none focus:border-[#2D6A4F] focus:bg-white"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="w-10 h-10 rounded-2xl bg-[#1B4332] hover:bg-[#23533E] disabled:opacity-45 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                {sending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>
            <p className="text-[10px] text-[#6B7A70] text-center leading-tight">
              {copy.safetyNote}
            </p>
          </footer>
        </section>
      )}
    </>
  );
}
