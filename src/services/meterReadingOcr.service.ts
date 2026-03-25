import { apiClient } from "./api.service";

export interface AnalyzeRequest {
  consumerID: number;
  consumerMeterID: number;
  previousReading: number;
  readingDate: string;
  base64Image: string;
}

export interface AnalyzeResponse {
  success: boolean;
  ocrLogID?: number;
  detectedReading?: number;
  confidence?: number;
  rawText?: string;
  isValid?: boolean;
  requiresManualReview?: boolean;
  warnings?: string[];
}

export interface ConfirmRequest {
  ocrLogID: number;
  consumerID: number;
  consumerMeterID: number;
  readingDate: string;
  finalReading: number;
  createdBy: number;
}


export const analyzeMeterReading = (data: AnalyzeRequest) => {
  return apiClient.post("/MeterReadingOcr/analyze", data);
};

export const confirmMeterReading = (data: ConfirmRequest) => {
  return apiClient.post("/MeterReadingOcr/confirm", data);
};
