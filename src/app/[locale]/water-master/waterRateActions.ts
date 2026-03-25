
import { type BackendRate } from "@/types/waterMaster.types";
import { toast } from "sonner";
import {
  fetchRatesAction,
  createRateAction,
  updateRateAction,
  deleteRateAction,
  deleteMultipleRatesAction,
  fetchZonesAction,
  fetchWardsAction,
  fetchCategoriesAction,
  fetchConnectionTypesAction,
  fetchTapSizesAction,
  addCategoryAction,
  updateCategoryAction,
  deleteCategoryAction,
  addConnectionTypeAction,
  updateConnectionTypeAction,
  deleteConnectionTypeAction,
  addTapSizeAction,
  updateTapSizeAction,
  deleteTapSizeAction,
  fetchTapSizeByIdAction,
  fetchBillingCyclesAction,
  createBillingCycleAction,
  updateBillingCycleAction,
  deleteBillingCycleAction,
  fetchRateByIdAction,
  createZoneAction,
  updateZoneAction,
  deleteZoneAction,
  createWardAction,
  updateWardAction,
  deleteWardAction,
} from "./actions";

export interface FrontendWaterRate {
  id: number;
  zoneNo: string;
  wardNo: string;
  category: string;
  connectionType: string;
  tapSize: string;
  ratePerKL: number;
  annualFlatRate: number;
  minimumCharge: number;
  meterOffPenalty: number;
  status: "Active" | "Inactive";
}

// Current user ID (should come from auth context in production)
const CURRENT_USER_ID = 1;
const CURRENT_YEAR = new Date().getFullYear();

// Lookup maps (should be loaded from API on app init)
const lookupMaps = {
  zones: new Map<string, number>(),
  wards: new Map<string, number>(),
  categories: new Map<string, number>(),
  connectionTypes: new Map<string, number>(),
  tapSizes: new Map<string, { PipeSizeID: number; DiameterMM: number; Description: string; SequenceNo: number; IsActive: boolean; CreatedBy: number; CreatedDate: string; UpdatedBy?: number; UpdatedDate?: string }>(),
};

/**
 * Action result type
 */
type ActionResult<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

/**
 * Initialize lookup maps from backend data
 */
export async function initializeLookupMaps() {
  try {
    // Zones
    const zonesRes = await fetchZonesAction({ pageNumber: 1, pageSize: 100 });
    if (zonesRes?.items) {
      lookupMaps.zones = new Map((zonesRes.items as unknown[]).map((z) => {
        const zone = z as Record<string, unknown>;
        return [zone.zoneCode as string || zone.zoneName as string, zone.zoneID as number] as [string, number];
      }));
    }
    // Wards
    const wardsRes = await fetchWardsAction({ pageNumber: 1, pageSize: 100 });
    if (wardsRes?.items) {
      lookupMaps.wards = new Map((wardsRes.items as unknown[]).map((w) => {
        const ward = w as Record<string, unknown>;
        return [ward.wardCode as string || ward.wardName as string, ward.wardID as number] as [string, number];
      }));
    }
    // Categories
    const catsRes = await fetchCategoriesAction({ pageNumber: 1, pageSize: 100 });
    if (catsRes?.items) {
      lookupMaps.categories = new Map((catsRes.items as unknown[]).map((c) => {
        const cat = c as Record<string, unknown>;
        return [cat.categoryName as string, cat.connectionCategoryID as number] as [string, number];
      }));
    }
    // Connection Types
    const typesRes = await fetchConnectionTypesAction({ pageNumber: 1, pageSize: 100 });
    if (typesRes?.items) {
      lookupMaps.connectionTypes = new Map((typesRes.items as unknown[]).map((t) => {
        const type = t as Record<string, unknown>;
        return [type.connectionTypeName as string, type.connectionTypeID as number] as [string, number];
      }));
    }
    // Tap Sizes
    const tapSizesRes = await fetchTapSizesAction({ pageNumber: 1, pageSize: 100 });
    // Handle specific pipe size response structure if needed
    const items = Array.isArray(tapSizesRes) ? tapSizesRes : (tapSizesRes?.items || []);
    if (items.length > 0) {
      lookupMaps.tapSizes = new Map((items as unknown[]).map((ts) => {
        const tapSize = ts as Record<string, unknown>;
        return [tapSize.Description as string, ts as { PipeSizeID: number; DiameterMM: number; Description: string; SequenceNo: number; IsActive: boolean; CreatedBy: number; CreatedDate: string; UpdatedBy?: number; UpdatedDate?: string }] as [string, { PipeSizeID: number; DiameterMM: number; Description: string; SequenceNo: number; IsActive: boolean; CreatedBy: number; CreatedDate: string; UpdatedBy?: number; UpdatedDate?: string }];
      }));
    }
  } catch (error) {
    console.error("Failed to initialize lookup maps", error);
  }
}

// Map backend rate to frontend format
function mapBackendToFrontend(backendRate: BackendRate): FrontendWaterRate & { mapped?: boolean } {
  // Debug logging to see what properties are available
  console.log('🔍 Backend Rate Object:', backendRate);

  return {
    id: backendRate.rateID,
    zoneNo: backendRate.zoneDescription || backendRate.zoneName || backendRate.zoneCode || '',
    wardNo: backendRate.wardDescription || backendRate.wardName || backendRate.wardCode || '',
    category: (backendRate.connectionCategoryDescription || backendRate.categoryName || 'Unknown') as any,
    connectionType: (backendRate.connectionTypeDescription || backendRate.connectionTypeName || 'Unknown') as any,
    tapSize: backendRate.pipeSizeDescription ||
      (backendRate.PipeSizeDescription as string) ||
      backendRate.tapSize ||
      (backendRate.TapSize as string) ||
      (backendRate.DiameterMM ? `${backendRate.DiameterMM}mm` : '') ||
      (backendRate.diameterMM ? `${backendRate.diameterMM}mm` : '') ||
      backendRate.Description ||
      (backendRate.description as string) ||
      '',
    ratePerKL: backendRate.perLiter || 0,
    annualFlatRate: backendRate.rate || 0,
    minimumCharge: backendRate.minimumCharge || 0,
    meterOffPenalty: backendRate.meterOffPenalty || 0,
    status: backendRate.isActive ? "Active" : "Inactive",
    mapped: true, // Flag to indicate already mapped
  };
}

// Map frontend rate to backend format for creation
export function mapFrontendToBackendCreate(rate: Omit<FrontendWaterRate, "id">): Record<string, unknown> {
  return {
    zoneID: Number(rate.zoneNo),
    wardID: Number(rate.wardNo),
    tapSizeID: Number(rate.tapSize),
    connectionTypeID: Number(rate.connectionType),
    connectionCategoryID: Number(rate.category),
    minReading: 0,
    maxReading: 99999,
    perLiter: rate.ratePerKL,
    minimumCharge: rate.minimumCharge,
    meterOffPenalty: rate.meterOffPenalty,
    rate: rate.annualFlatRate,
    year: CURRENT_YEAR,
    remark: `${rate.category} - ${rate.connectionType}`,
    isActive: rate.status === "Active",
    CreatedBy: CURRENT_USER_ID,
    PipeSizeID: Number(rate.tapSize),
  };
}

/**
 * Water Rate Actions
 */
export const waterRateActions = {
  /**
   * Fetch all water rates
   */
  fetchRates: async (): Promise<ActionResult<FrontendWaterRate[]>> => {
    try {
      const response = await fetchRatesAction({
        pageNumber: 1,
        pageSize: 1000, // Get all rates
        isActive: undefined, // Include both active and inactive
      });
      const rates = (response.items || []).map(mapBackendToFrontend);
      return { success: true, data: rates };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch rates";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  /**
   * Fetch single rate by ID
   */
  fetchRateById: async (id: number): Promise<ActionResult<FrontendWaterRate>> => {
    try {
      const backendRate = await fetchRateByIdAction(id);
      const rate = mapBackendToFrontend(backendRate);
      return { success: true, data: rate };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch rate";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  /**
   * Create new rate
   */
  createRate: async (rate: Omit<FrontendWaterRate, "id">): Promise<ActionResult<FrontendWaterRate>> => {
    try {
      // Validation
      if (!rate.zoneNo || !rate.wardNo) {
        throw new Error("Zone and Ward are required");
      }
      if (!rate.category || !rate.connectionType) {
        throw new Error("Category and Connection Type are required");
      }
      if (rate.ratePerKL < 0 || rate.minimumCharge < 0) {
        throw new Error("Rates must be positive numbers");
      }

      const backendData = mapFrontendToBackendCreate(rate);
      const createdRate = await createRateAction(backendData);

      const newRate = mapBackendToFrontend(createdRate);
      toast.success("✅ Rate created successfully");
      return { success: true, data: newRate };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create rate";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  /**
   * Update existing rate
   */
  updateRate: async (
    id: number,
    updates: Partial<FrontendWaterRate>
  ): Promise<ActionResult<FrontendWaterRate>> => {
    try {
      // Fetch current rate to get all fields
      const currentRate = await fetchRateByIdAction(id);

      // Build complete backend update payload with all required fields
      const backendUpdates: Record<string, unknown> = {
        zoneID: currentRate.zoneID,
        wardID: currentRate.wardID,
        tapSizeID: currentRate.tapSizeID,
        connectionTypeID: currentRate.connectionTypeID,
        connectionCategoryID: currentRate.connectionCategoryID,
        minReading: currentRate.minReading,
        maxReading: currentRate.maxReading,
        year: currentRate.year,
        remark: currentRate.remark,
        updatedBy: CURRENT_USER_ID,
      };

      // Apply updates
      backendUpdates.perLiter = updates.ratePerKL !== undefined ? updates.ratePerKL : currentRate.perLiter;
      backendUpdates.rate = updates.annualFlatRate !== undefined ? updates.annualFlatRate : currentRate.rate;
      backendUpdates.minimumCharge = updates.minimumCharge !== undefined ? updates.minimumCharge : currentRate.minimumCharge;
      backendUpdates.meterOffPenalty = updates.meterOffPenalty !== undefined ? updates.meterOffPenalty : currentRate.meterOffPenalty;
      backendUpdates.isActive = updates.status !== undefined ? updates.status === "Active" : currentRate.isActive;

      const response = await updateRateAction(id, backendUpdates);

      const updatedRate = mapBackendToFrontend(response);
      toast.success("✅ Rate updated successfully");
      return { success: true, data: updatedRate };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update rate";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  /**
   * Delete rate
   */
  deleteRate: async (id: number): Promise<ActionResult<void>> => {
    try {
      await deleteRateAction(id);

      toast.success("✅ Rate deleted successfully");
      return { success: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete rate";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  /**
   * Delete multiple rates
   */
  deleteMultipleRates: async (ids: number[]): Promise<ActionResult<void>> => {
    try {
      if (ids.length === 0) {
        throw new Error("No rates selected");
      }

      await deleteMultipleRatesAction(ids);

      toast.success(`✅ ${ids.length} rate(s) deleted successfully`);
      return { success: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete rates";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  /**
   * Toggle rate status
   */
  toggleRateStatus: async (id: number): Promise<ActionResult<FrontendWaterRate>> => {
    try {
      // First fetch current rate to get current status
      const currentRate = await fetchRateByIdAction(id);

      // Toggle the status
      const newStatus = !currentRate.isActive;

      const response = await updateRateAction(id, {
        isActive: newStatus,
        updatedBy: CURRENT_USER_ID,
      });

      const updatedRate = mapBackendToFrontend(response);
      toast.info(`Status changed to ${newStatus ? "Active" : "Inactive"}`);
      return { success: true, data: updatedRate };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to toggle status";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  /**
   * Export rates to CSV
   */
  exportToCSV: async (rates: FrontendWaterRate[]): Promise<ActionResult<void>> => {
    try {
      const headers = [
        "ID",
        "Zone",
        "Ward",
        "Category",
        "Connection Type",
        "Tap Size",
        "Rate per KL",
        "Annual Flat Rate",
        "Minimum Charge",
        "Meter Off Penalty",
        "Status",
      ];

      const rows = rates.map((rate) => [
        rate.id,
        rate.zoneNo,
        rate.wardNo,
        rate.category,
        rate.connectionType,
        rate.tapSize,
        rate.ratePerKL,
        rate.annualFlatRate,
        rate.minimumCharge,
        rate.meterOffPenalty,
        rate.status,
      ]);

      const csvContent = [
        headers.join(","),
        ...rows.map((row) => row.join(",")),
      ].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `water-rates-${new Date().toISOString().split("T")[0]}.csv`;
      link.click();
      window.URL.revokeObjectURL(url);

      toast.success("✅ CSV exported successfully");
      return { success: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to export CSV";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },
};

/**
 * Category Actions
 */
export const categoryActions = {
  updateCategory: async (
    id: number,
    data: {
      Description: string;
      SequenceNo: number;
      IsActive: boolean;
      UpdatedBy: number;
    }
  ): Promise<ActionResult<string>> => {
    try {
      if (!id) throw new Error("Category ID is required");
      if (!data.Description || !data.Description.trim()) throw new Error("Description is required");
      if (!data.SequenceNo || isNaN(Number(data.SequenceNo))) throw new Error("Valid Sequence No is required");
      const response = await updateCategoryAction(id, {
        Description: data.Description.trim(),
        SequenceNo: data.SequenceNo,
        IsActive: data.IsActive,
        UpdatedBy: data.UpdatedBy,
      });
      toast.success("✅ Category updated successfully");
      return { success: true, data: response.Description };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update category";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },
  fetchCategories: async (): Promise<ActionResult<any[]>> => {
    try {
      const response = await fetchCategoriesAction({
        pageNumber: 1,
        pageSize: 100,
        isActive: true,
      });
      let items = Array.isArray(response.items)
        ? response.items
        : Array.isArray(response)
          ? response
          : [];
      if (items.length === 0 && Array.isArray(response)) {
        items = response;
      }
      // Normalize backend fields for modal
      const categories = items.map((cat: unknown) => {
        const c = cat as Record<string, unknown>;
        return {
          ...c,
          ConnectionCategoryID: c.ConnectionCategoryID ?? c.connectionCategoryID ?? c.CategoryID ?? c.id,
          Description: c.Description ?? c.CategoryName ?? c.description ?? c.name ?? c.categoryName ?? c.DescriptionEnglish ?? c.descriptionEnglish ?? '',
          SequenceNo: c.SequenceNo ?? c.sequenceNo ?? '',
          IsActive: typeof c.IsActive !== 'undefined' ? c.IsActive : (typeof c.isActive !== 'undefined' ? c.isActive : true),
        };
      });
      return { success: true, data: categories };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch categories";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  addCategory: async (data: {
    Description: string;
    SequenceNo: number;
    IsActive: boolean;
    CreatedBy: number;
  }): Promise<ActionResult<string>> => {
    try {
      if (!data.Description || !data.Description.trim()) {
        throw new Error("Description is required");
      }
      if (!data.SequenceNo || isNaN(Number(data.SequenceNo))) {
        throw new Error("Valid Sequence No is required");
      }

      const response = await addCategoryAction({
        Description: data.Description.trim(),
        SequenceNo: data.SequenceNo,
        IsActive: data.IsActive,
        CreatedBy: data.CreatedBy, // All fields now passed as CreatedBy
      });
      toast.success("✅ Category added successfully");
      return { success: true, data: response.Description };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to add category";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  deleteCategory: async (id: number): Promise<ActionResult<void>> => {
    try {
      await deleteCategoryAction(id);
      toast.success("✅ Category deleted successfully");
      return { success: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete category";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },
};

/**
 * Connection Type Actions
 */
export const connectionTypeActions = {
  fetchConnectionTypes: async (): Promise<ActionResult<{ id: number; Description: string; SequenceNo: number; isActive: boolean; }[]>> => {
    try {
      const response = await fetchConnectionTypesAction({
        pageNumber: 1,
        pageSize: 100,
        isActive: true,
      });
      // Map backend to { id, name, description, isActive }
      const types = (response.items || []).map((type: unknown) => {
        const t = type as Record<string, unknown>;
        return {
          id: (t.connectionTypeID as number) || 0,
          Description: (t.Description ?? t.description ?? t.connectionTypeName ?? t.ConnectionTypeName ?? t.DescriptionEnglish ?? t.descriptionEnglish ?? "") as string,
          SequenceNo: (t.sequenceNo as number) || 0,
          isActive: (t.isActive as boolean) ?? true,
        };
      });
      return { success: true, data: types };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch connection types";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  addConnectionType: async (data: { Description: string; SequenceNo: number; IsActive: boolean }): Promise<ActionResult<string>> => {
    try {
      if (!data.Description || !data.Description.trim()) {
        throw new Error("Connection type name is required");
      }

      // Use real API endpoint
      const response = await addConnectionTypeAction({
        Description: data.Description.trim(),
        IsActive: data.IsActive,
        SequenceNo: data.SequenceNo,
      });
      toast.success("✅ Connection type added successfully");
      return { success: true, data: response.Description ?? response.ConnectionTypeID ?? "" };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to add connection type";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  updateConnectionType: async (id: number, Description: string, SequenceNo: number, isActive: boolean): Promise<ActionResult<string>> => {
    try {
      if (!Description || !Description.trim()) {
        throw new Error("Connection type name is required");
      }
      const response = await updateConnectionTypeAction(id, {
        Description: Description.trim(),
        SequenceNo: SequenceNo,
        IsActive: isActive,
      });
      toast.success("✅ Connection type updated successfully");
      return { success: true, data: response.Description ?? response.ConnectionTypeID ?? "" };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update connection type";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  deleteConnectionType: async (id: number): Promise<ActionResult<void>> => {
    try {
      await deleteConnectionTypeAction(id);
      toast.success("✅ Connection type deleted successfully");
      return { success: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete connection type";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },
};

export const tapSizeActions = {
  // Fetch all pipe sizes
  fetchTapSizes: async (): Promise<ActionResult<any[]>> => {
    try {
      const response = await fetchTapSizesAction({
        pageNumber: 1,
        pageSize: 100,
        isActive: true,
      });
      const sizes = (response.items || []).map((item: unknown) => {
        const i = item as Record<string, unknown>;
        return {
          id: i.pipeSizeID ?? i.PipeSizeID,
          Description: i.Description ?? i.sizeName ?? i.SizeName ?? i.description ?? i.DescriptionEnglish ?? i.descriptionEnglish ?? '',
          SequenceNo: i.SequenceNo ?? i.sequenceNo ?? 0,
          DiameterMM: i.diameterMM ?? i.DiameterMM ?? 0,
          IsActive: i.isActive ?? i.IsActive ?? true,
        };
      });
      return { success: true, data: sizes };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch pipe sizes";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  // Add a new pipe size
  addTapSize: async (data: { Description: string; SequenceNo: number; DiameterMM: number; IsActive: boolean }) => {
    try {
      if (!data.Description || !data.DiameterMM) {
        throw new Error("Description and Diameter are required");
      }
      const response = await addTapSizeAction({
        Description: data.Description.trim(),
        SequenceNo: data.SequenceNo ?? 0,
        DiameterMM: data.DiameterMM,
        IsActive: data.IsActive,
        CreatedBy: CURRENT_USER_ID,
      });
      toast.success("✅ Pipe size added successfully");
      return { success: true, data: response };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to add pipe size";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  // Get a single pipe size by ID
  fetchTapSizeById: async (id: number): Promise<ActionResult<any>> => {
    try {
      const response = await fetchTapSizeByIdAction(id);
      return {
        success: true,
        data: {
          id: response.pipeSizeID ?? response.PipeSizeID,
          Description: response.Description ?? response.sizeName ?? response.description ?? '',
          SequenceNo: response.SequenceNo ?? response.sequenceNo,
          DiameterMM: response.diameterMM ?? response.DiameterMM ?? 0,
          IsActive: response.isActive ?? response.IsActive ?? true,
        },
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch pipe size";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  // Update a pipe size by ID
  updateTapSize: async (id: number, data: { Description: string; SequenceNo: number; DiameterMM: number; IsActive: boolean }) => {
    try {
      const response = await updateTapSizeAction(id, {
        Description: data.Description.trim(),
        SequenceNo: data.SequenceNo ?? 0,
        DiameterMM: data.DiameterMM,
        IsActive: data.IsActive,
        UpdatedBy: CURRENT_USER_ID,
      });
      toast.success("✅ Pipe size updated successfully");
      return { success: true, data: response };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update pipe size";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  // Delete a pipe size by ID
  deleteTapSize: async (id: number): Promise<ActionResult<void>> => {
    try {
      await deleteTapSizeAction(id);
      toast.success("✅ Pipe size deleted successfully");
      return { success: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete pipe size";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },
};

interface BillingCycleParams {
  pageNumber?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: string;
  isActive?: boolean;
  [key: string]: unknown;
}

interface BillingCycleData {
  areaID?: number;               // DB: AreaID
  connectionTypeID?: number;     // DB: ConnectionTypeID
  cycleType?: string;
  financialYear?: number;
  billGenerationDate?: string | null;
  billPeriodStartDate?: string | null;
  billPeriodEndDate?: string | null;
  currentPenaltyStartDate?: string | null;
  currentPenaltyEndDate?: string | null;
  pendingPenaltyStartDate?: string | null;
  pendingPenaltyEndDate?: string | null;
  currentPenaltyPercent?: number;
  pendingPenaltyPercent?: number;
  remark?: string;
  sequenceNo?: number;
  isActive?: boolean;
  createdBy?: number;
  createdDate?: string;
  updatedBy?: number;
  updatedDate?: string;
  [key: string]: unknown; // Allow other properties
}

export const billingCycleActions = {
  fetchBillingCycles: async (params: BillingCycleParams = {}): Promise<ActionResult<any[]>> => {
    try {
      const response = await fetchBillingCyclesAction(params);
      return { success: true, data: response.items || [] };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch billing cycles";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  createBillingCycle: async (data: BillingCycleData): Promise<ActionResult<any>> => {
    try {
      const response = await createBillingCycleAction(data as any);
      toast.success("✅ Billing cycle created successfully");
      return { success: true, data: response };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create billing cycle";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  updateBillingCycle: async (id: number, data: Partial<BillingCycleData>): Promise<ActionResult<any>> => {
    try {
      const response = await updateBillingCycleAction(id, data as any);
      toast.success("✅ Billing cycle updated successfully");
      return { success: true, data: response };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update billing cycle";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  deleteBillingCycle: async (id: number): Promise<ActionResult<void>> => {
    try {
      await deleteBillingCycleAction(id);
      toast.success("✅ Billing cycle deleted successfully");
      return { success: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete billing cycle";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },
};

export const zoneActions = {
  createZone: async (data: Record<string, unknown>) => {
    try {
      const result = await createZoneAction(data);
      toast.success("✅ Area created successfully");
      return { success: true, data: result };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create Area";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },
  updateZone: async (id: number, data: Record<string, unknown>) => {
    try {
      const result = await updateZoneAction(id, data);
      toast.success("✅ Area updated successfully");
      return { success: true, data: result };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update Area";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },

  fetchZones: async (): Promise<ActionResult<any[]>> => {
    try {
      const response = await fetchZonesAction({
        pageNumber: 1,
        pageSize: 1000,
      });

      // Handle both direct array and paginated response items
      let rawItems: any[] = [];
      if (Array.isArray(response)) {
        rawItems = response;
      } else if (response && typeof response === 'object' && 'items' in response) {
        rawItems = (response as any).items || [];
      }

      const zones = rawItems.map((z: any) => ({
        ZoneID: z.ZoneID ?? z.zoneID ?? z.id ?? z.AreaID ?? z.areaID,
        AreaCode: z.AreaCode ?? z.areaCode ?? '',
        Description: z.Description ?? z.description ?? z.zoneName ?? z.name ?? z.AreaName ?? z.areaName ?? '',
        SequenceNo: z.SequenceNo ?? z.sequenceNo ?? 0,
        IsActive: typeof z.IsActive !== 'undefined' ? z.IsActive : (typeof z.isActive !== 'undefined' ? z.isActive : true),
      }));

      return { success: true, data: zones };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch zones";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },
  deleteZone: async (id: number) => {
    try {
      await deleteZoneAction(id);
      toast.success("✅ Area deleted successfully");
      return { success: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete Area";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },
};

export const wardActions = {
  createWard: async (data: { description: string; SubAreaCode: string; ZoneID: number; IsActive: boolean; SequenceNo: number }) => {
    try {
      const result = await createWardAction(data);
      toast.success("✅ SubArea created successfully");
      return { success: true, data: result };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create SubArea";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },
  updateWard: async (id: number, data: { description: string; SubAreaCode: string; ZoneID: number; IsActive: boolean; SequenceNo: number }) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await updateWardAction(id, data as any);
      toast.success("✅ SubArea updated successfully");
      return { success: true, data: result };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update SubArea";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },
  deleteWard: async (id: number) => {
    try {
      await deleteWardAction(id);
      toast.success("✅ SubArea deleted successfully");
      return { success: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete SubArea";
      toast.error(`❌ ${message}`);
      return { success: false, error: message };
    }
  },
};