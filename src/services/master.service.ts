import 'server-only';
import { apiClient } from './api.service';
import { ApiResponse } from '@/types/common.types';
import { UlbMaster } from '@/types/master.types';

export const masterService = {
    getAllUlbs: async (): Promise<ApiResponse<UlbMaster[]>> => {
        return apiClient.get<UlbMaster[]>('/ULBMaster');
    },

    getActiveUlbs: async (): Promise<ApiResponse<UlbMaster[]>> => {
        return apiClient.get<UlbMaster[]>('/ULBMaster/active');
    },

    getAllApplicationMast: async (): Promise<ApiResponse<any[]>> => {
        return apiClient.get<any[]>('/ApplicationMast');
    },

    getApplicationMastById: async (id: number | string): Promise<ApiResponse<any>> => {
        return apiClient.get<any>(`/ApplicationMast/${id}`);
    },

    createApplicationMast: async (data: any): Promise<ApiResponse<any>> => {
        return apiClient.post<any>('/ApplicationMast', data);
    },

    updateApplicationMast: async (id: number | string, data: any): Promise<ApiResponse<any>> => {
        return apiClient.put<any>(`/ApplicationMast/${id}`, data);
    },

    deleteApplicationMast: async (id: number | string): Promise<ApiResponse<void>> => {
        return apiClient.delete<void>(`/ApplicationMast/${id}`);
    }
};
