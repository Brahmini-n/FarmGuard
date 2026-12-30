import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  Compass,
  Download,
  Droplets,
  FolderOpen,
  Info,
  Layers,
  Loader2,
  Pencil,
  RefreshCw,
  Ruler,
  ShieldAlert,
  Sparkles,
  Sprout,
  Trash2,
} from 'lucide-react';
import { FARM_IMAGES } from '../../data/farmData';
import {
  deleteUserFarmPlan,
  fetchUserFarmPlans,
  logSystemActivity,
  saveUserFarmPlan,
} from '../../lib/farmFirestore';
import type { Language } from '../../types/farmguard';
import type {
  FarmActivityKey,
  FarmGoal,
  FarmPlanResult,
  FarmPlannerInput,
  FarmZoneAllocation,
  FarmZoneKey,
  LabourAvailability,
  LandShape,
  LandUnit,
  SavedFarmPlan,
  SoilCategory,
  SuitabilityLevel,
  WaterSource,
} from '../../types/farmPlanner';
import {
  ACTIVITY_META,
  ALL_ACTIVITY_KEYS,
  buildRuleBasedFarmPlan,
  convertToAcres,
  CROP_OPTIONS,
  formatArea,
  GOAL_LABELS,
  LABOUR_LABELS,
  SOIL_LABELS,
  UNIT_LABELS,
  WATER_LABELS,
} from '../../utils/farmPlannerMath';
import { downloadFarmPlanPdf } from '../../utils/farmPlannerPdf';
import { FarmLayoutCanvas } from '../planner/FarmLayoutCanvas';

interface FarmPlannerPageProps {
  language: Language;
  userUid: string;
  userName: string;
  defaultVillage?: string;
  defaultState?: string;
}

const SUITABILITY_STYLES: Record<SuitabilityLevel, string> = {
  Recommended: 'bg-[#E7F3EC] text-[#1B4332] border-[#B7DBC6]',
  Conditional: 'bg-amber-50 text-amber-900 border-amber-200',
  'Limited by resources': 'bg-red-50 text-red-800 border-red-200',
};

const SHAPE_OPTIONS: { value: LandShape; label: string; hint: string }[] = [
  { value: 'rectangle', label: 'Rectangle', hint: 'Standard elongated plot' },
  { value: 'square', label: 'Square', hint: 'Equal length & width' },
  { value: 'irregular', label: 'Irregular', hint: 'Uneven village boundary' },
];

export function FarmPlannerPage({
  language: _language,
  userUid,
  userName,
  defaultVillage = '',
  defaultState = 'Andhra Pradesh',
}: FarmPlannerPageProps) {
  const [form, setForm] = useState<FarmPlannerInput>({
    totalArea: 2,
    unit: 'acres',
    shape: 'rectangle',
    lengthFt: null,
    widthFt: null,
    village: defaultVillage,
    district: '',
    state: defaultState || 'Andhra Pradesh',
    waterSource: 'borewell',
    soilType: 'red',
    budgetInr: 150000,
    labour: 'small_team',
    cropChoices: ['Rice (Paddy)', 'Vegetables'],
    activities: ['crops', 'vegetables', 'dairy', 'vermicompost', 'agroforestry'],
    goal: 'mixed',
  });

  const [formOpen, setFormOpen] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [plan, setPlan] = useState<FarmPlanResult | null>(null);
  const [planName, setPlanName] = useState('');
  const [selectedZoneKey, setSelectedZoneKey] = useState<FarmZoneKey | null>(null);

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);

  const [savedPlans, setSavedPlans] = useState<SavedFarmPlan[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const totalAreaAcresPreview = useMemo(
    () => convertToAcres(Number(form.totalArea) || 0, form.unit),
    [form.totalArea, form.unit]
  );

  const selectedZone = useMemo<FarmZoneAllocation | null>(() => {
    if (!plan) return null;
    return (
      plan.allocations.find((a) => a.key === selectedZoneKey) ??
      plan.allocations[0] ??
      null
    );
  }, [plan, selectedZoneKey]);

  const loadHistory = async () => {
    setLoadingHistory(true);
    setHistoryError(null);
    try {
      const list = await fetchUserFarmPlans(userUid);
      setSavedPlans(list);
    } catch (err) {
      setHistoryError(
        err instanceof Error
          ? 'Could not load your saved farm plans right now.'
          : 'Could not load saved plans.'
      );
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    void loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userUid]);

  const scrollToResults = () => {
    window.setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const toggleActivity = (key: FarmActivityKey) => {
    setForm((prev) => {
      const exists = prev.activities.includes(key);
      if (exists && prev.activities.length === 1) {
        return prev; // Keep at least one selected
      }
      return {
        ...prev,
        activities: exists
          ? prev.activities.filter((k) => k !== key)
          : [...prev.activities, key],
      };
    });
  };

  const toggleCrop = (crop: string) => {
    setForm((prev) => {
      const exists = prev.cropChoices.includes(crop);
      return {
        ...prev,
        cropChoices: exists
          ? prev.cropChoices.filter((c) => c !== crop)
          : [...prev.cropChoices, crop],
      };
    });
  };

  const validateForm = (): string | null => {
    const area = Number(form.totalArea);
    if (!Number.isFinite(area) || area <= 0) {
      return 'Please enter a valid positive total land area.';
    }
    const acres = convertToAcres(area, form.unit);
    if (acres < 0.02 || acres > 5000) {
      return 'Please enter a practical farm size between 0.02 acres and 5,000 acres (e.g., 2 cents to 5,000 acres).';
    }
    if (form.activities.length === 0) {
      return 'Please select at least one farming activity.';
    }
    if (form.shape === 'rectangle') {
      if (form.lengthFt !== null && form.lengthFt !== undefined && form.lengthFt <= 0) {
        return 'Length (ft) must be positive or left blank.';
      }
      if (form.widthFt !== null && form.widthFt !== undefined && form.widthFt <= 0) {
        return 'Width (ft) must be positive or left blank.';
      }
    }
    return null;
  };

  const applyGeneratedPlan = (nextPlan: FarmPlanResult) => {
    setPlan(nextPlan);
    setSelectedZoneKey(nextPlan.allocations[0]?.key ?? null);
    setPlanName(
      nextPlan.planTitle ||
        `${nextPlan.totalAreaDisplay} Integrated Farm Plan`
    );
    setSaveMessage(null);
    setSaveError(null);
    setFormOpen(false);
    scrollToResults();
  };

  const handleGenerateAi = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    const err = validateForm();
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    setAiError(null);
    setGenerating(true);

    try {
      const response = await fetch('/api/farm-planner/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          totalArea: Number(form.totalArea),
          unit: form.unit,
          shape: form.shape,
          lengthFt: form.shape === 'rectangle' && form.lengthFt ? Number(form.lengthFt) : null,
          widthFt: form.shape === 'rectangle' && form.widthFt ? Number(form.widthFt) : null,
          village: form.village.trim(),
          district: form.district.trim(),
          state: form.state.trim(),
          waterSource: form.waterSource,
          soilType: form.soilType,
          budgetInr: Math.max(0, Number(form.budgetInr) || 0),
          labour: form.labour,
          cropChoices: form.cropChoices,
          activities: form.activities,
          goal: form.goal,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        plan?: FarmPlanResult;
        error?: string;
      };

      if (!response.ok || !payload.plan) {
        setAiError(
          payload.error ||
            'AI Farm Planner could not respond right now. You can retry or switch to the Rule-Based Planner.'
        );
        return;
      }

      applyGeneratedPlan(payload.plan);
    } catch {
      setAiError(
        'Network error reaching AI Farm Planner. Please check your connection, retry, or use the offline Rule-Based Planner.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleUseRuleBased = () => {
    const err = validateForm();
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    setAiError(null);
    const localPlan = buildRuleBasedFarmPlan({
      ...form,
      totalArea: Number(form.totalArea),
      budgetInr: Math.max(0, Number(form.budgetInr) || 0),
      lengthFt: form.shape === 'rectangle' && form.lengthFt ? Number(form.lengthFt) : null,
      widthFt: form.shape === 'rectangle' && form.widthFt ? Number(form.widthFt) : null,
    });
    applyGeneratedPlan(localPlan);
  };

  const handleSavePlan = async () => {
    if (!plan) return;
    setSaving(true);
    setSaveError(null);
    setSaveMessage(null);
    try {
      const cleanName = planName.trim() || plan.planTitle || 'Integrated Farm Plan';
      const newId = `plan-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const saved = await saveUserFarmPlan(userUid, {
        id: newId,
        name: cleanName,
        input: {
          ...form,
          village: form.village.trim(),
          district: form.district.trim(),
          state: form.state.trim(),
          lengthFt: form.shape === 'rectangle' && form.lengthFt ? Number(form.lengthFt) : null,
          widthFt: form.shape === 'rectangle' && form.widthFt ? Number(form.widthFt) : null,
        },
        result: plan,
      });
      setSavedPlans((prev) => [saved, ...prev]);
      setSaveMessage('Plan saved privately to your FarmGuard account.');
      void logSystemActivity({
        actorUid: userUid,
        actorName: userName,
        action: 'FARM_PLAN_SAVED',
        detail: `${cleanName} (${plan.totalAreaDisplay}, ${plan.generatedBy})`,
      });
    } catch {
      setSaveError('Unable to save this plan right now. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!plan) return;
    setExportingPdf(true);
    try {
      await downloadFarmPlanPdf({
        planName: planName.trim() || plan.planTitle || 'Farm Plan',
        farmerName: userName,
        form,
        plan,
        svgElement: svgRef.current,
      });
    } finally {
      setExportingPdf(false);
    }
  };

  const handleOpenSavedPlan = (saved: SavedFarmPlan) => {
    setForm({
      ...saved.input,
      lengthFt: saved.input.lengthFt ?? null,
      widthFt: saved.input.widthFt ?? null,
    });
    setPlan(saved.result);
    setPlanName(saved.name);
    setSelectedZoneKey(saved.result.allocations[0]?.key ?? null);
    setAiError(null);
    setSaveMessage(null);
    setSaveError(null);
    setFormOpen(false);
    scrollToResults();
  };

  const handleEditSavedPlan = (saved: SavedFarmPlan) => {
    setForm({
      ...saved.input,
      lengthFt: saved.input.lengthFt ?? null,
      widthFt: saved.input.widthFt ?? null,
    });
    setPlan(saved.result);
    setPlanName(saved.name);
    setSelectedZoneKey(saved.result.allocations[0]?.key ?? null);
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteSavedPlan = async (planId: string) => {
    setDeletingId(planId);
    try {
      await deleteUserFarmPlan(userUid, planId);
      setSavedPlans((prev) => prev.filter((p) => p.id !== planId));
      setConfirmDeleteId(null);
    } catch {
      setHistoryError('Could not delete that plan right now. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const allocationAreaSum = useMemo(() => {
    if (!plan) return 0;
    return plan.allocations.reduce((sum, a) => sum + a.areaAcres, 0);
  }, [plan]);

  const allocationPctSum = useMemo(() => {
    if (!plan) return 0;
    return plan.allocations.reduce((sum, a) => sum + a.percentage, 0);
  }, [plan]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8 animate-fade-up">
      {/* Hero Banner */}
      <section className="rounded-3xl overflow-hidden border border-[#C9DEC9] bg-white shadow-sm grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#2D6A4F] mb-2">
            <Compass className="w-4 h-4" />
            <span>Integrated Farming Land Designer</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1A241E] tracking-tight leading-tight">
            AI Smart Farm Planner
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#506055] leading-relaxed max-w-2xl">
            Enter your land size, shape, water source, soil type, and preferred farming
            activities to design a practical, top-view integrated farm layout tailored to
            Indian agricultural conditions.
          </p>
          <div className="mt-5 flex flex-wrap gap-3 text-xs font-medium text-[#1B4332]">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E7F3EC]">
              <Ruler className="w-3.5 h-3.5" />
              Exact 100% Land Allocation
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E7F3EC]">
              <Layers className="w-3.5 h-3.5" />
              Interactive Top-View Layout
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FBF7F3] text-[#6B442A]">
              <Download className="w-3.5 h-3.5" />
              Save &amp; Download PDF
            </span>
          </div>
        </div>
        <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full">
          <img
            src={FARM_IMAGES.integratedFarm}
            alt="Integrated Indian farm combining paddy fields, vegetables, pond, and trees"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F291E]/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-white/10 lg:to-transparent" />
          <p className="absolute bottom-3 left-4 right-4 text-[11px] font-medium text-white/95 drop-shadow">
            Combine crops, livestock, pond storage, trees, and compost so every part of your land supports the others.
          </p>
        </div>
      </section>

      {/* Collapsible Form Header when a plan is already visible */}
      {plan && !formOpen && (
        <div className="rounded-2xl bg-white border border-[#E1E6DE] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-sm text-[#506055]">
            Showing layout for{' '}
            <strong className="text-[#1A241E]">{plan.totalAreaDisplay}</strong> ({form.shape},{' '}
            {SOIL_LABELS[form.soilType]}, {WATER_LABELS[form.waterSource]})
          </div>
          <button
            type="button"
            onClick={() => setFormOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-[#2D6A4F]/40 bg-[#F2F8F4] hover:bg-[#E7F3EC] text-[#1B4332] text-xs font-semibold cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit Land &amp; Preferences</span>
          </button>
        </div>
      )}

      {/* Land Measurement & Preferences Form */}
      {formOpen && (
        <form
          onSubmit={handleGenerateAi}
          className="rounded-3xl bg-white border border-[#E1E6DE] shadow-sm overflow-hidden"
          noValidate
        >
          <div className="px-6 sm:px-8 py-5 border-b border-[#E1E6DE] bg-[#F9FBF8] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#1A241E]">
                1. Land Measurements &amp; Resources
              </h2>
              <p className="text-xs text-[#506055] mt-0.5">
                Tell us about your plot so the layout respects your real land area and water limits.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#1B4332] bg-[#E7F3EC] px-3 py-1.5 rounded-lg self-start sm:self-auto">
              ≈ {totalAreaAcresPreview.toFixed(2)} acres
            </span>
          </div>

          <div className="p-6 sm:p-8 space-y-8">
            {/* Row 1: Area, Unit, Shape */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              <div className="md:col-span-4">
                <label
                  htmlFor="planner-total-area"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  Total Land Area *
                </label>
                <input
                  id="planner-total-area"
                  type="number"
                  min={0.01}
                  step="any"
                  value={form.totalArea}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      totalArea: e.target.value === '' ? 0 : Number(e.target.value),
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F9FBF8] text-sm font-medium text-[#1A241E] focus:outline-none focus:border-[#2D6A4F] focus:bg-white"
                  placeholder="e.g. 2.5"
                />
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="planner-unit"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  Measurement Unit
                </label>
                <select
                  id="planner-unit"
                  value={form.unit}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, unit: e.target.value as LandUnit }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F9FBF8] text-sm font-medium text-[#1A241E] focus:outline-none focus:border-[#2D6A4F]"
                >
                  {(Object.keys(UNIT_LABELS) as LandUnit[]).map((u) => (
                    <option key={u} value={u}>
                      {UNIT_LABELS[u]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-5">
                <span className="block text-xs font-semibold text-[#1A241E] mb-1.5">
                  Land Shape
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {SHAPE_OPTIONS.map((opt) => {
                    const active = form.shape === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, shape: opt.value }))}
                        className={`px-2 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1B4332] border-[#1B4332] text-white'
                            : 'bg-[#F9FBF8] border-[#DCE1D9] text-[#506055] hover:border-[#2D6A4F]'
                        }`}
                        title={opt.hint}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Optional Rectangle Length & Width */}
            {form.shape === 'rectangle' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#F4F7F2] border border-[#DCE5DA]">
                <div>
                  <label
                    htmlFor="planner-length"
                    className="block text-xs font-semibold text-[#1A241E] mb-1"
                  >
                    Approximate Length in ft (Optional)
                  </label>
                  <input
                    id="planner-length"
                    type="number"
                    min={1}
                    step="any"
                    value={form.lengthFt ?? ''}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        lengthFt: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                    placeholder="e.g. 400"
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE1D9] bg-white text-sm focus:outline-none focus:border-[#2D6A4F]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="planner-width"
                    className="block text-xs font-semibold text-[#1A241E] mb-1"
                  >
                    Approximate Width in ft (Optional)
                  </label>
                  <input
                    id="planner-width"
                    type="number"
                    min={1}
                    step="any"
                    value={form.widthFt ?? ''}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        widthFt: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                    placeholder="e.g. 220"
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE1D9] bg-white text-sm focus:outline-none focus:border-[#2D6A4F]"
                  />
                </div>
              </div>
            )}

            {/* Location */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="planner-village"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  Village / Town
                </label>
                <input
                  id="planner-village"
                  type="text"
                  value={form.village}
                  onChange={(e) => setForm((p) => ({ ...p, village: e.target.value }))}
                  placeholder="e.g. Nandyal"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F9FBF8] text-sm focus:outline-none focus:border-[#2D6A4F] focus:bg-white"
                />
              </div>
              <div>
                <label
                  htmlFor="planner-district"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  District
                </label>
                <input
                  id="planner-district"
                  type="text"
                  value={form.district}
                  onChange={(e) => setForm((p) => ({ ...p, district: e.target.value }))}
                  placeholder="e.g. Kurnool"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F9FBF8] text-sm focus:outline-none focus:border-[#2D6A4F] focus:bg-white"
                />
              </div>
              <div>
                <label
                  htmlFor="planner-state"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  State
                </label>
                <input
                  id="planner-state"
                  type="text"
                  value={form.state}
                  onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                  placeholder="e.g. Andhra Pradesh"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F9FBF8] text-sm focus:outline-none focus:border-[#2D6A4F] focus:bg-white"
                />
              </div>
            </div>

            {/* Water, Soil, Budget, Labour */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label
                  htmlFor="planner-water"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  Available Water Resource
                </label>
                <select
                  id="planner-water"
                  value={form.waterSource}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      waterSource: e.target.value as WaterSource,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F9FBF8] text-sm focus:outline-none focus:border-[#2D6A4F]"
                >
                  {(Object.keys(WATER_LABELS) as WaterSource[]).map((w) => (
                    <option key={w} value={w}>
                      {WATER_LABELS[w]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="planner-soil"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  Soil Type
                </label>
                <select
                  id="planner-soil"
                  value={form.soilType}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      soilType: e.target.value as SoilCategory,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F9FBF8] text-sm focus:outline-none focus:border-[#2D6A4F]"
                >
                  {(Object.keys(SOIL_LABELS) as SoilCategory[]).map((s) => (
                    <option key={s} value={s}>
                      {SOIL_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="planner-budget"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  Available Budget (₹, Optional)
                </label>
                <input
                  id="planner-budget"
                  type="number"
                  min={0}
                  step={5000}
                  value={form.budgetInr || ''}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      budgetInr: e.target.value ? Number(e.target.value) : 0,
                    }))
                  }
                  placeholder="e.g. 150000"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F9FBF8] text-sm focus:outline-none focus:border-[#2D6A4F] focus:bg-white"
                />
              </div>
              <div>
                <label
                  htmlFor="planner-labour"
                  className="block text-xs font-semibold text-[#1A241E] mb-1.5"
                >
                  Available Labour
                </label>
                <select
                  id="planner-labour"
                  value={form.labour}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      labour: e.target.value as LabourAvailability,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F9FBF8] text-sm focus:outline-none focus:border-[#2D6A4F]"
                >
                  {(Object.keys(LABOUR_LABELS) as LabourAvailability[]).map((l) => (
                    <option key={l} value={l}>
                      {LABOUR_LABELS[l]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Section 2: Preferences */}
            <div className="pt-6 border-t border-[#E1E6DE] space-y-6">
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#1A241E]">
                  2. Farming Activities &amp; Main Goal
                </h2>
                <p className="text-xs text-[#506055] mt-0.5">
                  Select the farming activities you want to include. We will also reserve space for water storage, compost access, and pathways.
                </p>
              </div>

              {/* Activity Multi-Select Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {ALL_ACTIVITY_KEYS.map((key) => {
                  const meta = ACTIVITY_META[key];
                  const selected = form.activities.includes(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleActivity(key)}
                      aria-pressed={selected}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-1.5 ${
                        selected
                          ? 'bg-[#F2F8F4] border-[#2D6A4F] shadow-xs'
                          : 'bg-[#F9FBF8] border-[#E1E6DE] hover:border-[#A8C9B5]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-full border shrink-0"
                          style={{
                            backgroundColor: meta.color,
                            borderColor: meta.stroke,
                          }}
                        />
                        {selected && (
                          <CheckCircle2 className="w-4 h-4 text-[#1B4332] shrink-0" />
                        )}
                      </div>
                      <span className="text-xs font-bold text-[#1A241E] leading-snug">
                        {meta.label}
                      </span>
                      <span className="text-[11px] text-[#506055] leading-snug">
                        {meta.desc}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Crop Choices */}
              {form.activities.includes('crops') && (
                <div>
                  <span className="block text-xs font-semibold text-[#1A241E] mb-2">
                    Preferred Crops (Select any)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {CROP_OPTIONS.map((crop) => {
                      const active = form.cropChoices.includes(crop);
                      return (
                        <button
                          key={crop}
                          type="button"
                          onClick={() => toggleCrop(crop)}
                          aria-pressed={active}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#1B4332] border-[#1B4332] text-white'
                              : 'bg-white border-[#DCE1D9] text-[#506055] hover:border-[#2D6A4F]'
                          }`}
                        >
                          {crop}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Primary Goal */}
              <div>
                <span className="block text-xs font-semibold text-[#1A241E] mb-2">
                  Primary Farming Goal
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                  {(Object.keys(GOAL_LABELS) as FarmGoal[]).map((goalKey) => {
                    const active = form.goal === goalKey;
                    return (
                      <button
                        key={goalKey}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, goal: goalKey }))}
                        aria-pressed={active}
                        className={`px-3 py-2.5 rounded-xl border text-xs font-semibold text-center transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#7F5539] border-[#7F5539] text-white'
                            : 'bg-white border-[#DCE1D9] text-[#506055] hover:border-[#7F5539]/60'
                        }`}
                      >
                        {GOAL_LABELS[goalKey]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-800 flex items-start gap-2"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {/* Submit Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={generating}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#1B4332] hover:bg-[#23533E] disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer shadow-sm"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Designing Integrated Farm Plan...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate AI Farm Plan</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleUseRuleBased}
                disabled={generating}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] hover:bg-[#E7F3EC] text-[#1B4332] text-sm font-semibold transition-colors cursor-pointer"
              >
                <Sprout className="w-4 h-4" />
                <span>Quick Rule-Based Plan (Offline)</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Honest AI Error Banner */}
      {aiError && (
        <div
          role="alert"
          className="rounded-2xl bg-amber-50 border border-amber-300 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-amber-800 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display text-base font-bold text-amber-950">
                AI Farm Planner Temporarily Unavailable
              </h3>
              <p className="text-sm text-amber-900 mt-1">{aiError}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void handleGenerateAi()}
              disabled={generating}
              className="px-4 py-2 rounded-lg bg-[#1B4332] hover:bg-[#23533E] text-white text-xs font-semibold cursor-pointer"
            >
              Retry AI Planner
            </button>
            <button
              type="button"
              onClick={handleUseRuleBased}
              className="px-4 py-2 rounded-lg border border-amber-400 bg-white hover:bg-amber-100 text-amber-950 text-xs font-semibold cursor-pointer"
            >
              Use Rule-Based Planner Instead
            </button>
          </div>
        </div>
      )}

      {/* Generated Plan Results */}
      {plan && (
        <div ref={resultsRef} className="space-y-8 scroll-mt-20">
          {/* Plan Header & Toolbar */}
          <section className="rounded-3xl bg-white border border-[#C9DEC9] p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="space-y-2 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold ${
                      plan.generatedBy === 'gemini-ai'
                        ? 'bg-[#E7F3EC] text-[#1B4332]'
                        : 'bg-[#FBF7F3] text-[#6B442A] border border-[#DFCDBE]'
                    }`}
                  >
                    {plan.generatedBy === 'gemini-ai' ? (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>AI-Generated Plan (Gemini)</span>
                      </>
                    ) : (
                      <>
                        <Info className="w-3.5 h-3.5" />
                        <span>Rule-Based Plan (Deterministic)</span>
                      </>
                    )}
                  </span>
                  <span className="text-xs font-semibold text-[#506055]">
                    {plan.totalAreaDisplay} · {plan.totalAreaAcres.toFixed(2)} acres
                  </span>
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1A241E]">
                  {plan.planTitle}
                </h2>
                <p className="text-sm text-[#506055] leading-relaxed">
                  {plan.summary}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleDownloadPdf()}
                  disabled={exportingPdf}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7F5539] hover:bg-[#6B442A] disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                >
                  {exportingPdf ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>Download PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleGenerateAi()}
                  disabled={generating}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] hover:bg-[#E7F3EC] text-[#1B4332] text-xs font-semibold cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
                  <span>Regenerate Layout</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormOpen(true);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DCE1D9] bg-white hover:bg-[#F7F8F5] text-[#1A241E] text-xs font-semibold cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Preferences</span>
                </button>
              </div>
            </div>

            {/* Save Plan Row */}
            <div className="pt-4 border-t border-[#E1E6DE] flex flex-col sm:flex-row sm:items-center gap-3">
              <label htmlFor="save-plan-name" className="sr-only">
                Plan Name
              </label>
              <input
                id="save-plan-name"
                type="text"
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                maxLength={120}
                placeholder="Name this plan to save..."
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#DCE1D9] bg-[#F9FBF8] text-sm font-medium focus:outline-none focus:border-[#2D6A4F] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => void handleSavePlan()}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#23533E] disabled:opacity-60 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <BookmarkCheck className="w-4 h-4" />
                )}
                <span>Save Plan</span>
              </button>
            </div>

            {saveMessage && (
              <p className="text-xs font-semibold text-[#1B4332] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{saveMessage}</span>
              </p>
            )}
            {saveError && (
              <p className="text-xs font-semibold text-red-700 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>{saveError}</span>
              </p>
            )}

            {/* Honest Feasibility Notes */}
            {plan.feasibilityNotes.length > 0 && (
              <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-4 space-y-1.5">
                <div className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-700" />
                  <span>Important Resource &amp; Feasibility Notes</span>
                </div>
                <ul className="space-y-1 text-xs text-amber-900 list-disc list-inside leading-relaxed">
                  {plan.feasibilityNotes.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Interactive Top-View Blueprint + Inspector */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-8 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-[#1A241E]">
                  Visual Top-View Farm Layout
                </h3>
                <span className="text-xs text-[#506055]">
                  Click any section in the blueprint or legend to inspect details
                </span>
              </div>

              <FarmLayoutCanvas
                ref={svgRef}
                input={form}
                plan={plan}
                selectedKey={selectedZone?.key ?? null}
                onSelectZone={(z) => setSelectedZoneKey(z.key)}
              />

              {/* Legend */}
              <div className="flex flex-wrap gap-2">
                {plan.allocations.map((item) => {
                  const meta = ACTIVITY_META[item.key] ?? ACTIVITY_META.crops;
                  const active = selectedZone?.key === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setSelectedZoneKey(item.key)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1B4332] border-[#1B4332] text-white'
                          : 'bg-white border-[#E1E6DE] text-[#1A241E] hover:border-[#2D6A4F]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-sm border shrink-0"
                        style={{
                          backgroundColor: meta.color,
                          borderColor: active ? '#FFFFFF' : meta.stroke,
                        }}
                      />
                      <span>{meta.shortLabel}</span>
                      <span className={active ? 'text-[#CBE3D4] font-mono' : 'text-[#506055] font-mono'}>
                        {item.percentage.toFixed(1)}%
                      </span>
                    </button>
                  );
                })}
              </div>

              {plan.layoutNotes && (
                <p className="text-xs text-[#506055] bg-white rounded-xl border border-[#E1E6DE] p-3.5 leading-relaxed">
                  <strong className="text-[#1A241E]">Layout Logic:</strong> {plan.layoutNotes}
                </p>
              )}
            </div>

            {/* Selected Zone Inspector */}
            <aside className="xl:col-span-4 rounded-2xl bg-white border border-[#C9DEC9] p-5 sm:p-6 shadow-sm sticky top-20">
              {selectedZone ? (
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold text-[#506055] uppercase tracking-wide">
                        Selected Section
                      </span>
                      <h4 className="font-display text-lg font-bold text-[#1A241E] mt-0.5 leading-snug">
                        {selectedZone.label}
                      </h4>
                    </div>
                    <span
                      className="w-5 h-5 rounded-md border shrink-0 mt-1"
                      style={{
                        backgroundColor: ACTIVITY_META[selectedZone.key]?.color ?? selectedZone.color,
                        borderColor: ACTIVITY_META[selectedZone.key]?.stroke ?? '#1B4332',
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-3 rounded-xl bg-[#F4F7F2] border border-[#DCE5DA]">
                      <div className="text-[11px] text-[#506055]">Allocated Area</div>
                      <div className="font-mono text-sm font-bold text-[#1B4332] mt-0.5">
                        {formatArea(selectedZone.areaAcres, form.unit)}
                      </div>
                      <div className="text-[11px] text-[#506055] font-mono">
                        {selectedZone.areaAcres.toFixed(2)} acres
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F4F7F2] border border-[#DCE5DA]">
                      <div className="text-[11px] text-[#506055]">Land Share</div>
                      <div className="font-mono text-lg font-bold text-[#1B4332] mt-0.5">
                        {selectedZone.percentage.toFixed(1)}%
                      </div>
                    </div>
                  </div>

                  <span
                    className={`inline-block px-2.5 py-1 rounded-md border text-xs font-bold ${SUITABILITY_STYLES[selectedZone.suitability]}`}
                  >
                    {selectedZone.suitability}
                  </span>

                  <div className="space-y-3 text-xs leading-relaxed text-[#506055]">
                    <div>
                      <div className="font-bold text-[#1A241E]">Why Selected</div>
                      <p className="mt-0.5">{selectedZone.whySelected}</p>
                    </div>
                    <div>
                      <div className="font-bold text-[#1A241E]">Siting &amp; Space Notes</div>
                      <p className="mt-0.5">{selectedZone.spaceNotes}</p>
                    </div>
                    <div className="flex items-start gap-1.5">
                      <Droplets className="w-3.5 h-3.5 text-[#2D6A4F] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-[#1A241E]">Water:</span>{' '}
                        {selectedZone.waterRequirement}
                      </div>
                    </div>
                    <div>
                      <div className="font-bold text-[#1A241E]">Basic Infrastructure</div>
                      <p className="mt-0.5">{selectedZone.infrastructure}</p>
                    </div>
                    <div>
                      <div className="font-bold text-[#1A241E]">Maintenance</div>
                      <p className="mt-0.5">{selectedZone.maintenance}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#FBF7F3] border border-[#E5D7CA] text-[#6B442A]">
                      <div className="font-bold">Illustrative Cost Note</div>
                      <p className="mt-0.5">{selectedZone.estimatedCostInr}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-[#506055]">Select a zone on the layout to inspect details.</p>
              )}
            </aside>
          </section>

          {/* Land Allocation Report Table */}
          <section className="rounded-3xl bg-white border border-[#E1E6DE] overflow-hidden shadow-sm">
            <div className="px-6 py-5 border-b border-[#E1E6DE] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-[#1A241E]">
                  Land Allocation Report
                </h3>
                <p className="text-xs text-[#506055]">
                  Every section adds up strictly to 100.0% of your entered land area.
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-[#1B4332] bg-[#E7F3EC] px-3 py-1 rounded-md">
                {plan.totalAreaDisplay}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[620px]">
                <thead>
                  <tr className="bg-[#1B4332] text-white text-xs font-semibold">
                    <th className="py-3 px-5">Section / Activity</th>
                    <th className="py-3 px-4">Area ({UNIT_LABELS[form.unit]})</th>
                    <th className="py-3 px-4">Acres</th>
                    <th className="py-3 px-4">Share %</th>
                    <th className="py-3 px-5">Suitability</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8ECE6] text-sm">
                  {plan.allocations.map((row) => {
                    const active = selectedZone?.key === row.key;
                    return (
                      <tr
                        key={row.key}
                        onClick={() => setSelectedZoneKey(row.key)}
                        className={`cursor-pointer transition-colors ${
                          active ? 'bg-[#E7F3EC]/60' : 'hover:bg-[#F7F8F5]'
                        }`}
                      >
                        <td className="py-3 px-5 font-medium text-[#1A241E]">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-3 h-3 rounded-sm border shrink-0"
                              style={{
                                backgroundColor: ACTIVITY_META[row.key]?.color ?? row.color,
                                borderColor: ACTIVITY_META[row.key]?.stroke ?? '#1B4332',
                              }}
                            />
                            <span>{row.label}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-xs font-semibold text-[#1A241E] tabular-nums">
                          {formatArea(row.areaAcres, form.unit)}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-[#506055] tabular-nums">
                          {row.areaAcres.toFixed(2)}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs font-bold text-[#1B4332] tabular-nums">
                          {row.percentage.toFixed(1)}%
                        </td>
                        <td className="py-3 px-5">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-md border text-[11px] font-bold ${SUITABILITY_STYLES[row.suitability]}`}
                          >
                            {row.suitability}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-[#E7F3EC] font-bold text-[#1B4332] text-sm">
                    <td className="py-3 px-5">TOTAL</td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums">
                      {formatArea(allocationAreaSum, form.unit)}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums">
                      {allocationAreaSum.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums">
                      {allocationPctSum.toFixed(1)}%
                    </td>
                    <td className="py-3 px-5 text-xs font-medium">Balanced layout</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* Integrated Synergies */}
          <section className="rounded-3xl bg-white border border-[#E1E6DE] overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 relative min-h-[220px]">
              <img
                src={FARM_IMAGES.vermicompostFarm}
                alt="Organic vermicompost pit supporting sustainable Indian integrated farming"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#1A241E]">
                  How Your Farm Activities Support Each Other
                </h3>
                <p className="text-xs text-[#506055] mt-1">
                  Practical nutrient, water, and feed connections based on the activities you selected.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {plan.synergies.map((syn, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#F7F8F5] border border-[#E1E6DE] space-y-1.5"
                  >
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#7F5539]">
                      <span>{syn.from}</span>
                      <ArrowRight className="w-3 h-3" />
                      <span>{syn.to}</span>
                    </div>
                    <h4 className="font-display text-sm font-bold text-[#1A241E]">
                      {syn.title}
                    </h4>
                    <p className="text-xs text-[#506055] leading-relaxed">
                      {syn.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Smart Recommendations Grid */}
          <section className="space-y-4">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#1A241E]">
              Smart Recommendations by Section
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {plan.allocations.map((item) => (
                <article
                  key={item.key}
                  className="rounded-2xl bg-white border border-[#E1E6DE] p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display text-base font-bold text-[#1A241E]">
                        {item.label}
                      </h4>
                      <p className="font-mono text-xs font-semibold text-[#2D6A4F] mt-0.5">
                        {formatArea(item.areaAcres, form.unit)} ({item.percentage.toFixed(1)}%)
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-md border text-[11px] font-bold shrink-0 ${SUITABILITY_STYLES[item.suitability]}`}
                    >
                      {item.suitability}
                    </span>
                  </div>
                  <p className="text-xs text-[#506055] leading-relaxed">{item.whySelected}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    {item.benefits.length > 0 && (
                      <div className="p-3 rounded-xl bg-[#F2F8F4] border border-[#D8E9DF]">
                        <div className="font-bold text-[#1B4332] mb-1">Key Benefits</div>
                        <ul className="list-disc list-inside space-y-0.5 text-[#334A3C]">
                          {item.benefits.map((b, i) => (
                            <li key={i}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {item.risks.length > 0 && (
                      <div className="p-3 rounded-xl bg-[#FBF7F3] border border-[#E5D7CA]">
                        <div className="font-bold text-[#6B442A] mb-1">Watch-outs</div>
                        <ul className="list-disc list-inside space-y-0.5 text-[#5C412F]">
                          {item.risks.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Next Steps + Disclaimer */}
          <section className="rounded-2xl bg-[#F2F8F4] border border-[#C9DEC9] p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-[#1B4332]">
              Practical Next Steps Before Starting Work
            </h3>
            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#1A241E]">
              {plan.nextSteps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2.5 bg-white/80 p-3 rounded-xl border border-[#DCE8E0]">
                  <span className="w-5 h-5 rounded-full bg-[#1B4332] text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
            <p className="text-[11px] text-[#506055] italic pt-2 border-t border-[#D2E3D7]">
              <strong>Disclaimer:</strong> {plan.disclaimer}
            </p>
          </section>
        </div>
      )}

      {/* Saved Farm Plans History */}
      <section className="rounded-3xl bg-white border border-[#E1E6DE] p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#1A241E] flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-[#2D6A4F]" />
              <span>Your Saved Farm Plans</span>
            </h2>
            <p className="text-xs text-[#506055] mt-0.5">
              Private to your FarmGuard account. Open any previous design, edit preferences, or export its PDF.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadHistory()}
            className="text-xs font-semibold text-[#1B4332] hover:text-[#2D6A4F] inline-flex items-center gap-1 cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        {historyError && (
          <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
            {historyError}
          </p>
        )}

        {loadingHistory ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs text-[#506055]">
            <Loader2 className="w-4 h-4 animate-spin text-[#1B4332]" />
            <span>Loading saved plans...</span>
          </div>
        ) : savedPlans.length === 0 ? (
          <div className="py-8 px-4 rounded-2xl border border-dashed border-[#DCE1D9] text-center text-sm text-[#506055]">
            No saved farm plans yet. Generate a layout above and click <strong>Save Plan</strong> to keep it here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedPlans.map((sp) => (
              <article
                key={sp.id}
                className="rounded-2xl border border-[#E1E6DE] bg-[#F9FBF8] p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        sp.result.generatedBy === 'gemini-ai'
                          ? 'bg-[#E7F3EC] text-[#1B4332]'
                          : 'bg-[#FBF7F3] text-[#6B442A] border border-[#DFCDBE]'
                      }`}
                    >
                      {sp.result.generatedBy === 'gemini-ai' ? 'Gemini AI' : 'Rule-Based'}
                    </span>
                    <span className="text-[11px] text-[#506055]">
                      {new Date(sp.updatedAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-bold text-[#1A241E] line-clamp-2">
                    {sp.name}
                  </h3>
                  <p className="text-xs text-[#506055]">
                    {sp.result.totalAreaDisplay} ·{' '}
                    {[sp.input.village, sp.input.district, sp.input.state]
                      .filter(Boolean)
                      .join(', ') || 'India'}
                  </p>
                </div>

                {confirmDeleteId === sp.id ? (
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E1E6DE]">
                    <span className="text-[11px] font-semibold text-red-700">Delete plan?</span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleDeleteSavedPlan(sp.id)}
                        disabled={deletingId === sp.id}
                        className="px-2.5 py-1 rounded-md bg-red-600 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        {deletingId === sp.id ? '...' : 'Yes'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1 rounded-md bg-white border border-[#DCE1D9] text-[11px] font-semibold cursor-pointer"
                      >
                        No
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 pt-2 border-t border-[#E1E6DE]">
                    <button
                      type="button"
                      onClick={() => handleOpenSavedPlan(sp)}
                      className="flex-1 py-1.5 rounded-lg bg-[#1B4332] hover:bg-[#23533E] text-white text-xs font-semibold cursor-pointer"
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEditSavedPlan(sp)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#DCE1D9] bg-white hover:bg-[#E7F3EC] text-[#1B4332] text-xs font-semibold cursor-pointer"
                      aria-label="Edit saved plan"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(sp.id)}
                      className="px-2.5 py-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 text-xs font-semibold cursor-pointer"
                      aria-label="Delete saved plan"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
