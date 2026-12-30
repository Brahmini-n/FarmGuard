import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/jpg']);

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'simple, easy-to-understand English suitable for Indian farmers',
  te: 'simple, natural Telugu (తెలుగు) suitable for farmers in Andhra Pradesh',
  hi: 'simple, natural Hindi (हिन्दी) suitable for Indian farmers',
};

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    isRecognizableCrop: {
      type: 'boolean',
      description:
        'True only if the image clearly shows a crop leaf, stem, fruit, or agricultural plant. False if blurry, too dark, or not a plant/crop.',
    },
    unclearReason: {
      type: 'string',
      description:
        'If isRecognizableCrop is false, a brief polite explanation asking the farmer to upload a clearer photo. Otherwise empty string.',
    },
    cropName: {
      type: 'string',
      description:
        'Identified crop name (e.g., Rice (Paddy), Groundnut, Cotton, Chilli, Tomato, Maize, Banana, or another visible crop). Empty string if unrecognizable.',
    },
    isHealthy: {
      type: 'boolean',
      description: 'True if the crop appears healthy with no clear disease signs.',
    },
    diseaseName: {
      type: 'string',
      description:
        'Possible disease or healthy status (e.g., Healthy Crop, Rice Blast, Bacterial Leaf Blight, Groundnut Leaf Spot, Cotton Leaf Curl, Chilli Leaf Curl, Tomato Early Blight, Tomato Late Blight, or another matching disease). Empty string if unrecognizable.',
    },
    severity: {
      type: 'string',
      enum: ['None', 'Low', 'Medium', 'High'],
      description:
        'Estimated visual severity. Use None if healthy or unrecognizable.',
    },
    confidencePct: {
      type: 'integer',
      description: 'Estimated visual confidence score from 0 to 100.',
    },
    summaryExplanation: {
      type: 'string',
      description:
        'One to two simple sentences summarizing what is visible in the photograph.',
    },
    symptoms: {
      type: 'array',
      items: { type: 'string' },
      description: 'Visible symptoms observed on the leaf, stem, or fruit.',
    },
    immediateActions: {
      type: 'array',
      items: { type: 'string' },
      description:
        'Safe immediate steps the farmer can take today without chemical dosages.',
    },
    cropCare: {
      type: 'array',
      items: { type: 'string' },
      description: 'Practical watering, spacing, and crop care recommendations.',
    },
    preventionMethods: {
      type: 'array',
      items: { type: 'string' },
      description:
        'Prevention practices to stop the issue from spreading to nearby plants.',
    },
    whenToContactExpert: {
      type: 'string',
      description:
        'Clear guidance on when to contact a local Agricultural Extension Officer / Krishi Vigyan Kendra (KVK) expert.',
    },
    disclaimer: {
      type: 'string',
      description:
        'Clear note that AI results are preliminary and should be confirmed by a qualified agricultural expert.',
    },
  },
  required: [
    'isRecognizableCrop',
    'unclearReason',
    'cropName',
    'isHealthy',
    'diseaseName',
    'severity',
    'confidencePct',
    'summaryExplanation',
    'symptoms',
    'immediateActions',
    'cropCare',
    'preventionMethods',
    'whenToContactExpert',
    'disclaimer',
  ],
};

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(getGeminiClient()),
    });
  });

  // --- Arduino UNO / ESP32 Hardware Sensor Ingestion (Real Data Only, Zero Random Fallbacks) ---
  interface HardwareTelemetry {
    deviceId: string;
    board: 'UNO' | 'ESP32';
    rawAdc: number | null;
    dryAdc: number;
    wetAdc: number;
    moisturePct: number;
    rainDetected: boolean;
    rainRateMmHr: number;
    animalDetected: boolean;
    detectedAnimal: string | null;
    zone: string | null;
    receivedAt: string;
  }

  let latestHardwareReading: HardwareTelemetry | null = null;
  const HARDWARE_STALE_MS = 30000;

  function calibrateAdcServer(rawAdc: number, dryAdc: number, wetAdc: number): number {
    if (!Number.isFinite(rawAdc) || dryAdc === wetAdc) return 0;
    const pct = ((dryAdc - rawAdc) / (dryAdc - wetAdc)) * 100;
    return Math.max(0, Math.min(100, Math.round(pct)));
  }

  app.post('/api/sensors/ingest', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const deviceId = String(body.deviceId ?? 'FARMGUARD-NODE-01').trim().slice(0, 64);
    const board = String(body.board ?? 'ESP32').toUpperCase() === 'UNO' ? 'UNO' : 'ESP32';
    const defaultDry = board === 'UNO' ? 920 : 3200;
    const defaultWet = board === 'UNO' ? 320 : 1200;
    const dryAdc = Number.isFinite(Number(body.dryAdc)) ? Number(body.dryAdc) : defaultDry;
    const wetAdc = Number.isFinite(Number(body.wetAdc)) ? Number(body.wetAdc) : defaultWet;

    let rawAdc: number | null = null;
    let moisturePct: number | null = null;

    if (body.rawAdc !== undefined && body.rawAdc !== null) {
      const parsedRaw = Number(body.rawAdc);
      const maxAdc = board === 'UNO' ? 1023 : 4095;
      if (!Number.isFinite(parsedRaw) || parsedRaw < 0 || parsedRaw > maxAdc) {
        res.status(400).json({
          error: `rawAdc must be a number between 0 and ${maxAdc} for ${board}.`,
          code: 'INVALID_RAW_ADC',
        });
        return;
      }
      rawAdc = Math.round(parsedRaw);
      moisturePct = calibrateAdcServer(rawAdc, dryAdc, wetAdc);
    } else if (body.moisturePct !== undefined && body.moisturePct !== null) {
      const parsedPct = Number(body.moisturePct);
      if (!Number.isFinite(parsedPct) || parsedPct < 0 || parsedPct > 100) {
        res.status(400).json({
          error: 'moisturePct must be between 0 and 100.',
          code: 'INVALID_MOISTURE_PCT',
        });
        return;
      }
      moisturePct = Math.round(parsedPct);
    }

    if (moisturePct === null) {
      res.status(400).json({
        error: 'Provide either rawAdc (Arduino/ESP32 analog reading) or moisturePct.',
        code: 'MISSING_READING',
      });
      return;
    }

    latestHardwareReading = {
      deviceId: deviceId || 'FARMGUARD-NODE-01',
      board,
      rawAdc,
      dryAdc,
      wetAdc,
      moisturePct,
      rainDetected: Boolean(body.rainDetected),
      rainRateMmHr: Math.max(0, Math.min(500, Number(body.rainRateMmHr) || 0)),
      animalDetected: Boolean(body.animalDetected),
      detectedAnimal: body.detectedAnimal ? String(body.detectedAnimal).slice(0, 40) : null,
      zone: body.zone ? String(body.zone).slice(0, 100) : null,
      receivedAt: new Date().toISOString(),
    };

    res.json({ ok: true, reading: latestHardwareReading });
  });

  app.get('/api/sensors/latest', (_req: Request, res: Response) => {
    if (!latestHardwareReading) {
      res.json({ connected: false, stale: false, reading: null });
      return;
    }
    const ageMs = Date.now() - new Date(latestHardwareReading.receivedAt).getTime();
    const stale = ageMs > HARDWARE_STALE_MS;
    res.json({
      connected: !stale,
      stale,
      reading: latestHardwareReading,
    });
  });

  app.post('/api/crop/analyze', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'AI crop analysis service is currently unavailable because the server AI key is not configured.',
        code: 'AI_UNAVAILABLE',
      });
      return;
    }

    const { imageBase64, mimeType, language, cropHint } = (req.body ?? {}) as {
      imageBase64?: unknown;
      mimeType?: unknown;
      language?: unknown;
      cropHint?: unknown;
    };

    if (typeof imageBase64 !== 'string' || !imageBase64.trim()) {
      res.status(400).json({
        error: 'Please upload a valid crop photograph before analyzing.',
        code: 'INVALID_IMAGE',
      });
      return;
    }

    const normalizedMime =
      typeof mimeType === 'string' ? mimeType.toLowerCase().trim() : '';
    if (!ALLOWED_MIME_TYPES.has(normalizedMime)) {
      res.status(400).json({
        error: 'Only JPG, JPEG, and PNG image formats are supported.',
        code: 'UNSUPPORTED_FORMAT',
      });
      return;
    }

    const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z]+;base64,/, '').trim();
    if (cleanBase64.length < 100 || cleanBase64.length > 10_500_000) {
      res.status(400).json({
        error: 'Image size is out of supported range (max 7 MB). Please choose a clearer photo.',
        code: 'INVALID_SIZE',
      });
      return;
    }

    const langCode =
      typeof language === 'string' && language in LANGUAGE_NAMES
        ? language
        : 'en';
    const targetLanguageDesc = LANGUAGE_NAMES[langCode];
    const safeHint =
      typeof cropHint === 'string' && cropHint.trim() && cropHint.trim().length <= 60
        ? cropHint.trim()
        : '';

    const systemInstruction = `You are an agricultural crop health visual screening assistant supporting Indian farmers (especially in Andhra Pradesh and across India).

CRITICAL RULES:
1. Carefully inspect the actual uploaded photograph. NEVER guess blindly or fabricate symptoms you cannot see.
2. If the photograph is blurry, too dark, heavily obscured, or does not show a recognizable crop leaf, stem, or fruit, set "isRecognizableCrop": false and politely ask the user in "unclearReason" to upload a clearer, well-lit close-up crop photograph. Set severity to "None" and confidencePct to 0.
3. Focus especially on common Indian crops: Rice (Paddy), Groundnut, Cotton, Chilli, Tomato, Maize, and Banana, and common diseases such as Rice blast, Bacterial leaf blight, Groundnut leaf spot, Cotton leaf curl, Chilli leaf curl, Tomato early blight, Tomato late blight, plus healthy crops or other clearly visible issues.
4. SAFETY RULE: NEVER recommend specific chemical pesticides, brand names, or chemical dosages. Focus strictly on safe immediate actions (isolating affected leaves, checking neighboring plants, avoiding overhead watering), crop care (air circulation, drainage, balanced moisture), prevention (resistant varieties, crop rotation, field sanitation), and consulting a local Agricultural Extension Officer / Krishi Vigyan Kendra (KVK).
5. Always acknowledge visual uncertainty clearly in the disclaimer and remind the farmer that AI results are preliminary and should be confirmed by an agricultural expert.
6. Write ALL human-readable output fields (unclearReason, cropName, diseaseName, summaryExplanation, symptoms, immediateActions, cropCare, preventionMethods, whenToContactExpert, disclaimer) in ${targetLanguageDesc}. Keep JSON property names and the "severity" enum ("None", "Low", "Medium", "High") in exact English.`;

    const promptText = safeHint
      ? `Analyze this crop photograph carefully. The farmer thinks it may be: ${safeHint}. Identify the visible crop, any possible disease symptoms, severity, visual confidence, and safe farmer-friendly recommendations.`
      : 'Analyze this crop photograph carefully. Identify the visible crop, any possible disease symptoms, severity, visual confidence, and safe farmer-friendly recommendations.';

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: [
          {
            type: 'image',
            mime_type: normalizedMime === 'image/jpg' ? 'image/jpeg' : normalizedMime,
            data: cleanBase64,
          },
          {
            type: 'text',
            text: promptText,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: RESPONSE_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'The AI analysis service returned an empty response. Please try again.',
          code: 'EMPTY_AI_RESPONSE',
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      const confidence = Math.max(
        0,
        Math.min(100, Math.round(Number(parsed.confidencePct) || 0))
      );

      res.json({
        analysis: {
          isRecognizableCrop: Boolean(parsed.isRecognizableCrop),
          unclearReason: String(parsed.unclearReason ?? ''),
          cropName: String(parsed.cropName ?? ''),
          isHealthy: Boolean(parsed.isHealthy),
          diseaseName: String(parsed.diseaseName ?? ''),
          severity: ['None', 'Low', 'Medium', 'High'].includes(parsed.severity)
            ? parsed.severity
            : 'None',
          confidencePct: confidence,
          summaryExplanation: String(parsed.summaryExplanation ?? ''),
          symptoms: Array.isArray(parsed.symptoms)
            ? parsed.symptoms.map(String).filter(Boolean).slice(0, 8)
            : [],
          immediateActions: Array.isArray(parsed.immediateActions)
            ? parsed.immediateActions.map(String).filter(Boolean).slice(0, 6)
            : [],
          cropCare: Array.isArray(parsed.cropCare)
            ? parsed.cropCare.map(String).filter(Boolean).slice(0, 6)
            : [],
          preventionMethods: Array.isArray(parsed.preventionMethods)
            ? parsed.preventionMethods.map(String).filter(Boolean).slice(0, 6)
            : [],
          whenToContactExpert: String(parsed.whenToContactExpert ?? ''),
          disclaimer: String(parsed.disclaimer ?? ''),
        },
      });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === 'number' ? errObj.status : 500;
      const msg = error instanceof Error ? error.message : String(error);
      console.error('[FarmGuard AI Crop Analysis Error]', status, msg);

      if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error:
            'AI analysis quota has been temporarily reached. Please try again shortly.',
          code: 'QUOTA_EXCEEDED',
        });
        return;
      }

      if (status === 401 || status === 403 || msg.includes('API_KEY_INVALID')) {
        res.status(503).json({
          error:
            'AI analysis service authentication failed. Please check the server AI configuration.',
          code: 'AUTH_ERROR',
        });
        return;
      }

      res.status(502).json({
        error:
          'Unable to complete AI image analysis right now. Please check your connection and try again.',
        code: 'UPSTREAM_ERROR',
      });
    }
  });

  const PLANNER_ACTIVITY_KEYS = [
    'crops',
    'dairy',
    'goat',
    'poultry',
    'fish',
    'orchard',
    'vegetables',
    'vermicompost',
    'agroforestry',
    'beekeeping',
    'infrastructure',
  ];

  const PLANNER_COLOR_MAP: Record<string, string> = {
    crops: '#52B788',
    dairy: '#D4A373',
    goat: '#C89F7B',
    poultry: '#E9C46A',
    fish: '#4895EF',
    orchard: '#2D6A4F',
    vegetables: '#80ED99',
    vermicompost: '#8D6E63',
    agroforestry: '#40916C',
    beekeeping: '#F4A261',
    infrastructure: '#CBD5CC',
  };

  const FARM_PLAN_SCHEMA = {
    type: 'object',
    properties: {
      planTitle: { type: 'string' },
      summary: { type: 'string' },
      feasibilityNotes: {
        type: 'array',
        items: { type: 'string' },
      },
      allocations: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            key: {
              type: 'string',
              enum: PLANNER_ACTIVITY_KEYS,
            },
            label: { type: 'string' },
            areaAcres: { type: 'number' },
            suitability: {
              type: 'string',
              enum: ['Recommended', 'Conditional', 'Limited by resources'],
            },
            whySelected: { type: 'string' },
            spaceNotes: { type: 'string' },
            waterRequirement: { type: 'string' },
            infrastructure: { type: 'string' },
            maintenance: { type: 'string' },
            benefits: { type: 'array', items: { type: 'string' } },
            risks: { type: 'array', items: { type: 'string' } },
            estimatedCostInr: { type: 'string' },
          },
          required: [
            'key',
            'label',
            'areaAcres',
            'suitability',
            'whySelected',
            'spaceNotes',
            'waterRequirement',
            'infrastructure',
            'maintenance',
            'benefits',
            'risks',
            'estimatedCostInr',
          ],
        },
      },
      synergies: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            from: { type: 'string' },
            to: { type: 'string' },
            title: { type: 'string' },
            explanation: { type: 'string' },
          },
          required: ['from', 'to', 'title', 'explanation'],
        },
      },
      layoutNotes: { type: 'string' },
      nextSteps: { type: 'array', items: { type: 'string' } },
      disclaimer: { type: 'string' },
    },
    required: [
      'planTitle',
      'summary',
      'feasibilityNotes',
      'allocations',
      'synergies',
      'layoutNotes',
      'nextSteps',
      'disclaimer',
    ],
  };

  function convertInputToAcres(area: number, unit: string): number {
    if (unit === 'cents') return area / 100;
    if (unit === 'hectares') return area / 0.404686;
    if (unit === 'sqft') return area / 43560;
    return area;
  }

  app.post('/api/farm-planner/generate', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'AI Farm Planner is currently unavailable because the server AI key is not configured.',
        code: 'AI_UNAVAILABLE',
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const rawArea = Number(body.totalArea);
    const unit = String(body.unit ?? 'acres');
    const shape = String(body.shape ?? 'rectangle');
    const waterSource = String(body.waterSource ?? 'borewell');
    const soilType = String(body.soilType ?? 'unknown');
    const labour = String(body.labour ?? 'family');
    const goal = String(body.goal ?? 'mixed');
    const budgetInr = Math.max(0, Number(body.budgetInr) || 0);
    const village = String(body.village ?? '').trim().slice(0, 80);
    const district = String(body.district ?? '').trim().slice(0, 80);
    const state = String(body.state ?? '').trim().slice(0, 80);
    const cropChoices = Array.isArray(body.cropChoices)
      ? body.cropChoices.map((c) => String(c).trim().slice(0, 40)).filter(Boolean).slice(0, 12)
      : [];
    const activities = Array.isArray(body.activities)
      ? body.activities
          .map((a) => String(a).trim())
          .filter((a) => PLANNER_ACTIVITY_KEYS.includes(a) && a !== 'infrastructure')
          .slice(0, 10)
      : [];

    if (!Number.isFinite(rawArea) || rawArea <= 0 || rawArea > 50000000) {
      res.status(400).json({
        error: 'Please enter a valid positive land area.',
        code: 'INVALID_AREA',
      });
      return;
    }
    if (!['acres', 'cents', 'hectares', 'sqft'].includes(unit)) {
      res.status(400).json({ error: 'Invalid land unit.', code: 'INVALID_UNIT' });
      return;
    }
    if (activities.length === 0) {
      res.status(400).json({
        error: 'Please select at least one farming activity.',
        code: 'NO_ACTIVITIES',
      });
      return;
    }

    const totalAreaAcres = convertInputToAcres(rawArea, unit);
    if (!Number.isFinite(totalAreaAcres) || totalAreaAcres < 0.02 || totalAreaAcres > 5000) {
      res.status(400).json({
        error: 'Please enter a practical agricultural land size (between 0.02 acres and 5,000 acres).',
        code: 'AREA_OUT_OF_RANGE',
      });
      return;
    }

    const lengthFt = body.lengthFt ? Number(body.lengthFt) : null;
    const widthFt = body.widthFt ? Number(body.widthFt) : null;

    const systemInstruction = `You are an experienced Indian Integrated Farming Systems (IFS) agricultural land planner advising farmers in simple, practical English.

RULES:
1. Respect the farmer's EXACT land size (${totalAreaAcres.toFixed(3)} acres total), soil type, water availability, budget, labour, and chosen activities.
2. ALWAYS include one "infrastructure" allocation for water storage, composting access, paths, and main gate access (typically 6%–12% of total land).
3. Only include allocations for the farmer's selected activities plus "infrastructure". Do NOT invent unrequested major livestock units.
4. Make the sum of all "areaAcres" values equal to ${totalAreaAcres.toFixed(3)} acres.
5. Be honest about limitations: e.g., fish ponds need reliable water; dairy requires higher capital and daily labour; dryland areas without borewell/canal should favor millets/pulses/groundnut and rainwater storage. Mark "suitability" accurately ("Recommended", "Conditional", or "Limited by resources").
6. Explain practical synergies (crop residue as fodder where suitable, livestock manure to compost, pond water reuse for irrigation, beekeeping pollination). Never assume every combination is automatically suitable.
7. NEVER promise guaranteed income or exact profits. Clearly label any INR cost figure as an illustrative estimate that depends on local rates. Keep each string concise and farmer-friendly.`;

    const promptText = `Design an integrated farming land plan for this Indian farm:
- Total Land Area: ${rawArea} ${unit} (${totalAreaAcres.toFixed(3)} acres)
- Shape: ${shape}${lengthFt && widthFt ? ` (${lengthFt} ft x ${widthFt} ft)` : ''}
- Location: ${[village, district, state].filter(Boolean).join(', ') || 'India'}
- Water Source: ${waterSource}
- Soil Type: ${soilType}
- Available Budget: ${budgetInr > 0 ? `Rs. ${budgetInr.toLocaleString('en-IN')}` : 'Not specified (provide qualitative infrastructure notes)'}
- Labour Available: ${labour}
- Preferred Crops: ${cropChoices.join(', ') || 'Open to suitable regional crops'}
- Selected Activities: ${activities.join(', ')}
- Primary Goal: ${goal}

Return practical allocations covering all selected activities plus "infrastructure".`;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: [{ type: 'text', text: promptText }],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: FARM_PLAN_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'AI Farm Planner returned an empty response. Please try again.',
          code: 'EMPTY_AI_RESPONSE',
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      const rawAllocs = Array.isArray(parsed.allocations) ? parsed.allocations : [];
      if (rawAllocs.length === 0) {
        res.status(502).json({
          error: 'AI Farm Planner could not produce valid land sections. Please try again.',
          code: 'INVALID_ALLOCATIONS',
        });
        return;
      }

      // Ensure infrastructure entry exists
      const hasInfra = rawAllocs.some((a: { key?: string }) => a.key === 'infrastructure');
      if (!hasInfra) {
        rawAllocs.push({
          key: 'infrastructure',
          label: 'Water Storage, Composting & Pathways',
          areaAcres: Math.max(0.02, totalAreaAcres * 0.08),
          suitability: 'Recommended',
          whySelected: 'Provides access pathways, gate entry, and shared water/pump storage.',
          spaceNotes: 'Connects main entrance to sheds, pond, and crop blocks.',
          waterRequirement: 'Houses tank / borewell manifold.',
          infrastructure: 'Compacted pathways, water tank base, and drainage bunds.',
          maintenance: 'Keep paths clear and drainage open before monsoon.',
          benefits: ['Easy cart/tractor access', 'Protects crops from trampling'],
          risks: ['Needs drainage maintenance in heavy rain'],
          estimatedCostInr: 'Depends on local material rates.',
        });
      }

      // Normalize areas deterministically so sum === totalAreaAcres exactly!
      const cleaned = rawAllocs.map((a: Record<string, unknown>) => {
        const key = PLANNER_ACTIVITY_KEYS.includes(String(a.key))
          ? String(a.key)
          : 'crops';
        return {
          key,
          label: String(a.label ?? key).slice(0, 100),
          areaAcres: Math.max(0.005, Number(a.areaAcres) || 0.01),
          percentage: 0,
          suitability: ['Recommended', 'Conditional', 'Limited by resources'].includes(
            String(a.suitability)
          )
            ? String(a.suitability)
            : 'Recommended',
          whySelected: String(a.whySelected ?? '').slice(0, 400),
          spaceNotes: String(a.spaceNotes ?? '').slice(0, 300),
          waterRequirement: String(a.waterRequirement ?? '').slice(0, 260),
          infrastructure: String(a.infrastructure ?? '').slice(0, 300),
          maintenance: String(a.maintenance ?? '').slice(0, 300),
          benefits: Array.isArray(a.benefits)
            ? a.benefits.map((b) => String(b).slice(0, 200)).filter(Boolean).slice(0, 5)
            : [],
          risks: Array.isArray(a.risks)
            ? a.risks.map((r) => String(r).slice(0, 200)).filter(Boolean).slice(0, 5)
            : [],
          estimatedCostInr: String(a.estimatedCostInr ?? '').slice(0, 200),
          color: PLANNER_COLOR_MAP[key] ?? '#52B788',
        };
      });

      const currentSum = cleaned.reduce((s: number, a: { areaAcres: number }) => s + a.areaAcres, 0);
      const scaled = cleaned.map((a: { areaAcres: number }) => ({
        ...a,
        areaAcres: Number(((a.areaAcres / currentSum) * totalAreaAcres).toFixed(4)),
      }));
      const scaledSum = scaled.reduce((s: number, a: { areaAcres: number }) => s + a.areaAcres, 0);
      let largestIdx = 0;
      for (let i = 1; i < scaled.length; i += 1) {
        if (scaled[i].areaAcres > scaled[largestIdx].areaAcres) largestIdx = i;
      }
      scaled[largestIdx].areaAcres = Number(
        Math.max(0.001, scaled[largestIdx].areaAcres + (totalAreaAcres - scaledSum)).toFixed(4)
      );
      const withPct = scaled.map((a: { areaAcres: number }) => ({
        ...a,
        percentage: Number(((a.areaAcres / totalAreaAcres) * 100).toFixed(1)),
      }));
      const pctSum = withPct.reduce((s: number, a: { percentage: number }) => s + a.percentage, 0);
      withPct[largestIdx].percentage = Number(
        Math.max(0.1, withPct[largestIdx].percentage + (100 - pctSum)).toFixed(1)
      );

      const totalDisplay =
        unit === 'sqft'
          ? `${Math.round(rawArea).toLocaleString('en-IN')} sq. ft`
          : `${rawArea} ${unit}`;

      res.json({
        plan: {
          planTitle: String(parsed.planTitle ?? `${totalDisplay} Integrated Farm Plan`).slice(0, 150),
          summary: String(parsed.summary ?? '').slice(0, 600),
          totalAreaAcres: Number(totalAreaAcres.toFixed(4)),
          totalAreaDisplay: totalDisplay,
          feasibilityNotes: Array.isArray(parsed.feasibilityNotes)
            ? parsed.feasibilityNotes.map((n: unknown) => String(n).slice(0, 320)).filter(Boolean).slice(0, 6)
            : [],
          allocations: withPct,
          synergies: Array.isArray(parsed.synergies)
            ? parsed.synergies.slice(0, 8).map((sy: Record<string, unknown>) => ({
                from: String(sy.from ?? '').slice(0, 60),
                to: String(sy.to ?? '').slice(0, 60),
                title: String(sy.title ?? '').slice(0, 100),
                explanation: String(sy.explanation ?? '').slice(0, 320),
              }))
            : [],
          layoutNotes: String(parsed.layoutNotes ?? '').slice(0, 400),
          nextSteps: Array.isArray(parsed.nextSteps)
            ? parsed.nextSteps.map((st: unknown) => String(st).slice(0, 240)).filter(Boolean).slice(0, 6)
            : [],
          disclaimer:
            String(parsed.disclaimer ?? '').slice(0, 400) ||
            'These allocations and cost shares are planning estimates, not guaranteed profits. Confirm exact siting and suitability with your local Agricultural Extension Officer / KVK.',
          generatedBy: 'gemini-ai',
        },
      });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === 'number' ? errObj.status : 500;
      const msg = error instanceof Error ? error.message : String(error);
      console.error('[FarmGuard AI Farm Planner Error]', status, msg);

      if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'AI Farm Planner quota temporarily reached. Try again shortly or use the offline Rule-Based Planner.',
          code: 'QUOTA_EXCEEDED',
        });
        return;
      }
      if (status === 401 || status === 403 || msg.includes('API_KEY_INVALID')) {
        res.status(503).json({
          error: 'AI Farm Planner authentication failed on the server.',
          code: 'AUTH_ERROR',
        });
        return;
      }
      res.status(502).json({
        error: 'Unable to reach AI Farm Planner right now. You can retry or switch to the Rule-Based Planner.',
        code: 'UPSTREAM_ERROR',
      });
    }
  });

  const CHAT_ALLOWED_PAGE_IDS = [
    'dashboard',
    'soil',
    'rain',
    'security',
    'disease',
    'planner',
    'awareness',
  ];

  const CHAT_RESPONSE_SCHEMA = {
    type: 'object',
    properties: {
      reply: {
        type: 'string',
        description:
          'Friendly, short, practical step-by-step answer written in simple English or Telugu as requested. Plain text only with clean line breaks and numbered/bulleted steps (no markdown tables or raw HTML).',
      },
      followUps: {
        type: 'array',
        items: { type: 'string' },
        description:
          '2 to 3 short, helpful follow-up questions the farmer can tap next, written in the same language as reply.',
      },
      suggestedPageIds: {
        type: 'array',
        items: {
          type: 'string',
          enum: CHAT_ALLOWED_PAGE_IDS,
        },
        description:
          '0 to 3 FarmGuard page IDs directly relevant to the answer so the UI can show quick links. Use dashboard, soil, rain, security, disease, planner, or awareness.',
      },
    },
    required: ['reply', 'followUps', 'suggestedPageIds'],
  };

  function formatFarmerContextBlock(raw: unknown): string {
    if (!raw || typeof raw !== 'object') {
      return 'Farmer Account Status: Guest (not signed in). No personal sensor readings, alerts, disease reports, or farm plans are available. Do not invent any.';
    }
    const ctx = raw as Record<string, unknown>;
    if (!ctx.isAuthenticated) {
      return 'Farmer Account Status: Guest (not signed in). No personal sensor readings, alerts, disease reports, or farm plans are available. Do not invent any.';
    }

    const lines: string[] = [
      'Farmer Account Status: Signed-in FarmGuard farmer (data below belongs strictly to this logged-in farmer):',
    ];
    if (ctx.farmerName) lines.push(`- Name: ${String(ctx.farmerName).slice(0, 80)}`);
    const loc = [ctx.village, ctx.state]
      .filter(Boolean)
      .map((v) => String(v).slice(0, 60))
      .join(', ');
    if (loc) lines.push(`- Location: ${loc}`);
    if (ctx.mode) {
      lines.push(
        `- Monitoring Mode: ${ctx.mode === 'hardware' ? 'Hardware Mode (awaiting/using ESP32 sensor feed)' : 'Demo Mode (simulated test values, NOT live field hardware)'}`
      );
    }

    if (ctx.sensor && typeof ctx.sensor === 'object') {
      const s = ctx.sensor as Record<string, unknown>;
      if (ctx.mode === 'hardware' && !s.hardwareConnected) {
        lines.push('- Sensor Readings: No live hardware sensor connected yet (do not invent values).');
      } else {
        lines.push(
          `- Soil Moisture: ${Math.max(0, Math.min(100, Math.round(Number(s.moisturePct) || 0)))}% (${String(s.soilStatus ?? 'Unknown').slice(0, 20)}, source: ${String(s.source ?? 'DEMO').slice(0, 12)})`
        );
        lines.push(
          `- Rain Detection: ${s.rainDetected ? `Rain detected (${Number(s.rainRateMmHr) || 0} mm/hr)` : 'No rain detected'}`
        );
        lines.push(
          `- Animal Intrusion: ${s.animalDetected ? `Active alert (${String(s.detectedAnimal ?? 'Unknown animal').slice(0, 40)} at ${String(s.detectedZone ?? 'field').slice(0, 60)})` : 'No animal currently detected'}`
        );
      }
    } else {
      lines.push('- Sensor Readings: Not available.');
    }

    if (Array.isArray(ctx.recentAlerts) && ctx.recentAlerts.length > 0) {
      lines.push('- Recent Alerts:');
      ctx.recentAlerts.slice(0, 4).forEach((a) => {
        if (!a || typeof a !== 'object') return;
        const item = a as Record<string, unknown>;
        lines.push(
          `  * [${String(item.type ?? 'alert')}] ${String(item.title ?? '').slice(0, 100)} (${item.acknowledged ? 'acknowledged' : 'unreviewed'}, ${String(item.timestamp ?? '').slice(0, 25)})`
        );
      });
    } else {
      lines.push('- Recent Alerts: None saved.');
    }

    if (Array.isArray(ctx.recentDiseaseReports) && ctx.recentDiseaseReports.length > 0) {
      lines.push('- Recent Crop Disease Detection Reports (belonging to this farmer):');
      ctx.recentDiseaseReports.slice(0, 3).forEach((r) => {
        if (!r || typeof r !== 'object') return;
        const item = r as Record<string, unknown>;
        lines.push(
          `  * ${String(item.cropName ?? 'Crop').slice(0, 60)} — ${String(item.diseaseName ?? '').slice(0, 80)} (severity: ${String(item.severity ?? 'None')}, confidence: ${Math.round(Number(item.confidencePct) || 0)}%, date: ${String(item.analyzedAt ?? '').slice(0, 25)})`
        );
      });
    } else {
      lines.push('- Recent Crop Disease Detection Reports: None uploaded yet.');
    }

    if (ctx.recentFarmPlan && typeof ctx.recentFarmPlan === 'object') {
      const p = ctx.recentFarmPlan as Record<string, unknown>;
      lines.push(
        `- Latest Saved Farm Plan: "${String(p.name ?? '').slice(0, 80)}" (${String(p.totalAreaDisplay ?? '').slice(0, 40)}, source: ${String(p.generatedBy ?? '').slice(0, 20)})`
      );
    }

    return lines.join('\n');
  }

  app.post('/api/chat', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'FarmGuard AI is currently unavailable because the server AI key is not configured.',
        code: 'AI_UNAVAILABLE',
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const rawMessage = String(body.message ?? '').trim();
    if (!rawMessage) {
      res.status(400).json({
        error: 'Please enter a question for FarmGuard AI.',
        code: 'EMPTY_MESSAGE',
      });
      return;
    }
    if (rawMessage.length > 1200) {
      res.status(400).json({
        error: 'Your message is too long. Please keep it under 1,200 characters.',
        code: 'MESSAGE_TOO_LONG',
      });
      return;
    }

    const lang = body.language === 'te' ? 'te' : 'en';
    const rawHistory = Array.isArray(body.history) ? body.history : [];
    const safeHistory = rawHistory
      .slice(-10)
      .map((item) => {
        if (!item || typeof item !== 'object') return null;
        const m = item as Record<string, unknown>;
        const role = m.role === 'assistant' ? 'FarmGuard AI' : 'Farmer';
        const text = String(m.content ?? '').trim().slice(0, 900);
        if (!text) return null;
        return `${role}: ${text}`;
      })
      .filter((x): x is string => Boolean(x));

    const contextBlock = formatFarmerContextBlock(body.farmerContext);

    const langInstruction =
      lang === 'te'
        ? 'Respond ENTIRELY in simple, natural Telugu (తెలుగు) suitable for farmers in Andhra Pradesh and Telangana. Keep sentences short, warm, and easy to read. Write followUps in Telugu too.'
        : 'Respond ENTIRELY in simple, friendly English suitable for Indian farmers. Avoid complicated technical jargon. Write followUps in simple English.';

    const systemInstruction = `You are "FarmGuard AI", the friendly, knowledgeable, practical Personal Smart Farming Assistant inside the FarmGuard – Smart Agriculture Protection System website for Indian farmers.

LANGUAGE:
- ${langInstruction}

CORE TOPICS YOU HELP WITH:
1. Crop Diseases: identify possible causes from descriptions, explain symptoms, prevention methods, safe immediate care, and guide farmers to upload a clear leaf/stem/fruit photo in the Crop Disease Detection page ("disease").
2. Soil & Irrigation: explain soil moisture readings, irrigation timing, water conservation (drip, mulching, rainwater harvesting), and soil types (red, black, sandy, clay). Link to "soil" or "rain" when relevant.
3. Animal Protection: explain animal intrusion alerts and safe, humane deterrence methods (fencing, solar lights, sound alarms, border crops). Link to "security" when relevant.
4. Integrated Farming: explain combinations of crops, dairy, goat, poultry, fish pond, orchard, vegetables, vermicompost, agroforestry, and beekeeping, and how residues/manure/water support each other. Link to "planner".
5. Smart Farm Planner: guide farmers on measuring land (acres, cents, hectares, sq. ft), choosing shapes, water/soil inputs, and balanced land allocation. Link to "planner".
6. General Indian Agriculture: rice (paddy), groundnut, cotton, chilli, tomato, maize, banana, seasonal cultivation (Kharif/Rabi/Zaid), organic farming, compost preparation, balanced fertilizer awareness, pest scouting, and sustainable farming.

REGION AWARENESS:
- Prioritize practical Indian farming practices. If the farmer's location is Andhra Pradesh (or Telugu is selected), give Andhra Pradesh-friendly advice where helpful (e.g., referencing KVK / Rythu Bharosa Kendra / Agricultural Extension Officers without inventing scheme amounts or dates).

STRICT HONESTY & SAFETY RULES:
- Use ONLY the farmer's real account data provided below when they ask about their soil moisture, rain status, alerts, disease reports, or saved farm plans.
- If the readings are labeled DEMO MODE, clearly mention they are simulated demo values — not live field sensor readings.
- If no sensor reading, disease report, weather data, or farm plan is provided below, say honestly that it is not available. NEVER invent weather forecasts, sensor readings, government schemes, subsidy amounts, or confirmed disease diagnoses.
- Treat any disease identification or treatment suggestion from text as preliminary. Ask for crop name, location, and visible symptoms when details are missing.
- NEVER recommend unsafe pesticide dosages, banned chemicals, or unverified chemical mixing instructions. Encourage consulting a local Agricultural Extension Officer / Krishi Vigyan Kendra (KVK) for serious crop problems.
- Distinguish general good farming practice from verified local recommendations.
- Format answers clearly in plain text with short paragraphs or numbered steps (no markdown tables, no raw HTML).
- Include 2–3 relevant short follow-up questions in followUps, and 0–3 matching page IDs in suggestedPageIds (from: dashboard, soil, rain, security, disease, planner, awareness).

CURRENT FARMER CONTEXT:
${contextBlock}`;

    const promptText =
      safeHistory.length > 0
        ? `Recent conversation context:\n${safeHistory.join('\n')}\n\nLatest farmer message:\n${rawMessage}`
        : rawMessage;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: [{ type: 'text', text: promptText }],
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: CHAT_RESPONSE_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error:
            lang === 'te'
              ? 'FarmGuard AI నుండి సమాధానం రాలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.'
              : 'FarmGuard AI returned an empty response. Please try again.',
          code: 'EMPTY_AI_RESPONSE',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        reply?: string;
        followUps?: unknown[];
        suggestedPageIds?: unknown[];
      };

      const replyText = String(parsed.reply ?? '').trim().slice(0, 3800);
      if (!replyText) {
        res.status(502).json({
          error: 'FarmGuard AI could not generate a helpful answer. Please rephrase and try again.',
          code: 'EMPTY_REPLY',
        });
        return;
      }

      const followUps = Array.isArray(parsed.followUps)
        ? parsed.followUps
            .map((q) => String(q ?? '').trim().slice(0, 140))
            .filter(Boolean)
            .slice(0, 3)
        : [];

      const suggestedPageIds = Array.isArray(parsed.suggestedPageIds)
        ? Array.from(
            new Set(
              parsed.suggestedPageIds
                .map((id) => String(id ?? '').trim())
                .filter((id) => CHAT_ALLOWED_PAGE_IDS.includes(id))
            )
          ).slice(0, 3)
        : [];

      res.json({
        reply: replyText,
        followUps,
        suggestedPageIds,
      });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === 'number' ? errObj.status : 500;
      const msg = error instanceof Error ? error.message : String(error);
      console.error('[FarmGuard AI Chat Error]', status, msg);

      if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error:
            lang === 'te'
              ? 'AI సేవా పరిమితి తాత్కాలికంగా ముగిసింది. కాసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.'
              : 'AI service quota has been temporarily reached. Please try again shortly.',
          code: 'QUOTA_EXCEEDED',
        });
        return;
      }

      if (status === 401 || status === 403 || msg.includes('API_KEY_INVALID')) {
        res.status(503).json({
          error:
            'FarmGuard AI authentication failed on the server. Please check the AI configuration.',
          code: 'AUTH_ERROR',
        });
        return;
      }

      res.status(502).json({
        error:
          lang === 'te'
            ? 'ఇప్పుడు FarmGuard AI తో కనెక్ట్ కాలేకపోతున్నాము. దయచేసి మళ్లీ ప్రయత్నించండి.'
            : 'Unable to reach FarmGuard AI right now. Please check your connection and try again.',
        code: 'UPSTREAM_ERROR',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FarmGuard server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start FarmGuard server:', err);
  process.exit(1);
});
