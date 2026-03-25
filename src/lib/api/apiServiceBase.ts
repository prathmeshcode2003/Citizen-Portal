// This file provides the shared base implementation for API methods
import type {
  BackendRate,
  PaginatedResponse,
  Zone,
  Ward,

} from "@/types/waterMaster.types";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export const apiServiceBase = {
  async fetchWithAuth(endpoint: string, options: RequestInit = {}) {
    const url = `${BASE_URL}${endpoint}`;
    const defaultHeaders = {
      "Content-Type": "application/json",
    };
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
    return await response.json();
  },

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
    const endpoint = `/rate-master${queryParams.toString() ? `?${queryParams}` : ''}`;
    return this.fetchWithAuth(endpoint);
  },
  async getRateById(id: number): Promise<BackendRate> {
    return this.fetchWithAuth(`/rate-master/${id}`);
  },
  async createRate(data: Partial<BackendRate>): Promise<BackendRate> {
    return this.fetchWithAuth('/rate-master', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  async updateRate(id: number, data: Partial<BackendRate>): Promise<BackendRate> {
    return this.fetchWithAuth(`/rate-master/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  async deleteRate(id: number): Promise<void> {
    await this.fetchWithAuth(`/rate-master/${id}`, {
      method: 'DELETE',
    });
  },
  async deleteMultipleRates(ids: number[]): Promise<void> {
    await Promise.all(ids.map(id => this.deleteRate(id)));
  },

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
    const endpoint = `/zone-master${queryParams.toString() ? `?${queryParams}` : ''}`;
    return this.fetchWithAuth(endpoint);
  },
  async createZone(data: Partial<Zone>): Promise<Zone> {
    return this.fetchWithAuth('/zone-master', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  async updateZone(id: number, data: Partial<Zone>): Promise<Zone> {
    return this.fetchWithAuth(`/zone-master/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  async deleteZone(id: number): Promise<void> {
    await this.fetchWithAuth(`/zone-master/${id}`, { method: 'DELETE' });
  },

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
    const endpoint = `/ward-master${queryParams.toString() ? `?${queryParams}` : ''}`;
    return this.fetchWithAuth(endpoint);
  },
  async createWard(data: Partial<Ward>): Promise<Ward> {
    return this.fetchWithAuth('/ward-master', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  async updateWard(id: number, data: Partial<Ward>): Promise<Ward> {
    return this.fetchWithAuth(`/ward-master/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  async deleteWard(id: number): Promise<void> {
    await this.fetchWithAuth(`/ward-master/${id}`, { method: 'DELETE' });
  },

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
    const endpoint = `/billing-cycle-master${queryParams.toString() ? `?${queryParams}` : ''}`;
    return this.fetchWithAuth(endpoint);
  },
  async getBillingCycleById(id: number): Promise<unknown> {
    return this.fetchWithAuth(`/billing-cycle-master/${id}`);
  },
  async createBillingCycleMaster(data: Record<string, unknown>): Promise<unknown> {
    return this.fetchWithAuth('/billing-cycle-master', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  async updateBillingCycleMaster(id: number, data: Record<string, unknown>): Promise<unknown> {
    return this.fetchWithAuth(`/billing-cycle-master/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  async deleteBillingCycleMaster(id: number): Promise<void> {
    await this.fetchWithAuth(`/billing-cycle-master/${id}`, { method: 'DELETE' });
  },
};

export default apiServiceBase;
