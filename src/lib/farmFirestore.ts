import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type {
  AccountStatus,
  ActivityAction,
  AdminUserSummary,
  AlertEvent,
  AnimalType,
  ChatLanguage,
  ChatMessage,
  DiseaseHistoryRecord,
  Language,
  PageId,
  SensorSnapshot,
  SensorSourceMode,
  SystemActivityEntry,
  UserProfile,
  UserRole,
} from '../types/farmguard';
import type {
  FarmPlanResult,
  FarmPlannerInput,
  SavedFarmPlan,
} from '../types/farmPlanner';
import {
  OperationType,
  db,
  handleFirestoreError,
} from './firebase';

export const MOBILE_PATTERN = /^$|^[+0-9\s\-]{7,20}$/;

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 128);
  return cleaned || `id-${Date.now()}`;
}

function clampStr(val: string | null | undefined, max: number): string {
  if (!val) return '';
  return String(val).trim().slice(0, max);
}

function clampStrList(arr: string[] | undefined, maxItems: number): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((item) => String(item ?? '').trim().slice(0, 300))
    .filter(Boolean)
    .slice(0, maxItems);
}

function toIsoString(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function mapUserDoc(uid: string, data: Record<string, unknown>): UserProfile {
  return {
    uid: String(data.uid ?? uid),
    fullName: String(data.fullName ?? 'Farmer'),
    email: String(data.email ?? ''),
    mobile: String(data.mobile ?? ''),
    village: String(data.village ?? ''),
    state: String(data.state ?? ''),
    role: data.role === 'admin' ? 'admin' : 'farmer',
    accountStatus: data.accountStatus === 'suspended' ? 'suspended' : 'active',
    language:
      data.language === 'te' || data.language === 'hi' ? data.language : 'en',
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  };
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return mapUserDoc(uid, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function checkAdminDocExists(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function createUserProfile(input: {
  uid: string;
  fullName: string;
  email: string;
  mobile?: string;
  village?: string;
  state?: string;
  role: UserRole;
  language: Language;
}): Promise<UserProfile> {
  const path = `users/${input.uid}`;
  const cleanMobile = clampStr(input.mobile ?? '', 20);
  const payload = {
    uid: sanitizeId(input.uid),
    fullName: clampStr(input.fullName, 100) || 'Farmer',
    email: clampStr(input.email, 150),
    mobile: MOBILE_PATTERN.test(cleanMobile) ? cleanMobile : '',
    village: clampStr(input.village ?? '', 100),
    state: clampStr(input.state ?? '', 80),
    role: input.role,
    accountStatus: 'active' as AccountStatus,
    language: input.language,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'users', input.uid), payload);
    const now = new Date().toISOString();
    return {
      ...payload,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOwnUserProfile(
  uid: string,
  updates: {
    fullName: string;
    mobile: string;
    village: string;
    state: string;
    language: Language;
  }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      fullName: clampStr(updates.fullName, 100) || 'Farmer',
      mobile: clampStr(updates.mobile, 20),
      village: clampStr(updates.village, 100),
      state: clampStr(updates.state, 80),
      language: updates.language,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function logSystemActivity(input: {
  actorUid: string;
  actorName: string;
  action: ActivityAction;
  detail: string;
}): Promise<void> {
  const eventId = sanitizeId(`act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const path = `systemActivity/${eventId}`;
  try {
    await setDoc(doc(db, 'systemActivity', eventId), {
      actorUid: sanitizeId(input.actorUid),
      actorName: clampStr(input.actorName, 100) || 'User',
      action: input.action,
      detail: clampStr(input.detail, 240),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    // Activity logging should not break primary user flows if temporarily offline
    console.warn('Activity log skipped:', path, error);
  }
}

// --- Farm State Sync ---
export async function fetchUserFarmState(uid: string): Promise<{
  mode: SensorSourceMode;
  soundMuted: boolean;
  sensor: SensorSnapshot;
} | null> {
  const path = `users/${uid}/farmState/current`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'farmState', 'current'));
    if (!snap.exists()) return null;
    const d = snap.data() as Record<string, unknown>;
    return {
      mode: d.mode === 'hardware' ? 'hardware' : 'demo',
      soundMuted: Boolean(d.soundMuted),
      sensor: {
        moisturePct: Math.max(0, Math.min(100, Math.round(Number(d.moisturePct) || 54))),
        rainDetected: Boolean(d.rainDetected),
        rainRateMmHr: Number(d.rainRateMmHr) || 0,
        animalDetected: Boolean(d.animalDetected),
        detectedAnimal: d.detectedAnimal ? (String(d.detectedAnimal) as AnimalType) : null,
        detectedZone: d.detectedZone ? String(d.detectedZone) : null,
        lastAnimalAt: d.lastAnimalAt ? String(d.lastAnimalAt) : null,
        lastRainAt: d.lastRainAt ? String(d.lastRainAt) : null,
        updatedAt: toIsoString(d.updatedAt),
        source: d.source === 'HARDWARE' ? 'HARDWARE' : 'DEMO',
        hardwareConnected: Boolean(d.hardwareConnected),
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserFarmState(
  uid: string,
  state: {
    mode: SensorSourceMode;
    soundMuted: boolean;
    sensor: SensorSnapshot;
  }
): Promise<void> {
  const path = `users/${uid}/farmState/current`;
  const ref = doc(db, 'users', uid, 'farmState', 'current');
  const payload = {
    ownerId: sanitizeId(uid),
    mode: state.mode,
    soundMuted: Boolean(state.soundMuted),
    moisturePct: Math.max(0, Math.min(100, Math.round(state.sensor.moisturePct))),
    rainDetected: Boolean(state.sensor.rainDetected),
    rainRateMmHr: Math.max(0, Math.min(500, Number(state.sensor.rainRateMmHr) || 0)),
    animalDetected: Boolean(state.sensor.animalDetected),
    detectedAnimal: clampStr(state.sensor.detectedAnimal, 40),
    detectedZone: clampStr(state.sensor.detectedZone, 100),
    lastAnimalAt: clampStr(state.sensor.lastAnimalAt, 40),
    lastRainAt: clampStr(state.sensor.lastRainAt, 40),
    source: state.sensor.source,
    hardwareConnected: Boolean(state.sensor.hardwareConnected),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Private Alerts ---
export async function fetchUserAlerts(uid: string): Promise<AlertEvent[]> {
  const path = `users/${uid}/alerts`;
  try {
    const q = query(
      collection(db, 'users', uid, 'alerts'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data() as Record<string, unknown>;
      return {
        id: docSnap.id,
        type: (['animal', 'rain', 'soil', 'security'].includes(String(d.type))
          ? d.type
          : 'security') as AlertEvent['type'],
        title: String(d.title ?? ''),
        description: String(d.description ?? ''),
        timestamp: String(d.timestamp ?? toIsoString(d.createdAt)),
        acknowledged: Boolean(d.acknowledged),
        source: d.source === 'HARDWARE' ? 'HARDWARE' : 'DEMO',
        severity: (['normal', 'warning', 'danger'].includes(String(d.severity))
          ? d.severity
          : 'normal') as AlertEvent['severity'],
        animalType: d.animalType ? (String(d.animalType) as AnimalType) : undefined,
        zone: d.zone ? String(d.zone) : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createUserAlert(uid: string, alert: AlertEvent): Promise<string> {
  const alertId = sanitizeId(alert.id);
  const path = `users/${uid}/alerts/${alertId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'alerts', alertId), {
      id: alertId,
      ownerId: sanitizeId(uid),
      type: alert.type,
      title: clampStr(alert.title, 160) || 'Farm Alert',
      description: clampStr(alert.description, 500),
      timestamp: clampStr(alert.timestamp, 40),
      acknowledged: Boolean(alert.acknowledged),
      source: alert.source,
      severity: alert.severity,
      animalType: clampStr(alert.animalType, 40),
      zone: clampStr(alert.zone, 100),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return alertId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function acknowledgeUserAlert(uid: string, alertId: string): Promise<void> {
  const cleanId = sanitizeId(alertId);
  const path = `users/${uid}/alerts/${cleanId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'alerts', cleanId), {
      acknowledged: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteUserAlert(uid: string, alertId: string): Promise<void> {
  const cleanId = sanitizeId(alertId);
  const path = `users/${uid}/alerts/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'alerts', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Private Disease Reports ---
export async function fetchUserDiseaseReports(
  uid: string
): Promise<DiseaseHistoryRecord[]> {
  const path = `users/${uid}/diseaseReports`;
  try {
    const q = query(
      collection(db, 'users', uid, 'diseaseReports'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data() as Record<string, unknown>;
      return {
        id: docSnap.id,
        analyzedAt: String(d.analyzedAt ?? toIsoString(d.createdAt)),
        cropHint: String(d.cropHint ?? ''),
        thumbnailDataUrl: String(d.thumbnailDataUrl ?? ''),
        analysis: {
          isRecognizableCrop: true,
          unclearReason: '',
          cropName: String(d.cropName ?? ''),
          diseaseName: String(d.diseaseName ?? ''),
          isHealthy: Boolean(d.isHealthy),
          severity: (['None', 'Low', 'Medium', 'High'].includes(String(d.severity))
            ? d.severity
            : 'None') as DiseaseHistoryRecord['analysis']['severity'],
          confidencePct: Math.max(0, Math.min(100, Math.round(Number(d.confidencePct) || 0))),
          summaryExplanation: String(d.summaryExplanation ?? ''),
          symptoms: Array.isArray(d.symptoms) ? d.symptoms.map(String) : [],
          immediateActions: Array.isArray(d.immediateActions)
            ? d.immediateActions.map(String)
            : [],
          cropCare: Array.isArray(d.cropCare) ? d.cropCare.map(String) : [],
          preventionMethods: Array.isArray(d.preventionMethods)
            ? d.preventionMethods.map(String)
            : [],
          whenToContactExpert: String(d.whenToContactExpert ?? ''),
          disclaimer: String(d.disclaimer ?? ''),
        },
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserDiseaseReport(
  uid: string,
  record: DiseaseHistoryRecord
): Promise<string> {
  const reportId = sanitizeId(record.id);
  const path = `users/${uid}/diseaseReports/${reportId}`;
  const safeThumb =
    record.thumbnailDataUrl.length <= 88000 ? record.thumbnailDataUrl : '';
  try {
    await setDoc(doc(db, 'users', uid, 'diseaseReports', reportId), {
      id: reportId,
      ownerId: sanitizeId(uid),
      analyzedAt: clampStr(record.analyzedAt, 40),
      cropHint: clampStr(record.cropHint, 60),
      cropName: clampStr(record.analysis.cropName, 100),
      diseaseName: clampStr(record.analysis.diseaseName, 140),
      isHealthy: Boolean(record.analysis.isHealthy),
      severity: record.analysis.severity,
      confidencePct: Math.max(
        0,
        Math.min(100, Math.round(Number(record.analysis.confidencePct) || 0))
      ),
      summaryExplanation: clampStr(record.analysis.summaryExplanation, 800),
      symptoms: clampStrList(record.analysis.symptoms, 8),
      immediateActions: clampStrList(record.analysis.immediateActions, 6),
      cropCare: clampStrList(record.analysis.cropCare, 6),
      preventionMethods: clampStrList(record.analysis.preventionMethods, 6),
      whenToContactExpert: clampStr(record.analysis.whenToContactExpert, 600),
      disclaimer: clampStr(record.analysis.disclaimer, 600),
      thumbnailDataUrl: safeThumb,
      createdAt: serverTimestamp(),
    });
    return reportId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteUserDiseaseReport(
  uid: string,
  reportId: string
): Promise<void> {
  const cleanId = sanitizeId(reportId);
  const path = `users/${uid}/diseaseReports/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'diseaseReports', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Private Saved Farm Plans ---
export async function fetchUserFarmPlans(uid: string): Promise<SavedFarmPlan[]> {
  const path = `users/${uid}/farmPlans`;
  try {
    const q = query(
      collection(db, 'users', uid, 'farmPlans'),
      where('ownerId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data() as Record<string, unknown>;
      return {
        id: docSnap.id,
        ownerId: String(d.ownerId ?? uid),
        name: String(d.name ?? 'Farm Plan'),
        createdAt: toIsoString(d.createdAt),
        updatedAt: toIsoString(d.updatedAt),
        input: d.input as FarmPlannerInput,
        result: d.result as FarmPlanResult,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserFarmPlan(
  uid: string,
  plan: {
    id: string;
    name: string;
    input: FarmPlannerInput;
    result: FarmPlanResult;
  }
): Promise<SavedFarmPlan> {
  const planId = sanitizeId(plan.id);
  const path = `users/${uid}/farmPlans/${planId}`;
  const payload = {
    id: planId,
    ownerId: sanitizeId(uid),
    name: clampStr(plan.name, 140) || 'Integrated Farm Plan',
    totalAreaAcres: Number(plan.result.totalAreaAcres.toFixed(4)),
    unit: plan.input.unit,
    shape: plan.input.shape,
    planTitle: clampStr(plan.result.planTitle, 160) || 'Farm Plan',
    generatedBy: plan.result.generatedBy,
    input: plan.input,
    result: plan.result,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'users', uid, 'farmPlans', planId), payload);
    const now = new Date().toISOString();
    return {
      id: planId,
      ownerId: uid,
      name: payload.name,
      createdAt: now,
      updatedAt: now,
      input: plan.input,
      result: plan.result,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteUserFarmPlan(
  uid: string,
  planId: string
): Promise<void> {
  const cleanId = sanitizeId(planId);
  const path = `users/${uid}/farmPlans/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'farmPlans', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Private AI Chat Messages ---
const ALLOWED_CHAT_PAGE_IDS = new Set<string>([
  'dashboard',
  'soil',
  'rain',
  'security',
  'disease',
  'planner',
  'awareness',
  'home',
  'about',
]);

export async function fetchUserChatMessages(uid: string): Promise<ChatMessage[]> {
  const path = `users/${uid}/chatMessages`;
  try {
    const q = query(
      collection(db, 'users', uid, 'chatMessages'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'asc'),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data() as Record<string, unknown>;
      const rawPages = Array.isArray(d.suggestedPageIds)
        ? d.suggestedPageIds.map(String).filter((id) => ALLOWED_CHAT_PAGE_IDS.has(id))
        : [];
      return {
        id: docSnap.id,
        role: d.role === 'assistant' ? 'assistant' : 'user',
        content: String(d.content ?? ''),
        language: (d.language === 'te' ? 'te' : 'en') as ChatLanguage,
        createdAt: toIsoString(d.createdAt),
        followUps: Array.isArray(d.followUps) ? d.followUps.map(String) : [],
        suggestedPageIds: rawPages as PageId[],
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserChatMessage(
  uid: string,
  msg: ChatMessage
): Promise<string> {
  const msgId = sanitizeId(msg.id);
  const path = `users/${uid}/chatMessages/${msgId}`;
  const cleanContent = clampStr(msg.content, 3900) || '...';
  const cleanFollowUps = clampStrList(msg.followUps, 5);
  const cleanPageIds = (msg.suggestedPageIds ?? [])
    .filter((id) => ALLOWED_CHAT_PAGE_IDS.has(id))
    .slice(0, 5);
  try {
    await setDoc(doc(db, 'users', uid, 'chatMessages', msgId), {
      id: msgId,
      ownerId: sanitizeId(uid),
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: cleanContent,
      language: msg.language === 'te' ? 'te' : 'en',
      followUps: cleanFollowUps,
      suggestedPageIds: cleanPageIds,
      createdAt: serverTimestamp(),
    });
    return msgId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function clearUserChatMessages(
  uid: string,
  messageIds: string[]
): Promise<void> {
  if (messageIds.length === 0) return;
  await Promise.all(
    messageIds.map(async (rawId) => {
      const cleanId = sanitizeId(rawId);
      const path = `users/${uid}/chatMessages/${cleanId}`;
      try {
        await deleteDoc(doc(db, 'users', uid, 'chatMessages', cleanId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    })
  );
}

// --- Admin Queries (Strictly Enforced by Firestore Rules) ---
export async function adminFetchUsersAndOverview(): Promise<AdminUserSummary[]> {
  const path = 'users';
  try {
    const q = query(
      collection(db, 'users'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    const summaries = await Promise.all(
      snap.docs.map(async (userDoc) => {
        const profile = mapUserDoc(userDoc.id, userDoc.data() as Record<string, unknown>);
        let farmState: AdminUserSummary['farmState'] = null;
        let alertCount = 0;
        let unacknowledgedCount = 0;
        let reportCount = 0;

        try {
          const fsSnap = await getDoc(doc(db, 'users', profile.uid, 'farmState', 'current'));
          if (fsSnap.exists()) {
            const fd = fsSnap.data() as Record<string, unknown>;
            farmState = {
              moisturePct: Math.round(Number(fd.moisturePct) || 0),
              rainDetected: Boolean(fd.rainDetected),
              animalDetected: Boolean(fd.animalDetected),
              mode: fd.mode === 'hardware' ? 'hardware' : 'demo',
              updatedAt: toIsoString(fd.updatedAt),
            };
          }
        } catch {
          // User may not have initialized farmState yet
        }

        try {
          const [totalAlertsSnap, unackSnap, reportsSnap] = await Promise.all([
            getCountFromServer(collection(db, 'users', profile.uid, 'alerts')),
            getCountFromServer(
              query(
                collection(db, 'users', profile.uid, 'alerts'),
                where('acknowledged', '==', false)
              )
            ),
            getCountFromServer(collection(db, 'users', profile.uid, 'diseaseReports')),
          ]);
          alertCount = totalAlertsSnap.data().count;
          unacknowledgedCount = unackSnap.data().count;
          reportCount = reportsSnap.data().count;
        } catch {
          // Keep zero counts on missing collections
        }

        return {
          profile,
          farmState,
          alertCount,
          unacknowledgedCount,
          reportCount,
        };
      })
    );
    return summaries;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminFetchSystemActivity(): Promise<SystemActivityEntry[]> {
  const path = 'systemActivity';
  try {
    const q = query(
      collection(db, 'systemActivity'),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        actorUid: String(data.actorUid ?? ''),
        actorName: String(data.actorName ?? 'User'),
        action: String(data.action ?? 'LOGIN') as ActivityAction,
        detail: String(data.detail ?? ''),
        createdAt: toIsoString(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminUpdateUserAccountStatus(
  targetUid: string,
  accountStatus: AccountStatus
): Promise<void> {
  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      accountStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateUserRole(
  targetUid: string,
  role: UserRole
): Promise<void> {
  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      role,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
