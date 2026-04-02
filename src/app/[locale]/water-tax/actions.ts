"use server";

/* ============================================================
   Imports
============================================================ */

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import type {
  WaterCitizenCandidate,
  CitizenAuthSession,
  WaterCitizenLandingData,
  CitizenLookupKind,
  WaterConnectionSummary,
} from "@/types/water-tax.types";
import { ApiResponse } from "@/types/common.types";

import { searchConsumer } from "@/services/waterConsumerService";
import { 
  fetchConsumerMeterReadings, 
  createMeterReading,
  type CreateMeterReadingRequest,
} from "@/services/meterReadingService";
import { masterService } from "@/services/master.service";

/* ============================================================
   Constants & Helpers
============================================================ */

const SESSION_COOKIE = "wt_citizen_session_id";

const sessions = new Map<string, CitizenAuthSession>();

function nowIso() {
  return new Date().toISOString();
}

function addMinutesIso(minutes: number) {
  return new Date(Date.now() + minutes * 60_000).toISOString();
}

function isMobileLike(q: string) {
  const digits = q.replace(/\D/g, "");
  return digits.length >= 10;
}

function detectLookupKind(query: string): CitizenLookupKind {
  const q = query.trim();
  if (!q) return "unknown";
  if (isMobileLike(q)) return "mobile";
  if (/^cns[-\s]?\d+/i.test(q)) return "consumerNo";
  if (/^prop[-\s]?\d+/i.test(q)) return "propertyNo";
  if (q.length >= 3) return "name";
  return "unknown";
}

function maskTarget(query: string, kind: CitizenLookupKind): string {
  if (kind === "mobile") {
    const digits = query.replace(/\D/g, "");
    const last2 = digits.slice(-2);
    return `${digits.slice(0, 2)}XXXXXX${last2}`;
  }
  return "your registered contact";
}

async function getSessionIdFromCookie(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

/* ============================================================
   API Fetch (kept as-is)
============================================================ */

async function fetchConnectionsFromApi(
  query: string,
  kind: CitizenLookupKind
): Promise<WaterConnectionSummary[]> {
  try {
    // const result = await fetchConsumerData(query);
    // if (result?.error) return [];
    // return result?.data ?? [];
    return [];
  } catch {
    return [];
  }
}

/* ============================================================
   Landing Page Data
============================================================ */

export async function getCitizenLandingData(): Promise<WaterCitizenLandingData> {
  return {
    branding: {
      corporationName: "Municipal Corporation",
      portalName: "AquaFlow Portal",
      versionTag: "v2.0 Aqua",
      systemStatus: "Aqua",
    },
    heroKicker: "Next-Gen Water Management System",
    heroTitleLine1: "Transform Your",
    heroTitleAccent: "Water Services",
    heroTitleLine3: "Experience",
    heroDescription:
      "Seamlessly manage water connections, pay bills instantly, and track everything in real-time.",
    stats: [
      { label: "Citizens Served", value: "50,000+", hint: "Registered users" },
      { label: "Connections", value: "2,000+", hint: "Active connections" },
      { label: "Avg Resolution", value: "2 Days", hint: "Grievances" },
      { label: "SLA Compliance", value: "5/5", hint: "Service rating" },
    ],
  };
}

/* ============================================================
   Session Helpers
============================================================ */

export async function getCitizenSession() {
  const sid = await getSessionIdFromCookie();
  if (!sid) return null;
  return sessions.get(sid) ?? null;
}

export async function clearCitizenSession(): Promise<void> {
  const sid = await getSessionIdFromCookie();
  if (sid) sessions.delete(sid);

  // Remove session cookie for all paths
  const store = await cookies();
  // @ts-ignore
  store.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
  // Also try to clear for locale subpaths (for safety)
  ["/en", "/hi", "/mr"].forEach(localePath => {
    // @ts-ignore
    store.set(SESSION_COOKIE, "", { path: localePath, maxAge: 0 });
  });

  revalidatePath("/water-tax/citizen");
  redirect("/water-tax/citizen?view=login");
}

/* ============================================================
   OTP – SESSION BASED FLOW (UI ACTIONS)
============================================================ */

export async function sendOtpAction(formData: FormData): Promise<void> {
  const query = String(formData.get("query") ?? "").trim();
  if (!query) redirect("/water-tax/citizen?view=login&err=missing");

  const lookupKind = detectLookupKind(query);

  const sessionId = String(Date.now());
  const otp = "123456";

  const session: CitizenAuthSession = {
    sessionId,
    lookupQuery: query,
    lookupKind,
    otpTargetMasked: maskTarget(query, lookupKind),
    otp,
    otpExpiresAtIso: addMinutesIso(5),
    citizenId: undefined,
    connections: [],
  };

  sessions.set(sessionId, session);

  const store = await cookies();
  store.set(SESSION_COOKIE, sessionId, { path: "/", httpOnly: true });

  revalidatePath("/water-tax/citizen");
  redirect("/water-tax/citizen?view=otp");
}

export async function verifyOtpAction(formData: FormData): Promise<void> {
  const otp = String(formData.get("otp") ?? "").trim();

  // Authenticate user by searching for consumer
  const sid = await getSessionIdFromCookie();
  if (!sid) {
    console.error("❌ [verifyOtpAction] No session ID cookie found");
    redirect("/water-tax/citizen?view=login&err=session");
  }

  const session = sessions.get(sid);
  if (!session) {
    console.error(`❌ [verifyOtpAction] Session "${sid}" not found in Map`);
    redirect("/water-tax/citizen?view=login&err=session");
  }

  if (new Date(session.otpExpiresAtIso).getTime() < Date.now()) {
    console.error("❌ [verifyOtpAction] OTP expired");
    redirect("/water-tax/citizen?view=login&err=otp_expired");
  }

  if (otp !== session.otp) {
    console.warn(`⚠️ [verifyOtpAction] Invalid OTP attempt for session ${sid}`);
    redirect("/water-tax/citizen?view=otp&err=otp_invalid");
  }

  let consumerList: any[] = [];
  try {
    if (process.env.NODE_ENV === 'development') {
        process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    }

    console.log(`🔍 [verifyOtpAction] Searching for consumer with query: "${session.lookupQuery}"`);
    const result = await searchConsumer({ query: session.lookupQuery });
    
    const rawData = result?.items || result || [];
    consumerList = Array.isArray(rawData) ? rawData : [rawData];
    
    console.log(`📊 [verifyOtpAction] Consumers found: ${consumerList.length}`);
  } catch (error: any) {
    console.error("❌ [verifyOtpAction] Search consumer failed:", error?.message || error);
    // Propagate the actual error to the UI
    redirect(`/water-tax/citizen?view=otp&err=service_error&msg=${encodeURIComponent(error?.message || 'Search service unavailable')}`);
  }

  if (!consumerList.length) {
    redirect("/water-tax/citizen?view=login&err=not_found");
  }

  // Store authenticated user ID and connections in session
  const first = consumerList[0];
  // Ensure we have a valid ID
  const citizenId = String(first.consumerID || first.consumerNumber || '');
  if (!citizenId) {
    console.error("Invalid consumer data (missing ID):", first);
    redirect("/water-tax/citizen?view=login&err=data_error");
  }

  session.citizenId = citizenId;
  session.connections = consumerList;

  const requireSelection = session.lookupKind === "mobile" && consumerList.length > 1;
  if (requireSelection) {
    sessions.set(sid, session);
    redirect("/water-tax/citizen?view=select-property");
  }

  session.selectedConnectionId = citizenId;
  sessions.set(sid, session);

  revalidatePath("/water-tax/citizen");
  redirect("/water-tax/citizen?view=dashboard");
}

/* ============================================================
   Meter Reading – SERVER ACTIONS
   ============================================================ */

/**
 * Server Action to fetch meter reading history for a consumer.
 * This ensures the API call happens on the server.
 */
export async function getMeterReadingHistoryAction(consumerID: number) {
  try {
    if (process.env.NODE_ENV === 'development') {
      process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    }
    
    console.log(`📡 [getMeterReadingHistoryAction] Fetching for ConsumerID: ${consumerID}`);
    const readings = await fetchConsumerMeterReadings(consumerID);
    return { success: true, data: readings };
  } catch (error: any) {
    console.error("❌ [getMeterReadingHistoryAction] Failed:", error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Server Action to submit a new meter reading.
 */
export async function submitMeterReadingAction(data: CreateMeterReadingRequest) {
  try {
    if (process.env.NODE_ENV === 'development') {
      process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    }

    console.log(`🚀 [submitMeterReadingAction] Submitting for ConsumerID: ${data.consumerID}`);
    const result = await createMeterReading(data);
    
    // Revalidate paths that show reading history
    revalidatePath("/water-tax/citizen");
    
    return { success: true, data: result };
  } catch (error: any) {
    console.error("❌ [submitMeterReadingAction] Failed:", error.message);
    return { success: false, error: error.message };
  }
}

/* ============================================================
   Grievances – SERVER ACTIONS
   ============================================================ */

/**
 * Server Action to submit a new grievance.
 */
export async function submitGrievanceAction(grievanceData: any): Promise<ApiResponse<{id: string}>> {
  try {
    if (process.env.NODE_ENV === 'development') {
      process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    }

    console.log(`📝 [submitGrievanceAction] Submitting grievance to ApplicationMast...`);
    // Map the internal structure to what the API project likely expects
    const apiPayload = {
        applicationCode: grievanceData.applicationType || "GRIEVANCE",
        applicationName: "Grievance - " + (grievanceData.selectedConsumer?.name || "Citizen"),
        description: grievanceData.reason,
        isActive: true,
        // Add other fields as potentially expected by the backend
        metadata: JSON.stringify(grievanceData)
    };
    
    const result = await masterService.createApplicationMast(apiPayload);
    
    revalidatePath("/water-tax/citizen");
    if (result.success && result.data) {
        return { success: true, data: { id: result.data.id?.toString() || "GRV-" + Date.now() } };
    }
    return { success: false, error: result.error || "Failed to submit grievance" };
  } catch (error: any) {
    console.error("❌ [submitGrievanceAction] Failed:", error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Server Action to get all application mast records.
 */
export async function getAllApplicationMastAction(): Promise<ApiResponse<any[]>> {
  try {
    if (process.env.NODE_ENV === 'development') {
      process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    }
    return await masterService.getAllApplicationMast();
  } catch (error: any) {
    console.error("❌ [getAllApplicationMastAction] Failed:", error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Server Action to create a new application mast record.
 */
export async function createApplicationMastAction(data: any): Promise<ApiResponse<any>> {
  try {
    if (process.env.NODE_ENV === 'development') {
      process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    }
    const result = await masterService.createApplicationMast(data);
    revalidatePath("/water-tax/citizen");
    return result;
  } catch (error: any) {
    console.error("❌ [createApplicationMastAction] Failed:", error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Server Action to get an application mast record by ID.
 */
export async function getApplicationMastByIdAction(id: number | string): Promise<ApiResponse<any>> {
  try {
    if (process.env.NODE_ENV === 'development') {
      process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    }
    return await masterService.getApplicationMastById(id);
  } catch (error: any) {
    console.error("❌ [getApplicationMastByIdAction] Failed:", error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Server Action to update an application mast record.
 */
export async function updateApplicationMastAction(id: number | string, data: any): Promise<ApiResponse<any>> {
  try {
    if (process.env.NODE_ENV === 'development') {
      process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    }
    const result = await masterService.updateApplicationMast(id, data);
    revalidatePath("/water-tax/citizen");
    return result;
  } catch (error: any) {
    console.error("❌ [updateApplicationMastAction] Failed:", error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Server Action to delete an application mast record.
 */
export async function deleteApplicationMastAction(id: number | string): Promise<ApiResponse<void>> {
  try {
    if (process.env.NODE_ENV === 'development') {
      process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    }
    const result = await masterService.deleteApplicationMast(id);
    revalidatePath("/water-tax/citizen");
    return result;
  } catch (error: any) {
    console.error("❌ [deleteApplicationMastAction] Failed:", error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Server Action to refresh citizen connections
 */
export async function refreshConnectionsAction() {
  const session = await getCitizenSession();
  if (!session?.lookupQuery) return { success: false, error: "No session" };

  try {
    const result = await searchConsumer({ query: session.lookupQuery });
    const rawData = result?.items || result || [];
    const connections = Array.isArray(rawData) ? rawData : [rawData];
    
    // Update session with fresh data
    const sid = await getSessionIdFromCookie();
    if (sid && session) {
      session.connections = connections;
      sessions.set(sid, session);
    }
    
    return { success: true, data: connections };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/* ============================================================
   OTP – COOKIE BASED FLOW (API STYLE)
============================================================ */

export async function loginAction(query: string) {
  if (!query || query.trim().length < 3) {
    return { success: false, error: "Invalid input" };
  }

  const otp = "123456";
  const store = await cookies();

  // @ts-ignore: cookies().set is available in app route/server actions
  store.set("waterTaxOtp", otp, { maxAge: 300, path: "/" });
  // @ts-ignore
  store.set("waterTaxOtpQuery", query, { maxAge: 300, path: "/" });

  return { success: true, otpSent: true, query };
}

export async function verifyOtpApiCookie(query: string, otp: string) {
  const store = await cookies();
  // @ts-ignore
  const storedOtp = store.get("waterTaxOtp")?.value;
  // @ts-ignore
  const storedQuery = store.get("waterTaxOtpQuery")?.value;

  if (!storedOtp || storedOtp !== otp || storedQuery !== query) {
    return { success: false, error: "Invalid OTP" };
  }

  // @ts-ignore
  store.set("waterTaxOtp", "", { maxAge: 0, path: "/" });
  // @ts-ignore
  store.set("waterTaxOtpQuery", "", { maxAge: 0, path: "/" });

  try {
    const data = await searchConsumer({ query });
    return { success: true, data };
  } catch {
    return { success: false, error: "Failed to fetch consumer data" };
  }
}

/* ============================================================
   Property Selection
============================================================ */

export async function selectPropertyAction(formData: FormData): Promise<void> {
  const connectionId = String(formData.get("connectionId") ?? "").trim();

  const sid = await getSessionIdFromCookie();
  if (!sid) redirect("/water-tax/citizen?view=login&err=session");

  const session = sessions.get(sid);
  if (!session) redirect("/water-tax/citizen?view=login&err=session");

  session.selectedConnectionId = connectionId;
  sessions.set(sid, session);

  revalidatePath("/water-tax/citizen");
  redirect("/water-tax/citizen?view=dashboard");
}

/* ============================================================
   Citizen Data Helpers
============================================================ */

export async function getCitizenCandidateForSession(): Promise<WaterCitizenCandidate | null> {
  const session = await getCitizenSession();
  if (!session?.citizenId) return null;

  const first = session.connections && session.connections[0];
  if (!first) return null;

  return {
    citizenId: session.citizenId,
    displayName:
      first.consumerNameEnglish || first.consumerName || "Citizen",
    mobileMasked: session.otpTargetMasked,
    connections: session.connections || [],
  };
}

export async function getSelectedConnection(): Promise<WaterConnectionSummary | null> {
  const session = await getCitizenSession();
  if (!session?.selectedConnectionId) return null;

  return (
    session.connections?.find(
      (c) =>
        String(c.consumerID) === session.selectedConnectionId ||
        c.consumerNumber === session.selectedConnectionId
    ) ?? null
  );
}




