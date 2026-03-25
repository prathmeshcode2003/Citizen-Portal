import type { BackendRate } from "@/types/waterMaster.types";
import type { ApiResponse } from "@/types/waterMaster.types";
import type { PaginatedResponse } from "@/types/waterMaster.types";
import type { Zone } from "@/types/waterMaster.types";
import type { Ward } from "@/types/waterMaster.types";
import type { ConnectionCategory } from "@/types/waterMaster.types";
import type { ConnectionType } from "@/types/waterMaster.types";
import type { PipeSize } from "@/types/waterMaster.types";
import type { FeeHead, FeeHeadRate } from "@/types/waterMaster.types";
import { decryptData, isEncrypted } from "@/lib/crypto/encryption";

import { appConfig } from '@/config/app.config';

const BASE_URL = appConfig.api.baseUrl;
const ENCRYPTION_ENABLED = process.env.NEXT_PUBLIC_ENABLE_ENCRYPTION === 'true';

class ApiService {
  public async fetchWithAuth<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const baseUrl = (appConfig.api.baseUrl || '').replace(/\/$/, '');
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `${baseUrl}${cleanEndpoint}`;
    
    console.log(`[API REQUEST] ${options.method || 'GET'} ${url}`);

    const defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      // Add authentication token if available (SSR-safe: implement via cookies/headers if needed)
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...defaultHeaders,
          ...options.headers,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || `HTTP error! status: ${response.status}`);
      }

      // Get response as text first to check if it's encrypted
      const responseText = await response.text();

      // Try to decrypt if encryption is enabled and data looks encrypted
      if (ENCRYPTION_ENABLED && isEncrypted(responseText)) {
        try {
          return decryptData(responseText) as T;
        } catch (decryptError) {
          console.warn('Decryption failed, falling back to plain JSON:', decryptError);
          // Fall through to parse as JSON
        }
      }

      // Parse as regular JSON (backward compatibility)
      // Guard against empty response bodies (e.g., 201 Created with no body)
      if (!responseText || responseText.trim() === '') {
        return {} as T;
      }
      return JSON.parse(responseText) as T;
    } catch (error) {
      if (error instanceof Error) {
        // Provide more helpful error messages
        if (error.message.includes('Failed to fetch')) {
          throw new Error(
            'Cannot connect to backend API. Please ensure:\n' +
            '1. Backend server is running on ' + BASE_URL + '\n' +
            '2. CORS is properly configured\n' +
            '3. SSL certificate is trusted\n'

          );
        }
      }
      console.error('API Error:', error);
      throw error;
    }
  }


  // Rate Master APIs
  async getRates(params?: {
    pageNumber?: number;
    pageSize?: number;
    sortBy?: string;
    sortOrder?: string;
    zoneID?: number;
    wardID?: number;
    tapSizeID?: number;
    connectionTypeID?: number;
    connectionCategoryID?: number;
    year?: number;
    isActive?: boolean;
  }): Promise<PaginatedResponse<BackendRate>> {
    const queryParams = new URLSearchParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/WaterRateMaster${queryParams.toString() ? `?${queryParams}` : ''}`;
    const result = await this.fetchWithAuth<unknown>(endpoint);

    // Handle both direct array and paginated response
    if (Array.isArray(result)) {
      return {
        items: result as BackendRate[],
        pageNumber: 1,
        pageSize: result.length,
        totalCount: result.length,
        totalPages: 1,
        hasPrevious: false,
        hasNext: false,
      };
    } else if (result && typeof result === 'object' && ('items' in result || 'data' in result)) {
      const res = result as any;
      return {
        items: (res.items || res.data) as BackendRate[],
        pageNumber: res.pageNumber || 1,
        pageSize: res.pageSize || 10,
        totalCount: res.totalCount || ((res.items || res.data)?.length || 0),
        totalPages: res.totalPages || 1,
        hasPrevious: res.hasPrevious || false,
        hasNext: res.hasNext || false,
      };
    }

    return { items: [], pageNumber: 1, pageSize: 10, totalCount: 0, totalPages: 1, hasPrevious: false, hasNext: false };
  }

  async getRateById(id: number): Promise<BackendRate> {
    return this.fetchWithAuth<BackendRate>(`/WaterRateMaster/${id}`);
  }

  async createRate(data: {
    zoneID: number;
    wardID: number;
    tapSizeID: number;
    connectionTypeID: number;
    connectionCategoryID: number;
    minReading: number;
    maxReading: number;
    perLiter: number;
    minimumCharge: number;
    meterOffPenalty: number;
    rate: number;
    year: number;
    remark?: string;
    isActive: boolean;
    createdBy: number;
  }): Promise<BackendRate> {
    return this.fetchWithAuth<BackendRate>('/WaterRateMaster', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateRate(
    id: number,
    data: Partial<{
      zoneID: number;
      wardID: number;
      tapSizeID: number;
      connectionTypeID: number;
      connectionCategoryID: number;
      minReading: number;
      maxReading: number;
      perLiter: number;
      minimumCharge: number;
      meterOffPenalty: number;
      rate: number;
      year: number;
      remark: string;
      isActive: boolean;
      updatedBy: number;
    }>
  ): Promise<BackendRate> {
    return this.fetchWithAuth<BackendRate>(`/WaterRateMaster/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteRate(id: number): Promise<void> {
    await this.fetchWithAuth<void>(`/WaterRateMaster/${id}`, {
      method: 'DELETE',
    });
  }

  async deleteMultipleRates(ids: number[]): Promise<void> {
    // Backend doesn't have bulk delete, so we'll call delete for each
    await Promise.all(
      ids.map(id => this.deleteRate(id))
    );
  }

  // Zone Master APIs

  async getZones(params?: {
    pageNumber?: number;
    pageSize?: number;
    sortBy?: string;
    sortOrder?: string;
    IsActive?: boolean;
  }): Promise<PaginatedResponse<Zone>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/Area${queryParams.toString() ? `?${queryParams}` : ''}`;
    const result = await this.fetchWithAuth<unknown>(endpoint);

    // Handle both direct array and paginated response
    if (Array.isArray(result)) {
      return {
        items: result as Zone[],
        pageNumber: 1,
        pageSize: result.length,
        totalCount: result.length,
        totalPages: 1,
        hasPrevious: false,
        hasNext: false,
      };
    } else if (result && typeof result === 'object' && 'items' in result && Array.isArray((result as any).items)) {
      return result as PaginatedResponse<Zone>;
    }

    return { items: [], pageNumber: 1, pageSize: 100, totalCount: 0, totalPages: 1, hasPrevious: false, hasNext: false };
  }


  async createZone(data: {
    AreaCode: string;
    Description: string;
    SequenceNo: number;
    IsActive: boolean;
    CreatedBy: number;
  }): Promise<ApiResponse<Zone>> {
    return this.fetchWithAuth<ApiResponse<Zone>>('/Area', {
      method: 'POST',
      body: JSON.stringify({
        AreaCode: data.AreaCode,
        Description: data.Description,
        SequenceNo: data.SequenceNo,
        IsActive: data.IsActive,
        CreatedBy: data.CreatedBy
      }),
    });
  }


  async updateZone(id: number, data: Partial<{ AreaCode: string; Description: string; SequenceNo: number; IsActive: boolean; UpdatedBy: number; }>): Promise<Zone> {
    const payload: any = { ...data };
    if (data.AreaCode) {
      payload.AreaCode = data.AreaCode;
    }
    // API expects AreaID in body often, or just via URL. Including just in case if needed, but URL should suffice.
    return this.fetchWithAuth<Zone>(`/Area/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async updateWard(id: number, data: Partial<{ Description: string; description: string; SubAreaCode: string; ZoneID: number; IsActive: boolean; SequenceNo: number }>): Promise<Ward> {
    const payload: any = { ...data };
    if (data.description || data.Description) {
      payload.Description = data.description || data.Description;
      delete payload.description;
    }
    if (data.SubAreaCode) {
      payload.SubAreaCode = data.SubAreaCode;
    }
    if (data.ZoneID) {
      payload.AreaID = data.ZoneID;
      delete payload.ZoneID;
    }

    return this.fetchWithAuth<Ward>(`/SubArea/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  // Ward Master APIs
  async getWards(params?: {
    pageNumber?: number;
    pageSize?: number;
    sortBy?: string;
    sortOrder?: string;
    isActive?: boolean;
  }): Promise<PaginatedResponse<Ward>> {
    const queryParams = new URLSearchParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/SubArea${queryParams.toString() ? `?${queryParams}` : ''}`;
    const result = await this.fetchWithAuth<unknown>(endpoint);

    if (Array.isArray(result)) {
      return {
        items: result as Ward[],
        pageNumber: 1,
        pageSize: result.length,
        totalCount: result.length,
        totalPages: 1,
        hasPrevious: false,
        hasNext: false,
      };
    } else if (result && typeof result === 'object' && 'items' in result && Array.isArray((result as any).items)) {
      return result as PaginatedResponse<Ward>;
    }
    return { items: [], pageNumber: 1, pageSize: 100, totalCount: 0, totalPages: 1, hasPrevious: false, hasNext: false };
  }

  async createWard(data: {
    description: string;
    SubAreaCode: string; // Add SubAreaCode
    ZoneID: number;
    IsActive: boolean;
    SequenceNo: number;
  }): Promise<ApiResponse<Ward>> {
    return this.fetchWithAuth<ApiResponse<Ward>>('/SubArea', {
      method: 'POST',
      body: JSON.stringify({
        SubAreaCode: data.SubAreaCode, // Use passed SubAreaCode
        AreaID: data.ZoneID,
        Description: data.description,
        SequenceNo: data.SequenceNo,
        IsActive: data.IsActive,
      }),
    });
  }
  async deleteZone(id: number): Promise<void> {
    await this.fetchWithAuth<void>(`/Area/${id}`, { method: "DELETE" });
  }



  async deleteWard(id: number): Promise<void> {
    await this.fetchWithAuth<void>(`/SubArea/${id}`, { method: "DELETE" });
  }

  // Connection Type APIs
  async getConnectionTypes(params?: {
    pageNumber?: number;
    pageSize?: number;
    isActive?: boolean;
  }): Promise<PaginatedResponse<ConnectionType>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    // Use singular endpoint as backend only supports this
    const endpoint = `/ConnectionType${queryParams.toString() ? `?${queryParams}` : ''}`;
    const result = await this.fetchWithAuth<PaginatedResponse<ConnectionType>>(endpoint);
    if (!result || !Array.isArray(result.items)) {
      return { items: [], pageNumber: 1, pageSize: 100, totalCount: 0, totalPages: 1, hasPrevious: false, hasNext: false };
    }
    return result;
  }

  async createConnectionType(data: {
    Description: string;
    IsActive: boolean;
    SequenceNo: number;

  }): Promise<ConnectionType> {
    return this.fetchWithAuth<ConnectionType>('/ConnectionType', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteConnectionType(id: number): Promise<void> {
    return this.fetchWithAuth<void>(`/ConnectionType/${id}`, {
      method: 'DELETE',
    });
  }

  async updateConnectionType(id: number, data: Partial<{ Description: string; SequenceNo?: number; IsActive?: boolean }>): Promise<ConnectionType> {
    return this.fetchWithAuth<ConnectionType>(`/ConnectionType/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Connection Category APIs
  async getConnectionCategories(params?: {
    pageNumber?: number;
    pageSize?: number;
    isActive?: boolean;
  }): Promise<PaginatedResponse<ConnectionCategory>> {
    const queryParams = new URLSearchParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/ConnectionCategory${queryParams.toString() ? `?${queryParams}` : ''}`;
    const result = await this.fetchWithAuth<unknown>(endpoint);
    // Handle both direct array and paginated response
    if (Array.isArray(result)) {
      return {
        items: result as ConnectionCategory[],
        pageNumber: 1,
        pageSize: result.length,
        totalCount: result.length,
        totalPages: 1,
        hasPrevious: false,
        hasNext: false,
      };
    } else if (result && typeof result === 'object' && ('items' in result || 'data' in result)) {
      const res = result as any;
      return {
        items: (res.items || res.data) as ConnectionCategory[],
        pageNumber: res.pageNumber || 1,
        pageSize: res.pageSize || 10,
        totalCount: res.totalCount || ((res.items || res.data)?.length || 0),
        totalPages: res.totalPages || 1,
        hasPrevious: res.hasPrevious || false,
        hasNext: res.hasNext || false,
      };
    }
    return { items: [], pageNumber: 1, pageSize: 10, totalCount: 0, totalPages: 1, hasPrevious: false, hasNext: false };
  }

  async updateConnectionCategory(id: number, data: Partial<{ Description: string; SequenceNo: number; IsActive: boolean; UpdatedBy: number }>): Promise<ConnectionCategory> {
    return this.fetchWithAuth<ConnectionCategory>(`/ConnectionCategory/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async createConnectionCategory(data: {
    Description: string;
    SequenceNo: number;
    IsActive: boolean;
    CreatedBy: number;
  }): Promise<ConnectionCategory> {
    return this.fetchWithAuth<ConnectionCategory>('/ConnectionCategory', {
      method: 'POST',
      body: JSON.stringify({
        Description: data.Description,
        SequenceNo: data.SequenceNo,
        IsActive: data.IsActive,
        CreatedBy: data.CreatedBy,
      }),
    });
  }


  async deleteConnectionCategory(id: number): Promise<void> {
    await this.fetchWithAuth<void>(`/ConnectionCategory/${id}`, {
      method: 'DELETE',
    });
  }



  // Pipe Size APIs
  async getPipeSizes(params?: { pageNumber?: number; pageSize?: number; isActive?: boolean }): Promise<PaginatedResponse<PipeSize>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/PipeSize${queryParams.toString() ? `?${queryParams}` : ''}`;
    const result = await this.fetchWithAuth<unknown>(endpoint);
    // Handle both { items: [...] } and direct array responses
    if (Array.isArray(result)) {
      return {
        items: result,
        pageNumber: 1,
        pageSize: result.length,
        totalCount: result.length,
        totalPages: 1,
        hasPrevious: false,
        hasNext: false,
      };
    } else if (result && typeof result === 'object' && 'items' in result && Array.isArray((result as Record<string, unknown>).items)) {
      return result as PaginatedResponse<PipeSize>;
    } else {
      return { items: [], pageNumber: 1, pageSize: 100, totalCount: 0, totalPages: 1, hasPrevious: false, hasNext: false };
    }
  }
  // async createPipeSize(data: { sizeName: string; diameterMM: number; isActive: boolean; createdBy: number }): Promise<PipeSize> {
  //   return this.fetchWithAuth<PipeSize>('/api/pipe-size', {
  //     method: 'POST',
  //     body: JSON.stringify(data),
  //   });
  // }


  async createPipeSize(data: { Description: string; SequenceNo: number; DiameterMM: number; IsActive: boolean; CreatedBy: number }): Promise<PipeSize> {
    return this.fetchWithAuth<PipeSize>('/PipeSize', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getPipeSizeById(id: number): Promise<PipeSize> {
    return this.fetchWithAuth<PipeSize>(`/PipeSize/${id}`);
  }

  async updatePipeSize(id: number, data: { Description: string; SequenceNo: number; DiameterMM: number; IsActive: boolean; UpdatedBy: number }): Promise<PipeSize> {
    return this.fetchWithAuth<PipeSize>(`/PipeSize/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deletePipeSize(id: number): Promise<void> {
    await this.fetchWithAuth<void>(`/PipeSize/${id}`, {
      method: 'DELETE',
    });
  }

  // Billing Cycle Master APIs
  async getBillingCyclesMaster(params?: {
    pageNumber?: number;
    pageSize?: number;
    sortBy?: string;
    sortOrder?: string;
    isActive?: boolean;
  }): Promise<PaginatedResponse<unknown>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/BillingCycleMaster${queryParams.toString() ? `?${queryParams}` : ''}`;
    const result = await this.fetchWithAuth<unknown>(endpoint);

    // Handle both direct array and paginated response
    if (Array.isArray(result)) {
      return {
        items: result as any[],
        pageNumber: 1,
        pageSize: result.length,
        totalCount: result.length,
        totalPages: 1,
        hasPrevious: false,
        hasNext: false,
      };
    } else if (result && typeof result === 'object' && ('items' in result || 'data' in result)) {
      const res = result as any;
      return {
        items: (res.items || res.data) as any[],
        pageNumber: res.pageNumber || 1,
        pageSize: res.pageSize || 10,
        totalCount: res.totalCount || ((res.items || res.data)?.length || 0),
        totalPages: res.totalPages || 1,
        hasPrevious: res.hasPrevious || false,
        hasNext: res.hasNext || false,
      };
    }

    return { items: [], pageNumber: 1, pageSize: 10, totalCount: 0, totalPages: 1, hasPrevious: false, hasNext: false };
  }

  // Get a single billing cycle by ID (like getRateById)
  async getBillingCycleById(id: number): Promise<unknown> {
    return this.fetchWithAuth<unknown>(`/BillingCycleMaster/${id}`);
  }

  async createBillingCycleMaster(data: {
    areaID: number;             // DB: AreaID (int, not null)
    connectionTypeID: number;   // DB: ConnectionTypeID (int, not null)
    cycleType: string;          // DB: CycleType (nvarchar(50), not null)
    financialYear: number;      // DB: FinancialYear (int, not null)
    billGenerationDate: string | null;   // DB: BillGenerationDate (date, not null)
    billPeriodStartDate: string | null;  // DB: BillPeriodStartDate (date, not null)
    billPeriodEndDate: string | null;    // DB: BillPeriodEndDate (date, not null)
    currentPenaltyStartDate?: string | null;  // DB: CurrentPenaltyStartDate (date, nullable)
    currentPenaltyEndDate?: string | null;    // DB: CurrentPenaltyEndDate (date, nullable)
    pendingPenaltyStartDate?: string | null;  // DB: PendingPenaltyStartDate (date, nullable)
    pendingPenaltyEndDate?: string | null;    // DB: PendingPenaltyEndDate (date, nullable)
    currentPenaltyPercent?: number;    // DB: CurrentPenaltyPercent (decimal(9,2), nullable)
    pendingPenaltyPercent?: number;    // DB: PendingPenaltyPercent (decimal(9,2), nullable)
    remark?: string;            // DB: Remark (nvarchar(250), nullable)
    sequenceNo?: number;        // DB: SequenceNo (int, nullable)
    isActive: boolean;          // DB: isActive (bit, not null)
    createdBy: number;          // DB: CreatedBy (int, not null)
    createdDate: string;        // DB: CreatedDate (datetime, not null)
    updatedBy?: number;         // DB: UpdatedBy (int, nullable)
    updatedDate?: string;       // DB: UpdatedDate (datetime, nullable)
  }): Promise<unknown> {
    return this.fetchWithAuth<unknown>('/BillingCycleMaster', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateBillingCycleMaster(
    id: number,
    data: Partial<{
      zone: string;
      connectionType: string;
      cycleName: string;
      cycleFrequency: number;
      financialYear: string;
      billGenerationDate: string;
      billPeriodStart: string;
      billPeriodEnd: string;
      currentPenaltyPercent: number;
      pendingPenaltyPercent: number;
      isActive: boolean;
      updatedBy: number;
    }>
  ): Promise<unknown> {
    return this.fetchWithAuth<unknown>(`/BillingCycleMaster/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteBillingCycleMaster(id: number): Promise<void> {
    return this.fetchWithAuth<void>(`/BillingCycleMaster/${id}`, {
      method: 'DELETE'
    });
  }

  // Fee Head APIs
  async getFeeHeads(params?: { pageNumber?: number; pageSize?: number; isActive?: boolean }): Promise<PaginatedResponse<FeeHead>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/FeeHead${queryParams.toString() ? `?${queryParams}` : ''}`;
    const result = await this.fetchWithAuth<unknown>(endpoint);
    if (Array.isArray(result)) {
      return { items: result as FeeHead[], pageNumber: 1, pageSize: result.length, totalCount: result.length, totalPages: 1, hasPrevious: false, hasNext: false };
    } else if (result && typeof result === 'object' && ('items' in result || 'data' in result)) {
      const res = result as any;
      return {
        items: (res.items || res.data) as FeeHead[],
        pageNumber: res.pageNumber || 1,
        pageSize: res.pageSize || 10,
        totalCount: res.totalCount || ((res.items || res.data)?.length || 0),
        totalPages: res.totalPages || 1,
        hasPrevious: res.hasPrevious || false,
        hasNext: res.hasNext || false,
      };
    }
    return { items: [], pageNumber: 1, pageSize: 10, totalCount: 0, totalPages: 1, hasPrevious: false, hasNext: false };
  }

  async getFeeHeadRates(params?: { pageNumber?: number; pageSize?: number; isActive?: boolean }): Promise<PaginatedResponse<FeeHeadRate>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/FeeHeadRate${queryParams.toString() ? `?${queryParams}` : ''}`;
    const result = await this.fetchWithAuth<unknown>(endpoint);
    if (Array.isArray(result)) {
      return { items: result as FeeHeadRate[], pageNumber: 1, pageSize: result.length, totalCount: result.length, totalPages: 1, hasPrevious: false, hasNext: false };
    } else if (result && typeof result === 'object' && ('items' in result || 'data' in result)) {
      const res = result as any;
      return {
        items: (res.items || res.data) as FeeHeadRate[],
        pageNumber: res.pageNumber || 1,
        pageSize: res.pageSize || 10,
        totalCount: res.totalCount || ((res.items || res.data)?.length || 0),
        totalPages: res.totalPages || 1,
        hasPrevious: res.hasPrevious || false,
        hasNext: res.hasNext || false,
      };
    }
    return { items: [], pageNumber: 1, pageSize: 10, totalCount: 0, totalPages: 1, hasPrevious: false, hasNext: false };
  }
}


// Create and export a singleton instance of ApiService
const apiService = new ApiService();
export default apiService;