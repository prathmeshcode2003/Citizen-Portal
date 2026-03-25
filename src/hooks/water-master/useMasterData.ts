// Status type for active/inactive values
type Status = "Active" | "Inactive";

// Updated WaterRate type for RateMaster columns
export interface WaterRate {
  id: number; // RateID
  zoneID: number;
  wardID: number;
  pipeSizeID: number;
  connectionTypeID: number;
  connectionCategoryID: number;
  minReading: number;
  maxReading: number;
  perLiter: number;
  rate: number;
  minimumCharge: number;
  meterOffPenalty: number;
  remark: string;
  sequenceNo: number;
  isActive: boolean;
  createdBy: number;
  createdDate: string;
  updatedBy?: number;
  updatedDate?: string;
}
/**
 * Custom Hook for Master Data Management
 * Manages categories, connection types, and tap sizes
 */

import { useState, useCallback } from "react";
import {
  categoryActions,
  connectionTypeActions,
  tapSizeActions,
  waterRateActions,
  zoneActions,
  wardActions,
} from "@/app/[locale]/water-master/waterRateActions";

import {
  CategoryObj,
  TypeObj,
  TapSizeObj,
} from "@/types/waterMaster.types";

interface UseMasterDataReturn {
  categories: CategoryObj[];
  connectionTypes: TypeObj[];
  tapSizes: TapSizeObj[];
  isLoading: boolean;
  deleteRate?: (id: number) => Promise<void>;
  addRate?: (rate: Omit<WaterRate, "id"> & { tapSize: string; ratePerKL: number; annualFlatRate: number }) => Promise<void>;
  updateRate?: (id: number, updates: Partial<WaterRate>) => Promise<void>;
  addCategory: (description: string, sequenceNo: number, isActive: boolean) => Promise<void>;
  deleteCategory: (id: number) => Promise<void>;
  addConnectionType: (data: { Description: string; SequenceNo: number; IsActive: boolean; CreatedBy: number }) => Promise<void>;
  updateConnectionType: (data: { ConnectionTypeID: number | string; Description: string; SequenceNo: number; IsActive: boolean; UpdatedBy: number }) => Promise<void>;
  deleteConnectionType: (id: number) => Promise<void>;
  addTapSize: (data: { Description: string; SequenceNo: number; DiameterMM: number; IsActive: boolean }) => Promise<void>;
  deleteTapSize: (id: number) => Promise<void>;
  addZone: (zoneName: string, areaCode: string, sequenceNo: number, isActive: boolean) => Promise<void>;
  deleteZone: (id: number) => Promise<void>;
  addWard: (description: string, SubAreaCode: string, ZoneID: number, IsActive: boolean, sequenceNo: number) => Promise<void>;
  editWard: (id: number, description: string, SubAreaCode: string, ZoneID: number, sequenceNo: number, IsActive: boolean) => Promise<void>;
  deleteWard: (id: number) => Promise<void>;
  refreshAll: () => Promise<void>;
  editZone: (id: number, zoneName: string, areaCode: string, sequenceNo: number, isActive: boolean) => Promise<void>;
  updateTapSize: (id: number, data: { Description: string; SequenceNo: number; DiameterMM: number; IsActive: boolean }) => Promise<void>;
}

export function useMasterData(
  initialCategories: CategoryObj[] = [],
  initialConnectionTypes: TypeObj[] = [],
  initialTapSizes: TapSizeObj[] = []
): UseMasterDataReturn {
  const [categories, setCategories] = useState<CategoryObj[]>(initialCategories);
  const [connectionTypes, setConnectionTypes] = useState<TypeObj[]>(initialConnectionTypes);
  const [tapSizes, setTapSizes] = useState<TapSizeObj[]>(initialTapSizes);
  const [isLoading, setIsLoading] = useState(false);

  const refreshAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const [categoriesResult, typesResult, sizesResult] = await Promise.all([
        categoryActions.fetchCategories(),
        connectionTypeActions.fetchConnectionTypes(),
        tapSizeActions.fetchTapSizes(),
      ]);
      if (categoriesResult.success && categoriesResult.data) {
        setCategories(
          (categoriesResult.data as unknown[]).map((item) => {
            const i = item as Record<string, unknown>;
            return {
              ...i,
              ConnectionCategoryID: Number(i.ConnectionCategoryID ?? i.connectionCategoryID ?? i.CategoryID ?? i.categoryID ?? i.id),
              Description: (i.Description ?? i.description ?? i.CategoryName ?? i.categoryName ?? i.name ?? i.DescriptionEnglish ?? i.descriptionEnglish ?? "") as string,
              SequenceNo: (i.SequenceNo ?? 0) as number,
              IsActive: (i.IsActive ?? true) as boolean,
              CreatedBy: (i.CreatedBy ?? 0) as number,
              CreatedDate: (i.CreatedDate ?? "") as string,
              UpdatedBy: i.UpdatedBy as number | undefined,
              UpdatedDate: i.UpdatedDate as string | undefined,
            } as CategoryObj;
          })
        );
      }
      if (typesResult.success && typesResult.data) {
        setConnectionTypes(
          (typesResult.data as unknown[]).map((item) => {
            const i = item as Record<string, unknown>;
            return {
              ConnectionTypeID: (i.ConnectionTypeID ?? i.connectionTypeID ?? i.id ?? i.typeID) as number,
              Description: (i.Description ?? i.description ?? i.name ?? i.connectionTypeName ?? "") as string,
              SequenceNo: (i.SequenceNo ?? i.sequenceNo ?? 0) as number,
              IsActive: (i.IsActive ?? i.isActive ?? true) as boolean,
              CreatedBy: (i.CreatedBy ?? i.createdBy ?? 0) as number,
              CreatedDate: (i.CreatedDate ?? i.createdDate ?? "") as string,
              UpdatedBy: (i.UpdatedBy ?? i.updatedBy) as number | undefined,
              UpdatedDate: (i.UpdatedDate ?? i.updatedDate) as string | undefined,
            } as TypeObj;
          })
        );
      }
      if (sizesResult.success && sizesResult.data) {
        setTapSizes(
          (sizesResult.data as unknown[]).map((item) => {
            const i = item as Record<string, unknown>;
            return {
              PipeSizeID: (i.PipeSizeID ?? i.pipeSizeID ?? i.id ?? i.tapSizeID ?? 0) as number,
              DiameterMM: (i.DiameterMM ?? i.diameterMM ?? 0) as number,
              Description: (i.Description ?? i.description ?? i.name ?? i.sizeName ?? i.SizeName ?? "") as string,
              SequenceNo: (i.SequenceNo ?? 0) as number,
              IsActive: (i.IsActive ?? i.isActive ?? true) as boolean,
              CreatedBy: (i.CreatedBy ?? 0) as number,
              CreatedDate: (i.CreatedDate ?? "") as string,
              UpdatedBy: i.UpdatedBy as number | undefined,
              UpdatedDate: i.UpdatedDate as string | undefined,
            } as TapSizeObj;
          })
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addRate = async (rate: Omit<WaterRate, "id"> & { tapSize: string; ratePerKL: number; annualFlatRate: number }) => {
    setIsLoading(true);
    try {
      const payload = {
        ...rate,
        zoneNo: rate.zoneID ? String(rate.zoneID) : "",
        wardNo: rate.wardID ? String(rate.wardID) : "",
        status: (rate.isActive ? "Active" : "Inactive") as Status,
        category: String(rate.connectionCategoryID),
        connectionType: String(rate.connectionTypeID),
      };

      const result = await waterRateActions.createRate(payload as any);
      if (result.success) {
        await refreshAll();
      }
    } catch (error: unknown) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateRate = async (id: number, updates: Partial<WaterRate>) => {
    setIsLoading(true);
    try {
      const result = await waterRateActions.updateRate(id, updates);
      if (result.success) {
        await refreshAll();
      }
    } catch (error: unknown) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const addCategory = async (description: string, sequenceNo: number, isActive: boolean) => {
    setIsLoading(true);
    const result = await categoryActions.addCategory({
      Description: description,
      SequenceNo: sequenceNo,
      IsActive: isActive,
      CreatedBy: 1,
    });
    if (result.success) await refreshAll();
    setIsLoading(false);
  };

  const deleteCategory = async (id: number) => {
    setIsLoading(true);
    const result = await categoryActions.deleteCategory(id);
    if (result.success) {
      setCategories((prev) => prev.filter((c) => c.ConnectionCategoryID !== id));
    }
    setIsLoading(false);
  };

  const addConnectionType = async (data: { Description: string; SequenceNo: number; IsActive: boolean; CreatedBy: number }) => {
    setIsLoading(true);
    const result = await connectionTypeActions.addConnectionType({
      Description: data.Description,
      SequenceNo: data.SequenceNo,
      IsActive: data.IsActive,
    });
    if (result.success) await refreshAll();
    setIsLoading(false);
  };

  const updateConnectionType = async (data: { ConnectionTypeID: number | string; Description: string; SequenceNo: number; IsActive: boolean; UpdatedBy: number }) => {
    setIsLoading(true);
    const result = await connectionTypeActions.updateConnectionType(
      Number(data.ConnectionTypeID),
      data.Description,
      Number(data.SequenceNo),
      data.IsActive
    );
    if (result.success) await refreshAll();
    setIsLoading(false);
  };

  const deleteConnectionType = async (id: number) => {
    setIsLoading(true);
    const result = await connectionTypeActions.deleteConnectionType(id);
    if (result.success) {
      setConnectionTypes((prev) => prev.filter((t) => t.ConnectionTypeID !== id));
    }
    setIsLoading(false);
  };

  const addTapSize = async (data: { Description: string; SequenceNo: number; DiameterMM: number; IsActive: boolean }) => {
    setIsLoading(true);
    const result = await tapSizeActions.addTapSize(data);
    if (result.success) await refreshAll();
    setIsLoading(false);
  };

  const deleteTapSize = async (id: number) => {
    setIsLoading(true);
    const result = await tapSizeActions.deleteTapSize(id);
    if (result.success) {
      setTapSizes((prev) => prev.filter((s) => s.PipeSizeID !== id));
    }
    setIsLoading(false);
  };

  const addZone = async (zoneName: string, areaCode: string, sequenceNo: number, isActive: boolean) => {
    setIsLoading(true);
    try {
      const result = await zoneActions.createZone({
        Description: zoneName,
        AreaCode: areaCode,
        SequenceNo: sequenceNo,
        IsActive: isActive,
        CreatedBy: 1,
      });
      if (result.success) await refreshAll();
    } finally {
      setIsLoading(false);
    }
  };

  const deleteZone = async (id: number) => {
    setIsLoading(true);
    try {
      const result = await zoneActions.deleteZone(id);
      if (result.success) await refreshAll();
    } finally {
      setIsLoading(false);
    }
  };

  const addWard = async (description: string, SubAreaCode: string, ZoneID: number, IsActive: boolean, sequenceNo: number) => {
    setIsLoading(true);
    try {
      const result = await wardActions.createWard({
        description,
        SubAreaCode,
        ZoneID,
        IsActive,
        SequenceNo: sequenceNo,
      });
      if (result.success) await refreshAll();
    } finally {
      setIsLoading(false);
    }
  };

  const editWard = async (id: number, description: string, SubAreaCode: string, ZoneID: number, sequenceNo: number, IsActive: boolean) => {
    setIsLoading(true);
    try {
      const result = await wardActions.updateWard(id, {
        description,
        SubAreaCode,
        ZoneID,
        SequenceNo: sequenceNo,
        IsActive,
      });
      if (result.success) await refreshAll();
    } finally {
      setIsLoading(false);
    }
  };

  const deleteWard = async (id: number) => {
    setIsLoading(true);
    try {
      const result = await wardActions.deleteWard(id);
      if (result.success) await refreshAll();
    } finally {
      setIsLoading(false);
    }
  };

  const editZone = async (id: number, zoneName: string, areaCode: string, sequenceNo: number, isActive: boolean) => {
    setIsLoading(true);
    try {
      const result = await zoneActions.updateZone(id, {
        Description: zoneName,
        AreaCode: areaCode,
        SequenceNo: sequenceNo,
        IsActive: isActive,
        UpdatedBy: 1,
      });
      if (result.success) await refreshAll();
    } finally {
      setIsLoading(false);
    }
  }

  const updateTapSize = async (id: number, data: { Description: string; SequenceNo: number; DiameterMM: number; IsActive: boolean }) => {
    setIsLoading(true);
    const result = await tapSizeActions.updateTapSize(id, data);
    if (result.success) await refreshAll();
    setIsLoading(false);
  };

  const deleteRate = async (id: number) => {
    setIsLoading(true);
    try {
      const result = await waterRateActions.deleteRate(id);
      if (result.success) {
        await refreshAll();
      }
    } finally {
      setIsLoading(false);
    }
  };

  return {
    categories,
    connectionTypes,
    tapSizes,
    isLoading,
    editZone,
    deleteRate,
    addRate,
    updateRate,
    addCategory,
    deleteCategory,
    addConnectionType,
    updateConnectionType,
    deleteConnectionType,
    addTapSize,
    deleteTapSize,
    addZone,
    deleteZone,
    addWard,
    editWard,
    deleteWard,
    refreshAll,
    updateTapSize,
  };
}
