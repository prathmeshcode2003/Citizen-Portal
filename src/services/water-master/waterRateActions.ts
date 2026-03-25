
import apiService from "@/lib/api/apiService";
import { type BackendRate } from "@/types/waterMaster.types";
import { toast } from "sonner";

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
    tapSizes: new Map<string, { PipeSizeID: number; DiameterMM: number; Description: string; DescriptionEnglish: string; SequenceNo: number; IsActive: boolean; CreatedBy: number; CreatedDate: string; UpdatedBy?: number; UpdatedDate?: string }>(),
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
        const zonesRes = await apiService.getZones({ pageNumber: 1, pageSize: 100 });
        const zonesItems = getItems(zonesRes);
        if (zonesItems.length > 0) {
            lookupMaps.zones = new Map(zonesItems.map((z: unknown) => {
                const zone = z as Record<string, unknown>;
                return [zone.zoneCode || zone.zoneName, zone.zoneID] as [string, number];
            }));
        }
        // Wards
        const wardsRes = await apiService.getWards({ pageNumber: 1, pageSize: 100 });
        const wardsItems = getItems(wardsRes);
        if (wardsItems.length > 0) {
            lookupMaps.wards = new Map(wardsItems.map((w: unknown) => {
                const ward = w as Record<string, unknown>;
                return [ward.wardCode || ward.wardName, ward.wardID] as [string, number];
            }));
        }
        // Categories
        const catsRes = await apiService.getConnectionCategories({ pageNumber: 1, pageSize: 100 });
        const catsItems = getItems(catsRes);
        if (catsItems.length > 0) {
            lookupMaps.categories = new Map(catsItems.map((c: unknown) => {
                const cat = c as Record<string, unknown>;
                return [cat.categoryName, cat.connectionCategoryID] as [string, number];
            }));
        }
        // Connection Types
        const typesRes = await apiService.getConnectionTypes({ pageNumber: 1, pageSize: 100 });
        const typesItems = getItems(typesRes);
        if (typesItems.length > 0) {
            lookupMaps.connectionTypes = new Map(typesItems.map((t: unknown) => {
                const type = t as Record<string, unknown>;
                return [type.connectionTypeName, type.connectionTypeID] as [string, number];
            }));
        }
        // Tap Sizes
        const tapSizesRes = await apiService.getPipeSizes({ pageNumber: 1, pageSize: 100 });
        // Handle specific pipe size response structure if needed
        const items = Array.isArray(tapSizesRes) ? tapSizesRes : (tapSizesRes?.items || []);
        if (items.length > 0) {
            lookupMaps.tapSizes = new Map(items.map((ts: unknown) => {
                const tapSize = ts as { PipeSizeID: number; DiameterMM: number; Description: string; DescriptionEnglish: string; SequenceNo: number; IsActive: boolean; CreatedBy: number; CreatedDate: string; UpdatedBy?: number; UpdatedDate?: string };
                return [tapSize.Description, tapSize];
            }));
        }
    } catch (error) {
        console.error("Failed to initialize lookup maps", error);
    }
}

// Helper to get items from various response formats
function getItems(res: any) {
    if (!res) return [];
    return res.items || res.data || (Array.isArray(res) ? res : []);
}

// Map backend rate to frontend format
function mapBackendToFrontend(backendRate: BackendRate): FrontendWaterRate {
    return {
        id: backendRate.rateID,
        zoneNo: backendRate.zoneDescription || backendRate.zoneName || backendRate.zoneCode || '',
        wardNo: backendRate.wardDescription || backendRate.wardName || backendRate.wardCode || '',
        category: (backendRate.connectionCategoryDescription || backendRate.categoryName || 'Unknown'),
        connectionType: (backendRate.connectionTypeDescription || backendRate.connectionTypeName || 'Unknown'),
        tapSize: backendRate.pipeSizeDescription || backendRate.tapSize || '',
        ratePerKL: backendRate.perLiter || 0,
        annualFlatRate: backendRate.rate || 0,
        minimumCharge: backendRate.minimumCharge || 0,
        meterOffPenalty: backendRate.meterOffPenalty || 0,
        status: backendRate.isActive ? "Active" : "Inactive",
    };
}

// Map frontend rate to backend format for creation
export function mapFrontendToBackendCreate(rate: Omit<FrontendWaterRate, "id">): Record<string, unknown> {
    const areaID = Number(rate.zoneNo);
    const subAreaID = Number(rate.wardNo);
    const tapSizeID = Number(rate.tapSize);
    
    return {
        areaID,
        subAreaID,
        zoneID: areaID,
        wardID: subAreaID,
        tapSizeID,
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
        PipeSizeID: tapSizeID,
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
            const response = await apiService.getRates({
                pageNumber: 1,
                pageSize: 1000, // Get all rates
                isActive: undefined, // Include both active and inactive
            });
            const items = (response as any).items || (response as any).data || (Array.isArray(response) ? response : []);
            const rates = items.map(mapBackendToFrontend);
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
            const backendRate = await apiService.getRateById(id);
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
            const createdRate = await apiService.createRate(backendData as Parameters<typeof apiService.createRate>[0]);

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
            const currentRate = await apiService.getRateById(id);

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

            const response = await apiService.updateRate(id, backendUpdates as Parameters<typeof apiService.updateRate>[1]);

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
            await apiService.deleteRate(id);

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

            await apiService.deleteMultipleRates(ids);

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
            const currentRate = await apiService.getRateById(id);

            // Toggle the status
            const newStatus = !currentRate.isActive;

            const response = await apiService.updateRate(id, {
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
            const response = await apiService.updateConnectionCategory(id, {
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
    fetchCategories: async (): Promise<ActionResult<unknown[]>> => {
        try {
            const response = await apiService.getConnectionCategories({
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
                    ConnectionCategoryID: c.ConnectionCategoryID ?? c.connectionCategoryID ?? c.CategoryID ?? c.id,
                    Description: c.Description ?? c.description ?? c.name ?? c.categoryName ?? '',
                    DescriptionEnglish: c.DescriptionEnglish ?? c.descriptionEnglish ?? '',
                    SequenceNo: c.SequenceNo ?? c.sequenceNo ?? '',
                    IsActive: typeof c.IsActive !== 'undefined' ? c.IsActive : (typeof c.isActive !== 'undefined' ? c.isActive : true),
                };
            });
            return { success: true, data: categories };
        } catch (error) {
            const message = error instanceof Error ? error.message : "Failed to fetch categories";
            toast.error(`\u274c ${message}`);
            return { success: false, error: message };
        }
    },

    addCategory: async (data: {
        Description: string;
        DescriptionEnglish: string;
        SequenceNo: number;
        IsActive: boolean;
        CreatedBy: number;
    }): Promise<ActionResult<string>> => {
        try {
            if (!data.Description || !data.Description.trim()) {
                throw new Error("Description is required");
            }
            // Removed DescriptionEnglish validation as not supported by backend
            if (!data.SequenceNo || isNaN(Number(data.SequenceNo))) {
                throw new Error("Valid Sequence No is required");
            }
            // Legacy usage of createdBy: CURRENT_USER_ID removed
            const response = await apiService.createConnectionCategory({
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
            await apiService.deleteConnectionCategory(id);
            toast.success("✅ Category deleted successfully");
            return { success: true };
            // Note: Backend doesn't support delete by name, only by ID
            // In production, you'd call the backend with the id
            toast.info("Category deletion requires ID - feature pending");
            return { success: false, error: "Not implemented" };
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
    fetchConnectionTypes: async (): Promise<ActionResult<{ id: number; Description: string; DescriptionEnglish: string; SequenceNo: number; isActive: boolean; }[]>> => {
        try {
            const response = await apiService.getConnectionTypes({
                pageNumber: 1,
                pageSize: 100,
                isActive: true,
            });
            // Map backend to { id, name, description, isActive }
            const types = response.items.map((type: unknown) => {
                const t = type as Record<string, unknown>;
                return {
                    id: t.connectionTypeID as number,
                    Description: t.description as string,
                    DescriptionEnglish: (t.descriptionEnglish ?? "") as string,
                    SequenceNo: t.sequenceNo as number,
                    isActive: (t.isActive ?? true) as boolean,
                };
            });
            return { success: true, data: types };
        } catch (error) {
            const message = error instanceof Error ? error.message : "Failed to fetch connection types";
            toast.error(`❌ ${message}`);
            return { success: false, error: message };
        }
    },

    addConnectionType: async (name: string): Promise<ActionResult<string>> => {
        try {
            if (!name || !name.trim()) {
                throw new Error("Connection type name is required");
            }

            // Use real API endpoint
            const response = await apiService.createConnectionType({
                Description: name.trim(),
                IsActive: true,
                SequenceNo: 1,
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
            const response = await apiService.updateConnectionType(id, {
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
            await apiService.deleteConnectionType(id);
            toast.success("✅ Connection type deleted successfully");
            return { success: true };
        } catch (error) {
            const message = error instanceof Error ? error.message : "Failed to delete connection type";
            toast.error(`❌ ${message}`);
            return { success: false, error: message };
        }
    },
};


// ...existing code...

export const tapSizeActions = {
    // Fetch all pipe sizes
    fetchTapSizes: async (): Promise<ActionResult<unknown[]>> => {
        try {
            const response = await apiService.getPipeSizes({
                pageNumber: 1,
                pageSize: 100,
                isActive: true,
            });
            const sizes = response.items.map((item: unknown) => {
                const i = item as Record<string, unknown>;
                return {
                    id: i.pipeSizeID ?? i.PipeSizeID,
                    Description: i.Description ?? i.sizeName ?? i.SizeName ?? i.description ?? '',
                    DescriptionEnglish: i.DescriptionEnglish ?? i.descriptionEnglish ?? '',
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
    addTapSize: async (data: { Description: string; DescriptionEnglish: string; SequenceNo: number; DiameterMM: number; IsActive: boolean }) => {
        try {
            if (!data.Description || !data.DiameterMM) {
                throw new Error("Description and Diameter are required");
            }
            const response = await apiService.createPipeSize({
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
    fetchTapSizeById: async (id: number): Promise<ActionResult<unknown>> => {
        try {
            const response = await apiService.getPipeSizeById(id);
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
    updateTapSize: async (id: number, data: { Description: string; DescriptionEnglish: string; SequenceNo: number; DiameterMM: number; IsActive: boolean }) => {
        try {
            const response = await apiService.updatePipeSize(id, {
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
            await apiService.deletePipeSize(id);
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
}

interface BillingCycleData {
    createdDate?: string;
    updatedDate?: string;
    createdBy?: number;
    updatedBy?: number;
    zoneID?: number;
    connectionCategoryID?: number;
    cycleType?: string;
    financialYear?: number;
    billGenerationDate?: string;
    billPeriodStartDate?: string;
    billPeriodEndDate?: string;
    currentPenaltyStartDate?: string;
    currentPenaltyEndDate?: string;
    pendingPenaltyStartDate?: string;
    pendingPenaltyEndDate?: string;
    currentPenaltyPercent?: number;
    pendingPenaltyPercent?: number;
    isReadingApproved?: boolean;
    numberOfCycles?: number;
    isActive?: boolean;
    [key: string]: unknown; // Allow other properties
}

export const billingCycleActions = {
    fetchBillingCycles: async (params: BillingCycleParams = {}): Promise<ActionResult<unknown[]>> => {
        try {
            const response = await apiService.getBillingCyclesMaster(params);
            const items = (response as any).items || (response as any).data || (Array.isArray(response) ? response : []);
            return { success: true, data: items };
        } catch (error) {
            const message = error instanceof Error ? error.message : "Failed to fetch billing cycles";
            toast.error(`❌ ${message}`);
            return { success: false, error: message };
        }
    },

    createBillingCycle: async (data: BillingCycleData): Promise<ActionResult<unknown>> => {
        try {
            // Ensure required fields for create (though apiService types are compatible with partials here effectively)
            // Casting to any to satisfy the strict apiService signature matching if needed, 
            // but apiService expects specific fields. 
            // ideally we should match apiService types exactly.
            const response = await apiService.createBillingCycleMaster(data as Parameters<typeof apiService.createBillingCycleMaster>[0]);
            toast.success("✅ Billing cycle created successfully");
            return { success: true, data: response };
        } catch (error) {
            const message = error instanceof Error ? error.message : "Failed to create billing cycle";
            toast.error(`❌ ${message}`);
            return { success: false, error: message };
        }
    },

    updateBillingCycle: async (id: number, data: Partial<BillingCycleData>): Promise<ActionResult<unknown>> => {
        try {
            const response = await apiService.updateBillingCycleMaster(id, data as Parameters<typeof apiService.updateBillingCycleMaster>[1]);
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
            await apiService.deleteBillingCycleMaster(id);
            toast.success("✅ Billing cycle deleted successfully");
            return { success: true };
        } catch (error) {
            const message = error instanceof Error ? error.message : "Failed to delete billing cycle";
            toast.error(`❌ ${message}`);
            return { success: false, error: message };
        }
    }
};


export async function getWaterRates() {
    try {
        const response = await apiService.getRates({
            pageNumber: 1,
            pageSize: 1000,
            isActive: undefined,
        });
        return response.items || [];
    } catch (error) {
        console.error('Failed to fetch water rates:', error);
        return [];
    }
}
