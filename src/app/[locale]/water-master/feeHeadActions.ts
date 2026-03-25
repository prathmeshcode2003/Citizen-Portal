// feeHeadActions.ts
// Handles all Fee Head Master and Fee Head Rate Master API calls using Server Actions

import { 
  fetchFeeHeadsAction, 
  fetchFeeHeadRatesAction, 
  createFeeHeadAction, 
  updateFeeHeadAction, 
  deleteFeeHeadAction, 
  createFeeHeadRateAction, 
  updateFeeHeadRateAction, 
  deleteFeeHeadRateAction 
} from './actions';


// Helper to map fee head data
const mapFeeHead = (item: any): any => ({
  feeHeadID: item.FeeHeadID ?? item.feeHeadID ?? item.id,
  sequenceNo: item.SequenceNo ?? item.sequenceNo,
  feeHeadCode: item.FeeHeadCode ?? item.feeHeadCode ?? item.sequenceNo ?? '',
  description: item.Description ?? item.description ?? '',
  isActive: item.IsActive ?? item.isActive ?? true,
});

// Helper to map fee head rate data
const mapFeeHeadRate = (item: any): any => ({
  feeHeadRateID: item.FeeHeadRateID ?? item.feeHeadRateID ?? item.id,
  feeHeadID: item.FeeHeadID ?? item.feeHeadID,
  feeHeadDescription: item.FeeHeadDescription ?? item.feeHeadDescription ?? '',
  connectionCategoryID: item.ConnectionCategoryID ?? item.connectionCategoryID,
  connectionCategoryDescription: item.ConnectionCategoryDescription ?? item.connectionCategoryDescription ?? '',
  connectionTypeID: item.ConnectionTypeID ?? item.connectionTypeID,
  connectionTypeDescription: item.ConnectionTypeDescription ?? item.connectionTypeDescription ?? '',
  pipeSizeID: item.PipeSizeID ?? item.pipeSizeID,
  pipeSizeDescription: item.PipeSizeDescription ?? item.pipeSizeDescription ?? '',
  rateAmount: item.RateAmount ?? item.rateAmount ?? 0,
  effectiveFromDate: item.EffectiveFromDate ?? item.effectiveFromDate ?? '',
  effectiveToDate: item.EffectiveToDate ?? item.effectiveToDate ?? '',
  isActive: item.IsActive ?? item.isActive ?? true,
  remark: item.Remark ?? item.remark ?? '',
  sequenceNo: item.SequenceNo ?? item.sequenceNo ?? 0,
});

export const feeHeadActions = {
  async fetchFeeHeads(params: Record<string, unknown> = {}) {
    const response = await fetchFeeHeadsAction(params);

    if (response && Array.isArray(response.items)) {
      return { ...response, items: response.items.map(mapFeeHead) };
    } else if (Array.isArray(response)) {
      return { items: response.map(mapFeeHead) };
    }
    return response;
  },
  async fetchFeeHeadRates(params: Record<string, unknown> = {}) {
    const response = await fetchFeeHeadRatesAction(params);

    if (response && Array.isArray(response.items)) {
      return { ...response, items: response.items.map(mapFeeHeadRate) };
    } else if (Array.isArray(response)) {
      return { items: response.map(mapFeeHeadRate) };
    }
    return response;
  },
  async createFeeHead(data: Record<string, unknown>) {
    return await createFeeHeadAction(data);
  },
  async updateFeeHead(id: string | number, data: Record<string, unknown>) {
    return await updateFeeHeadAction(id, data);
  },
  async deleteFeeHead(id: string | number) {
    return await deleteFeeHeadAction(id);
  },
  async createFeeHeadRate(data: Record<string, unknown>) {
    return await createFeeHeadRateAction(data);
  },
  async updateFeeHeadRate(id: string | number, data: Record<string, unknown>) {
    return await updateFeeHeadRateAction(id, data);
  },
  async deleteFeeHeadRate(id: string | number) {
    return await deleteFeeHeadRateAction(id);
  },
};
