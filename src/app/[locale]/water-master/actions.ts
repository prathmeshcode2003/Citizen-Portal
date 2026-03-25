"use server";

import apiService from "@/lib/api/apiService";
import { revalidatePath } from "next/cache";

// --- Water Rates Actions ---

export async function fetchRatesAction(params: Record<string, unknown>) {
    return await apiService.getRates(params);
}

export async function fetchRateByIdAction(id: number) {
    return await apiService.getRateById(id);
}

export async function createRateAction(data: Record<string, unknown>) {
    const result = await apiService.createRate(data as Parameters<typeof apiService.createRate>[0]);
    revalidatePath("/[locale]/water-master");
    return result;
}

export async function updateRateAction(id: number, data: Record<string, unknown>) {
    const result = await apiService.updateRate(id, data as Parameters<typeof apiService.updateRate>[1]);
    revalidatePath("/[locale]/water-master");
    return result;
}

export async function deleteRateAction(id: number) {
    const result = await apiService.deleteRate(id);
    revalidatePath("/[locale]/water-master");
    return result;
}

export async function deleteMultipleRatesAction(ids: number[]) {
    const result = await apiService.deleteMultipleRates(ids);
    revalidatePath("/[locale]/water-master");
    return result;
}

// --- Category Actions ---

export async function fetchCategoriesAction(params: Record<string, unknown>) {
    return await apiService.getConnectionCategories(params);
}

export async function addCategoryAction(data: Record<string, unknown>) {
    const result = await apiService.createConnectionCategory(data as Parameters<typeof apiService.createConnectionCategory>[0]);
    revalidatePath("/[locale]/water-master");
    return result;
}

export async function updateCategoryAction(id: number, data: Record<string, unknown>) {
    const result = await apiService.updateConnectionCategory(id, data as Parameters<typeof apiService.updateConnectionCategory>[1]);
    revalidatePath("/[locale]/water-master");
    return result;
}

export async function deleteCategoryAction(id: number) {
    const result = await apiService.deleteConnectionCategory(id);
    revalidatePath("/[locale]/water-master");
    return result;
}

// --- Connection Type Actions ---

export async function fetchConnectionTypesAction(params: Record<string, unknown>) {
    return await apiService.getConnectionTypes(params);
}

export async function addConnectionTypeAction(data: Record<string, unknown>) {
    const result = await apiService.createConnectionType(data as Parameters<typeof apiService.createConnectionType>[0]);
    revalidatePath("/[locale]/water-master");
    return result;
}

export async function updateConnectionTypeAction(id: number, data: Record<string, unknown>) {
    const result = await apiService.updateConnectionType(id, data as Parameters<typeof apiService.updateConnectionType>[1]);
    revalidatePath("/[locale]/water-master");
    return result;
}

export async function deleteConnectionTypeAction(id: number) {
    const result = await apiService.deleteConnectionType(id);
    revalidatePath("/[locale]/water-master");
    return result;
}

// --- Tap Size Actions ---

export async function fetchTapSizesAction(params: Record<string, unknown>) {
    return await apiService.getPipeSizes(params);
}

export async function addTapSizeAction(data: Record<string, unknown>) {
    const result = await apiService.createPipeSize(data as Parameters<typeof apiService.createPipeSize>[0]);
    revalidatePath("/[locale]/water-master");
    return result;
}

export async function updateTapSizeAction(id: number, data: Record<string, unknown>) {
    const result = await apiService.updatePipeSize(id, data as Parameters<typeof apiService.updatePipeSize>[1]);
    revalidatePath("/[locale]/water-master");
    return result;
}

export async function deleteTapSizeAction(id: number) {
    const result = await apiService.deletePipeSize(id);
    revalidatePath("/[locale]/water-master");
    return result;
}

export async function fetchTapSizeByIdAction(id: number) {
    return await apiService.getPipeSizeById(id);
}

// --- Billing Cycle Actions ---

export async function fetchBillingCyclesAction(params: Record<string, unknown>) {
    return await apiService.getBillingCyclesMaster(params);
}

export async function createBillingCycleAction(data: Record<string, unknown>) {
    const result = await apiService.createBillingCycleMaster(data as Parameters<typeof apiService.createBillingCycleMaster>[0]);
    revalidatePath("/[locale]/water-master");
    return result;
}

export async function updateBillingCycleAction(id: number, data: Record<string, unknown>) {
    const result = await apiService.updateBillingCycleMaster(id, data as Parameters<typeof apiService.updateBillingCycleMaster>[1]);
    revalidatePath("/[locale]/water-master");
    return result;
}

export async function deleteBillingCycleAction(id: number) {
    const result = await apiService.deleteBillingCycleMaster(id);
    revalidatePath("/[locale]/water-master");
    return result;
}

// --- Zone and Ward Actions (for completeness based on waterRateActions usages) ---

export async function fetchZonesAction(params: Record<string, unknown>) {
    return await apiService.getZones(params);
}

export async function createZoneAction(data: Record<string, unknown>) {
    const result = await apiService.createZone(data as Parameters<typeof apiService.createZone>[0]);
    return result;
}

export async function updateZoneAction(id: number, data: Record<string, unknown>) {
    const result = await apiService.updateZone(id, data as Parameters<typeof apiService.updateZone>[1]);
    return result;
}

export async function deleteZoneAction(id: number) {
    const result = await apiService.deleteZone(id);
    return result;
}

export async function fetchWardsAction(params: Record<string, unknown>) {
    return await apiService.getWards(params);
}

export async function createWardAction(data: Record<string, unknown>) {
    const result = await apiService.createWard(data as Parameters<typeof apiService.createWard>[0]);
    revalidatePath("/[locale]/water-master");
    return result;
}

export async function updateWardAction(id: number, data: Record<string, unknown>) {
    const result = await apiService.updateWard(id, data as Parameters<typeof apiService.updateWard>[1]);
    revalidatePath("/[locale]/water-master");
    return result;
}

export async function deleteWardAction(id: number) {
    const result = await apiService.deleteWard(id);
    revalidatePath("/[locale]/water-master");
    return result;
}
// --- Fee Head Actions ---

export async function fetchFeeHeadsAction(params: Record<string, unknown> = {}) {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            queryParams.append(key, String(value));
        }
    });
    const queryString = queryParams.toString();
    const endpoint = `/FeeHead${queryString ? `?${queryString}` : ''}`;
    return await apiService.fetchWithAuth<any>(endpoint);
}

export async function fetchFeeHeadRatesAction(params: Record<string, unknown> = {}) {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            queryParams.append(key, String(value));
        }
    });
    const queryString = queryParams.toString();
    const endpoint = `/FeeHeadRate${queryString ? `?${queryString}` : ''}`;
    return await apiService.fetchWithAuth<any>(endpoint);
}

export async function createFeeHeadAction(data: Record<string, unknown>) {
    const result = await apiService.fetchWithAuth<any>('/FeeHead', {
        method: 'POST',
        body: JSON.stringify(data),
    });
    revalidatePath("/[locale]/water-master");
    return result;
}

export async function updateFeeHeadAction(id: string | number, data: Record<string, unknown>) {
    const result = await apiService.fetchWithAuth<any>(`/FeeHead/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
    revalidatePath("/[locale]/water-master");
    return result;
}

export async function deleteFeeHeadAction(id: string | number) {
    const result = await apiService.fetchWithAuth<any>(`/FeeHead/${id}`, {
        method: 'DELETE',
    });
    revalidatePath("/[locale]/water-master");
    return result;
}

export async function createFeeHeadRateAction(data: Record<string, unknown>) {
    const result = await apiService.fetchWithAuth<any>('/FeeHeadRate', {
        method: 'POST',
        body: JSON.stringify(data),
    });
    revalidatePath("/[locale]/water-master");
    return result;
}

export async function updateFeeHeadRateAction(id: string | number, data: Record<string, unknown>) {
    const result = await apiService.fetchWithAuth<any>(`/FeeHeadRate/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
    revalidatePath("/[locale]/water-master");
    return result;
}

export async function deleteFeeHeadRateAction(id: string | number) {
    const result = await apiService.fetchWithAuth<any>(`/FeeHeadRate/${id}`, {
        method: 'DELETE',
    });
    revalidatePath("/[locale]/water-master");
    return result;
}
