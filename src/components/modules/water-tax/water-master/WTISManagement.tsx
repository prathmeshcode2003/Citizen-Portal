"use client";
import {
  categoryActions,
  connectionTypeActions,
  zoneActions
} from "@/app/[locale]/water-master/waterRateActions";
import { createRateAction, updateRateAction, fetchRatesAction } from "@/app/[locale]/water-master/actions";
import AddCategoryModal from "./modals/AddCategoryModal";
import AddSizeModal from "./modals/AddSizeModal";
import AddZoneModal from "./modals/AddZoneModal";
import AddTypeModal from "./modals/AddTypeModal";
import AddWardModal from "./modals/AddWardModal";
import type { BackendRate, WaterRate, Zone, Category, ConnectionType, Size, Ward } from "@/types/waterMaster.types";
import React, { useState, useMemo, useEffect, useCallback } from "react";
import wtisEn from "@/i18n/locales/en/wtis-en.json";
import { confirmDeleteToast } from "@/components/common/confirmDeleteToast";
import { toast } from "sonner";
import {
  Search,
  Plus,
  Droplet,
  TrendingUp,
  CheckCircle2,
  X,
  Download,
  BarChart3,
  Zap,
  Settings,
  Trash2,
} from "lucide-react";
import { MasterTable } from "@/components/common/MasterTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { Label } from "@/components/common/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/common/select";

import { Drawer } from "@/components/common/Drawer";
import { Badge } from "@/components/common/Badge";
import { Checkbox } from "@/components/common/checkbox";
import { motion } from "framer-motion";

import { useMasterData } from "@/hooks/water-master/useMasterData";
import { useZones } from "@/hooks/water-master/useZones";
import { useWards } from "@/hooks/water-master/useWards";
import { WTISManagementProps } from "@/types/waterMaster.types";
import BillingCycleMaster from "@/components/modules/water-tax/water-master/BillingCycleMaster";
import NewConnectionBillingMaster from "@/components/modules/water-tax/water-master/FeeHeadRateMaster";
const normalizeCategories = (items: unknown[] | Category[]): Category[] => (items || []).map(cat => {
  const c = cat as any;
  return {
    ...c,
    ConnectionCategoryID: c.ConnectionCategoryID ?? c.connectionCategoryID ?? c.CategoryID ?? c.id,
    Description: c.Description ?? c.description ?? c.CategoryName ?? c.categoryName ?? c.name ?? c.DescriptionEnglish ?? c.descriptionEnglish ?? '',
    SequenceNo: c.SequenceNo ?? c.sequenceNo ?? 0,
    IsActive: typeof c.IsActive !== 'undefined' ? c.IsActive : (typeof c.isActive !== 'undefined' ? c.isActive : true),
  };
});

const normalizeConnectionTypes = (items: unknown[] | ConnectionType[]): ConnectionType[] => (items || []).map(type => {
  const t = type as any;
  return {
    ConnectionTypeID: t.ConnectionTypeID ?? t.connectionTypeID ?? t.id,
    Description: t.Description ?? t.description ?? t.ConnectionTypeName ?? t.connectionTypeName ?? t.name ?? '',
    SequenceNo: t.SequenceNo ?? t.sequenceNo ?? 1,
    IsActive: typeof t.IsActive !== 'undefined' ? t.IsActive : (typeof t.isActive !== 'undefined' ? t.isActive : true),
  };
});


const normalizeTapSizes = (items: unknown[] | Size[]): Size[] => (items || []).map(item => {

  const s = item as any;
  return {
    PipeSizeID: s.PipeSizeID ?? s.pipeSizeID ?? s.id,
    Description: s.Description ?? s.description ?? s.SizeName ?? s.sizeName ?? '',
    SequenceNo: s.SequenceNo ?? s.sequenceNo ?? 0,
    DiameterMM: s.DiameterMM ?? s.diameterMM ?? 0,
    IsActive: typeof s.IsActive !== 'undefined' ? s.IsActive : (typeof s.isActive !== 'undefined' ? s.isActive : true),
    CreatedBy: s.CreatedBy ?? 1,
    CreatedDate: s.CreatedDate ?? new Date().toISOString()
  };
});


const normalizeZones = (items: unknown[] | Zone[]): Zone[] => (items || []).map(item => {

  const z = item as any;
  return {
    ZoneID: z.ZoneID ?? z.zoneID ?? z.id ?? z.AreaID ?? z.areaID,
    AreaID: z.AreaID ?? z.areaID ?? z.ZoneID ?? z.zoneID ?? z.id,
    AreaCode: z.AreaCode ?? z.areaCode ?? '',
    Description: z.Description ?? z.description ?? z.zoneName ?? z.name ?? z.AreaName ?? z.areaName ?? '',
    SequenceNo: z.SequenceNo ?? z.sequenceNo ?? 0,
    IsActive: typeof z.IsActive !== 'undefined' ? z.IsActive : (typeof z.isActive !== 'undefined' ? z.isActive : true),
  };
});


const normalizeWards = (items: unknown[] | Ward[] | undefined | null): Ward[] => (items || []).map(item => {

  const w = item as any;
  return {
    wardID: w.wardID ?? w.WardID ?? w.SubAreaID ?? w.subAreaID ?? w.id ?? 0,
    SubAreaID: w.SubAreaID ?? w.subAreaID,
    AreaID: w.AreaID ?? w.areaID ?? w.ZoneID ?? w.zoneID ?? 0,
    SubAreaCode: w.SubAreaCode ?? w.subAreaCode ?? w.description ?? w.Description ?? '',
    description: w.description ?? w.Description ?? w.wardName ?? w.SubAreaName ?? '',
    zoneID: w.zoneID ?? w.ZoneID ?? w.AreaID ?? w.areaID ?? 0,
    sequenceNo: w.sequenceNo ?? w.SequenceNo ?? 0,
    isActive: typeof w.isActive === 'boolean' ? w.isActive : (typeof w.IsActive === 'boolean' ? w.IsActive : true),
    createdBy: w.createdBy ?? w.CreatedBy ?? 0,
    createdDate: w.createdDate ?? w.CreatedDate ?? new Date().toISOString(),
    updatedBy: w.updatedBy ?? w.UpdatedBy,
    updatedDate: w.updatedDate ?? w.UpdatedDate,
  };
});

export default function WTISManagement({
  waterRates,
  zones: rawZones,
  wards: initialWards,
  categories: rawCategories,
  billingCycles: initialBillingCycles,
  connectionTypes: rawConnectionTypes,
  tapSizes: rawTapSizes,
  feeHeads: initialFeeHeads,
  feeHeadRates: initialFeeHeadRates
}: WTISManagementProps) {

  const initialCategories = useMemo(() => normalizeCategories(rawCategories), [rawCategories]);
  const initialConnectionTypes = useMemo(() => normalizeConnectionTypes(rawConnectionTypes), [rawConnectionTypes]);
  const initialTapSizes = useMemo(() => normalizeTapSizes(rawTapSizes), [rawTapSizes]);
  const initialZones = useMemo(() => normalizeZones(rawZones).map(z => ({
    ...z,
    ...z,
  })), [rawZones]);
  const normalizedInitialWards = useMemo(() => normalizeWards(initialWards), [initialWards]);


  // Delete handler (revert to toast-based confirm)
  const handleDeleteWithConfirm = (deleteFn: (id: number) => void, id: number) => {
    confirmDeleteToast(() => {
      deleteFn(id);
    });
  };

  const handleRequestDelete = (rate: WaterRate) => {
    handleDeleteWithConfirm((id) => {
      if (deleteRate) deleteRate(id);
    }, rate.id);
  };

  

  // Use custom hooks


  // Moved Master Data Hooks and State Definitions
  const {
    categories: fetchedCategories,
    connectionTypes: fetchedConnectionTypes,
    tapSizes: fetchedTapSizes,
    deleteRate,
    addCategory,
    addTapSize,
    deleteConnectionType,
    deleteTapSize,
    // deleteZone, // Removed as unused
    addWard,
    editWard,
    deleteWard,
    refreshAll,
    updateTapSize,
  } = useMasterData(initialCategories as any, initialConnectionTypes as any, initialTapSizes as any);

  // Use SSR data if available, otherwise fall back to client-fetched data
  const categories = (initialCategories && initialCategories.length > 0) ? initialCategories : fetchedCategories;
  console.log('WTISManagement - initialCategories:', initialCategories);
  console.log('WTISManagement - fetchedCategories:', fetchedCategories);
  console.log('WTISManagement - categories to render:', categories);
  const connectionTypes: ConnectionType[] = (initialConnectionTypes && initialConnectionTypes.length > 0) ? initialConnectionTypes : (fetchedConnectionTypes as unknown as ConnectionType[]);
  const tapSizes = (initialTapSizes && initialTapSizes.length > 0) ? initialTapSizes : fetchedTapSizes;



  // Use useZones with initial data to avoid fetch on mount
  const { zones, loading: zonesLoading, refreshZones, setZones } = useZones(initialZones);

  // Use useWards with initial data to avoid fetch on mount
  const { wards, loading: wardsLoading, refreshWards, setWards } = useWards(normalizedInitialWards);

  useEffect(() => {
    console.log('WTISManagement - zones state:', zones);
    console.log('WTISManagement - zones length:', zones.length);
    if (zones.length > 0) {
      console.log('WTISManagement - first zone:', zones[0]);
      console.log('WTISManagement - first zone keys:', Object.keys(zones[0]));
    }
  }, [zones]);

  const [loading, setLoading] = useState(false);
  const mapBackendRateToFrontend = useCallback((backendRate: BackendRate | any) => {
    // If already mapped by WaterMasterClientPage, return as is
    if (backendRate.mapped) return backendRate;

    const r = backendRate as any;
    const zoneId = r.zoneID ?? r.ZoneID ?? r.areaID ?? r.AreaID ?? r.zoneId;
    const wardId = r.subAreaID ?? r.SubAreaID ?? r.wardID ?? r.WardID ?? r.wardId;
    const categoryId = r.connectionCategoryID ?? r.ConnectionCategoryID ?? r.categoryID ?? r.CategoryID ?? r.connectionCategoryId ?? r.categoryId;
    const typeId = r.connectionTypeID ?? r.ConnectionTypeID ?? r.typeID ?? r.connectionTypeId ?? r.typeId;
    const tapSizeId = r.pipeSizeID ?? r.PipeSizeID ?? r.tapSizeID ?? r.TapSizeID ?? r.pipeSizeId ?? r.tapSizeId;
    const findByAnyId = (list: unknown[], id: unknown, idKey: string) => {
      if (!list || id === undefined || id === null) return null;
      const item = (list as Record<string, unknown>[]).find(it => (it as Record<string, unknown>)[idKey] == id); // Use == for coarse equality (string vs number)
      const i = item as Record<string, unknown> | undefined;
      return i?.Description as string || i?.description as string || i?.name as string || i?.categoryName as string || i?.connectionTypeName as string || i?.sizeName as string || i?.DescriptionEnglish as string || null;
    };

    const mappedZone = findByAnyId(zones, zoneId, 'ZoneID') || findByAnyId(zones, zoneId, 'AreaID') || findByAnyId(zones, zoneId, 'id') || backendRate.zoneNo || backendRate.zoneDescription || backendRate.zoneName || backendRate.zoneCode || '';
    const mappedWard = findByAnyId(wards, wardId, 'wardID') || findByAnyId(wards, wardId, 'SubAreaID') || findByAnyId(wards, wardId, 'WardID') || findByAnyId(wards, wardId, 'id') || backendRate.wardNo || backendRate.subAreaName || backendRate.wardDescription || backendRate.wardName || backendRate.wardCode || '';
    const mappedCategory = findByAnyId(categories, categoryId, 'ConnectionCategoryID') || findByAnyId(categories, categoryId, 'CategoryID') || findByAnyId(categories, categoryId, 'id') || backendRate.category || backendRate.connectionCategoryDescription || backendRate.categoryName || '';
    const mappedType = findByAnyId(connectionTypes, typeId, 'ConnectionTypeID') || findByAnyId(connectionTypes, typeId, 'id') || backendRate.connectionType || backendRate.connectionTypeDescription || backendRate.connectionTypeName || '';
    const mappedTapSize = findByAnyId(tapSizes, tapSizeId, 'PipeSizeID') || findByAnyId(tapSizes, tapSizeId, 'pipeSizeID') || findByAnyId(tapSizes, tapSizeId, 'id') || backendRate.tapSize || backendRate.pipeSizeDescription || backendRate.PipeSizeDescription || backendRate.TapSize || '';

    return {
      ...backendRate,
      zoneID: zoneId,
      wardID: wardId,
      connectionCategoryID: categoryId,
      connectionTypeID: typeId,
      pipeSizeID: tapSizeId,
      zoneNo: mappedZone,
      wardNo: mappedWard,
      category: mappedCategory,
      connectionType: mappedType,
      tapSize: mappedTapSize,
      mapped: true,
    };
  }, [zones, wards, categories, connectionTypes, tapSizes]);

  const [rates, setRates] = useState<WaterRate[]>((waterRates || []).map(mapBackendRateToFrontend));
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedConnectionType, setSelectedConnectionType] = useState("");
  const [selectedTapSize, setSelectedTapSize] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);


  const [editingRate, setEditingRate] = useState<WaterRate | null>(null);
  const [formData, setFormData] = useState<Partial<WaterRate>>({
    zoneNo: "",
    wardNo: "",
    category: "",
    connectionType: "",
    tapSize: "",
    ratePerKL: 0,
    annualFlatRate: 0,
    minimumCharge: 0,
    meterOffPenalty: 0,
    status: "Active",
  });
  const [showModal, setShowModal] = useState(false);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [showAddTypeModal, setShowAddTypeModal] = useState(false);
  const [showRateChartModal, setShowRateChartModal] = useState(false);
  const t = wtisEn;
  const translateCategory = (name: string) => name;
  const filteredRates = useMemo(() => {
    return rates.filter((rate) => {
      const matchesSearch =
        (rate.category?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
        (rate.connectionType?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
        (rate.tapSize?.toLowerCase() || '').includes(searchQuery.toLowerCase());
      const matchesCategory = !selectedCategory || rate.category === selectedCategory;
      const matchesConnectionType = !selectedConnectionType || rate.connectionType === selectedConnectionType;
      const matchesTapSize = !selectedTapSize || rate.tapSize === selectedTapSize;
      return matchesSearch && matchesCategory && matchesConnectionType && matchesTapSize;
    });
  }, [rates, searchQuery, selectedCategory, selectedConnectionType, selectedTapSize]);

  const totalPages = Math.ceil(filteredRates.length / entriesPerPage);
  const startIndex = (currentPage - 1) * entriesPerPage;
  const endIndex = startIndex + entriesPerPage;
  const paginatedRates = filteredRates.slice(startIndex, endIndex);
  // const toggleStatus = async (id: number) => {
  //   const rate = rates.find(r => r.id === id);
  //   if (!rate) return;
  //   try {
  //     setLoading(true);
  //     // eslint-disable-next-line @typescript-eslint/no-explicit-any
  //     const r = rate as any;
  //     const newIsActive = rate.status !== "Active";
  //     await updateRateAction(id, {
  //       areaID: r.zoneID ?? r.areaID ?? 0,      // backend uses areaID
  //       subAreaID: r.wardID ?? r.subAreaID ?? 0, // backend uses subAreaID
  //       connectionCategoryID: r.connectionCategoryID ?? 0,
  //       connectionTypeID: r.connectionTypeID ?? 0,
  //       pipeSizeID: r.pipeSizeID ?? 0,
  //       tapSizeID: r.pipeSizeID ?? 0,
  //       perLiter: r.ratePerKL ?? 0,
  //       rate: r.annualFlatRate ?? 0,
  //       minimumCharge: r.minimumCharge ?? 0,
  //       meterOffPenalty: r.meterOffPenalty ?? 0,
  //       minReading: 0,
  //       maxReading: 99999,
  //       year: new Date().getFullYear(),
  //       remark: "",
  //       isActive: newIsActive,
  //       updatedBy: 1,
  //     });
  //     toast.success(`Status changed to ${newIsActive ? "Active" : "Inactive"}`);
  //     fetchRates();
  //   } catch (error: unknown) {
  //     console.error(error);
  //     toast.error("Failed to update status");
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("");
    setSelectedConnectionType("");
    setSelectedTapSize("");
  };
  const selectAllOnPage = (checked: boolean | "indeterminate") => {
    const currentPageIds = paginatedRates.map((rate) => rate.id);
    if (checked === true) {
      setSelectedRows((prev) => Array.from(new Set([...prev, ...currentPageIds])));
    } else {
      setSelectedRows((prev) => prev.filter((id) => !currentPageIds.includes(id)));
    }
  };
  const selectRow = (id: number) => {
    setSelectedRows((prev) => prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]);
  };
  const exportToCSV = async () => {
    // Implement CSV export logic
  };
  const fetchRates = useCallback(() => {
    setLoading(true);
    // Use fetchRatesAction directly to get raw backend data (with areaID, subAreaID, etc.)
    // so mapBackendRateToFrontend can correctly resolve display names via master data
    fetchRatesAction({ pageNumber: 1, pageSize: 1000 })
      .then((res: unknown) => {
        const response = res as any;
        console.log("[Rates] API raw response:", response);
        const rawItems = response.items || response.data || (Array.isArray(response) ? response : []);
        const mappedData = (rawItems as any[]).map(mapBackendRateToFrontend);
        setRates(mappedData as WaterRate[]);
      })
      .catch(() => toast.error("Failed to fetch rates"))
      .finally(() => setLoading(false));
  }, [mapBackendRateToFrontend]);

  useEffect(() => {
    if (!waterRates || waterRates.length === 0) {
      fetchRates();
    }
  }, [fetchRates, waterRates]);

  useEffect(() => {
    if (rates.length > 0 && (zones.length > 0 || categories.length > 0 || connectionTypes.length > 0 || tapSizes.length > 0)) {
      setRates(prevRates => prevRates.map(rate => mapBackendRateToFrontend(rate)));
    }
  }, [zones, categories, connectionTypes, tapSizes, wards, mapBackendRateToFrontend]);



  const handleSave = useCallback(async () => {
    setLoading(true);
    try {

      const zoneID = Number(formData.zoneNo);
      const wardID = Number(formData.wardNo);
      const connectionCategoryID = Number(formData.category);
      const connectionTypeID = Number(formData.connectionType);
      const pipeSizeID = Number(formData.tapSize);

      if (!zoneID || !wardID || !connectionCategoryID || !connectionTypeID || !pipeSizeID) {
        toast.error("Please fill all required fields: Area, SubArea, Category, Connection Type, Tap Size.");
        setLoading(false);
        return;
      }

      const backendPayload: Record<string, unknown> = {
        areaID: zoneID,
        subAreaID: wardID,
        connectionCategoryID,
        connectionTypeID,
        pipeSizeID,
        tapSizeID: pipeSizeID,
        perLiter: formData.ratePerKL ?? 0,
        rate: formData.annualFlatRate ?? 0,
        minimumCharge: formData.minimumCharge ?? 0,
        meterOffPenalty: formData.meterOffPenalty ?? 0,
        isActive: formData.status === "Active",
        minReading: 0,
        maxReading: 99999,
        year: new Date().getFullYear(),
        remark: "",
      };

      let res;
      if (editingRate) {
        backendPayload.updatedBy = 1;
        const updated = await updateRateAction(editingRate.id, backendPayload);
        res = { success: true, data: updated };
      } else {
        backendPayload.createdBy = 1;
        const created = await createRateAction(backendPayload);
        res = { success: true, data: created };
      }

      if (res.success) {
        toast.success(editingRate ? "Rate updated successfully" : "Rate added successfully");
        fetchRates();
        setShowModal(false);
      }
    } catch (err: unknown) {
      console.error("[ERROR] handleSave:", err);
      const msg = err instanceof Error ? err.message : "Failed to save rate";
      if (msg.toLowerCase().includes("already exists")) {
        toast.error("A rate with these details already exists.");
      } else {
        toast.error(msg || "Failed to save rate");
      }
    } finally {
      setLoading(false);
    }
  }, [editingRate, formData, fetchRates, setShowModal]);




  const [showAddZoneModal, setShowAddZoneModal] = useState(false);
  const [showAddWardModal, setShowAddWardModal] = useState(false);
  const [newDescription, setNewDescription] = useState("");
  const [newAreaCode, setNewAreaCode] = useState("");
  const [newSequenceNo, setNewSequenceNo] = useState("");
  const [newZoneActive, setNewZoneActive] = useState(true);
  const [modalZones, setModalZones] = useState<Zone[]>([]);

  useEffect(() => {
    if (showAddZoneModal) {
      setModalZones(zones);
    }
  }, [showAddZoneModal, zones]);

  const [newSubAreaCode, setNewSubAreaCode] = useState("");
  const [editingSubAreaCode, setEditingSubAreaCode] = useState("");
  const [newWardActive, setNewWardActive] = useState(true);
  const [editingWardId, setEditingWardId] = useState<number | null>(null);
  const [selectedZoneID, setSelectedZoneID] = useState("");
  const [newStatus, setNewStatus] = useState(true); // Ensure newStatus is present if used by Category

  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);

  const [newTypeName, setNewTypeName] = useState("");
  const [newTypeSequenceNo, setNewTypeSequenceNo] = useState("");
  const [newTypeActive, setNewTypeActive] = useState(true);
  const [editingTypeId, setEditingTypeId] = useState<number | null>(null);


  const [showAddSizeModal, setShowAddSizeModal] = useState(false);
  const [newSizeName, setNewSizeName] = useState("");
  const [newDiameter, setNewDiameter] = useState("");
  const [editingSizeId, setEditingSizeId] = useState<number | null>(null);


  const [editingZoneId, setEditingZoneId] = useState<number | null>(null);
  const [editingAreaCode, setEditingAreaCode] = useState("");
  const [editingDescription, setEditingDescription] = useState("");
  const [editingSequenceNo, setEditingSequenceNo] = useState("");


  const [statsData, setStatsData] = useState({
    totalRates: 0,
    meterRates: 0,
    nonMeterRates: 0,
    activeRates: 0,
  });


  const [listData, setListData] = useState<WaterRate[]>([]);
  const [showListModal, setShowListModal] = useState(false);
  const [listTitle, setListTitle] = useState("");

  const fetchListData = async (queryParams: Record<string, unknown>, title: string) => {
    try {
      let filtered = rates;
      if (queryParams.isActive === true) {
        filtered = filtered.filter(r => r.status === 'Active');
      } else if (queryParams.isActive === false) {
        filtered = filtered.filter(r => r.status === 'Inactive');
      }

      if (queryParams.connectionTypeID === 11) {
        filtered = filtered.filter(r => (r.connectionType || '').includes('Meter') && !(r.connectionType || '').includes('Non'));
      } else if (queryParams.connectionTypeID === 12) {
        filtered = filtered.filter(r => (r.connectionType || '').includes('Non Meter'));
      }

      setListData(filtered);
      setListTitle(title);
      setShowListModal(true);
    } catch (error: unknown) {
      console.error(`Error filtering list data:`, error);
      toast.error("Failed to filter list data.");
    }
  };

  useEffect(() => {
    setStatsData({
      totalRates: rates.filter(r => r.status === 'Active').length,
      meterRates: rates.filter(r => (r.connectionType || '').includes('Meter') && !(r.connectionType || '').includes('Non')).length,
      nonMeterRates: rates.filter(r => (r.connectionType || '').includes('Non Meter')).length,
      activeRates: rates.filter(r => r.status === 'Inactive').length,
    });
  }, [rates]);


  const handleEditCategory = (cat: Category) => {
    setNewDescription(cat.Description);
    setNewSequenceNo(cat.SequenceNo.toString());
    setNewStatus(typeof cat.IsActive !== 'undefined' ? cat.IsActive : true);
    setEditingCategoryId(cat.ConnectionCategoryID);
    setShowAddCategoryModal(true);
  };

  const handleOpenAddCategory = () => {
    setNewDescription("");
    setNewSequenceNo("");
    setNewStatus(true);
    setEditingCategoryId(null);
    setShowAddCategoryModal(true);
  };

  const handleAddCategory = async () => {
    if (!newDescription.trim()) {
      toast.error(t.descriptionRequired);
      return;
    }
    if (!newSequenceNo.trim() || isNaN(Number(newSequenceNo))) {
      toast.error(t.sequenceNoRequired);
      return;
    }

    try {

      if (editingCategoryId) {

        const UpdatedBy = (window as any)?.userId || 1;
        await categoryActions.updateCategory(editingCategoryId, {
          Description: newDescription.trim(),
          SequenceNo: Number(newSequenceNo),
          IsActive: newStatus,
          UpdatedBy,
        });
        toast.success(t.categoryAddedSuccess || "Category updated successfully");
      } else {

        await addCategory(newDescription.trim(), Number(newSequenceNo), newStatus);
        toast.success(t.categoryAddedSuccess);
      }
      setNewDescription("");
      setNewSequenceNo("");
      setNewStatus(true);
      setEditingCategoryId(null);
      setShowAddCategoryModal(true);
      if (typeof refreshAll === 'function') await refreshAll();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : t.categoryAddFailed;
      toast.error(errorMessage);
    }
  };


  const handleEditType = (type: ConnectionType) => {
    setNewTypeName(type.Description);
    setNewTypeSequenceNo(type.SequenceNo.toString());
    setNewTypeActive(typeof type.IsActive !== 'undefined' ? type.IsActive : true);
    setEditingTypeId(type.ConnectionTypeID);
    setShowAddTypeModal(true);
  };

  const handleOpenAddType = () => {
    setNewTypeName("");
    setNewTypeSequenceNo("");
    setNewTypeActive(true);
    setEditingTypeId(null);
    setShowAddTypeModal(true);
  };

  const handleAddType = async () => {
    if (!newTypeName.trim()) {
      toast.error(t.typeNameRequired);
      return;
    }
    const payload = {
      ConnectionTypeID: editingTypeId ?? 0,
      Description: newTypeName.trim(),
      SequenceNo: Number(newTypeSequenceNo) || 1,
      IsActive: newTypeActive,
      [editingTypeId ? 'UpdatedBy' : 'CreatedBy']: 1,
    };

    try {

      if (editingTypeId) {
        await connectionTypeActions.updateConnectionType(
          payload.ConnectionTypeID,
          payload.Description,
          payload.SequenceNo,
          payload.IsActive
        );
        toast.success(t.typeUpdatedSuccess);
      } else {
        await connectionTypeActions.addConnectionType({
          Description: payload.Description,
          SequenceNo: payload.SequenceNo,
          IsActive: payload.IsActive
        });
        toast.success(t.typeAddedSuccess);
      }
      setNewTypeName("");
      setNewTypeSequenceNo("");
      setNewTypeActive(true);
      setEditingTypeId(null);
      setShowAddTypeModal(true);
      if (typeof refreshAll === 'function') await refreshAll();
    } catch (_e) {
      toast.error(editingTypeId ? t.typeUpdateFailed : t.typeAddFailed);
    }
  };


  const handleEditWard = (ward: Ward) => {
    setNewDescription(ward.description);
    setEditingSubAreaCode(ward.SubAreaCode || "");
    setNewSubAreaCode(ward.SubAreaCode || "");
    setNewSequenceNo(ward.sequenceNo.toString());
    setNewWardActive(typeof ward.isActive !== 'undefined' ? ward.isActive : true);
    setSelectedZoneID(ward.zoneID.toString());
    setEditingWardId(ward.wardID || (ward as any).SubAreaID);
    setShowAddWardModal(true);
  };
  const handleOpenAddWard = () => {
    setNewDescription("");
    setNewSubAreaCode("");
    setEditingSubAreaCode("");
    setNewSequenceNo("");
    setNewWardActive(true);
    setEditingWardId(null);
    setSelectedZoneID("");
    setShowAddWardModal(true);
  };

  const handleAddWard = async () => {

    if (!selectedZoneID) {
      toast.error("Please select a Area for the SubArea.");
      return;
    }
    if (!newDescription.trim()) {
      toast.error("Please enter SubArea name.");
      return;
    }
    if (!newSequenceNo.trim() || isNaN(Number(newSequenceNo))) {
      toast.error("Please enter a valid sequence number.");
      return;
    }

    try {
      if (editingWardId) {
        // Update
        await editWard(
          editingWardId,
          newDescription.trim(),
          editingSubAreaCode || newSubAreaCode,
          Number(selectedZoneID),
          Number(newSequenceNo) || 0,
          typeof newWardActive !== 'undefined' ? newWardActive : true
        );
        toast.success("SubArea updated successfully");
      } else {

        const exists = wards.some(
          ward =>
            ward?.description?.trim().toLowerCase() === newDescription.trim().toLowerCase() &&
            Number(ward?.zoneID) === Number(selectedZoneID)
        );
        if (exists) {
          toast.error("SubArea already exists in this Area.");
          return;
        }

        await addWard(
          newDescription.trim(),
          newSubAreaCode,
          Number(selectedZoneID),
          newWardActive,
          Number(newSequenceNo) || 0
        );
        toast.success(`SubArea "${newDescription}" added successfully!`);
      }

      setNewDescription("");
      setNewSubAreaCode("");
      setEditingSubAreaCode("");
      setNewSequenceNo("");
      setSelectedZoneID("");
      setNewWardActive(true);
      setEditingWardId(null);
      if (typeof refreshWards === 'function') await refreshWards();

    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to save ward.";
      toast.error(errorMessage);
    }
  };


  const handleEditZone = (zone: Zone) => {
    setEditingDescription(zone.Description);
    setNewDescription(zone.Description);
    setEditingAreaCode(zone.AreaCode || "");
    setEditingSequenceNo(zone.SequenceNo.toString());
    setNewAreaCode(zone.AreaCode || "");
    setNewSequenceNo(zone.SequenceNo.toString());
    setNewZoneActive(zone.IsActive);
    setEditingZoneId(zone.ZoneID);
    setShowAddZoneModal(true);
  };

  const handleOpenAddZone = () => {
    setNewDescription("");
    setNewAreaCode("");
    setNewSequenceNo("");
    setNewZoneActive(true);
    setEditingZoneId(null);
    setShowAddZoneModal(true);
  };

  const handleAddZone = async () => {
    if (!newDescription.trim()) {
      toast.error("Area name is required");
      return;
    }

    // setZoneModalLoading(true); // Removed unused loading state
    const payload = {
      Description: editingZoneId ? editingDescription : newDescription.trim(),
      AreaCode: editingZoneId ? editingAreaCode : newAreaCode.trim(),
      SequenceNo: Number(editingZoneId ? editingSequenceNo : newSequenceNo) || 1,
      IsActive: newZoneActive,
      [editingZoneId ? 'UpdatedBy' : 'CreatedBy']: 1,
    };

    try {
      if (editingZoneId) {
        await zoneActions.updateZone(editingZoneId, payload);

      } else {
        await zoneActions.createZone(payload);

      }


      const response = await zoneActions.fetchZones();
      if (response.success && response.data) {
        setModalZones(response.data);
        setZones(response.data);
      }

      setNewDescription("");
      setNewAreaCode("");
      setNewSequenceNo("");
      setNewZoneActive(true);
      setEditingZoneId(null);
    } catch (_e) {
      toast.error("Failed to save Area");
    } finally {
      // setZoneModalLoading(false); // Removed unused loading state
    }
  };

  const handleDeleteCategory = async (id: number) => {
    await categoryActions.deleteCategory(id);
    if (typeof refreshAll === 'function') await refreshAll();
  };


  const handleAddNew = () => {
    setEditingRate(null);
    setFormData({
      zoneNo: "",
      wardNo: "",
      category: "",
      connectionType: "",
      tapSize: "",
      ratePerKL: 0,
      annualFlatRate: 0,
      minimumCharge: 0,
      meterOffPenalty: 0,
      status: "Active",
    });

    setShowModal(true);
  };

  const handleEdit = (rate: WaterRate) => {
    console.log("handleEdit rate:", rate);
    setEditingRate(rate);
    setFormData({
      zoneNo: rate.zoneID?.toString() || rate.zoneNo?.toString() || "",
      wardNo: rate.wardID?.toString() || rate.wardNo?.toString() || "",
      category: rate.connectionCategoryID?.toString() || rate.category?.toString() || "",
      connectionType: rate.connectionTypeID?.toString() || rate.connectionType?.toString() || "",
      tapSize: rate.pipeSizeID?.toString() || rate.tapSize?.toString() || "",
      ratePerKL: rate.ratePerKL,
      annualFlatRate: rate.annualFlatRate,
      minimumCharge: rate.minimumCharge,
      meterOffPenalty: rate.meterOffPenalty,
      status: rate.status,
    });
    setShowModal(true);
  };


  const handleAddSize = async () => {
    if (!newSizeName.trim()) {
      toast.error("Please enter size name");
      return;
    }
    if (!newDiameter.trim() || isNaN(Number(newDiameter))) {
      toast.error("Please enter a valid diameter");
      return;
    }
    if (editingSizeId) {
      await updateTapSize(editingSizeId, {
        Description: newSizeName.trim(),
        SequenceNo: 1,
        DiameterMM: Number(newDiameter),
        IsActive: newStatus
      });
      toast.success("Size updated successfully");
    } else {
      await addTapSize({
        Description: newSizeName.trim(),
        DiameterMM: Number(newDiameter),
        IsActive: newStatus,
        SequenceNo: 1,

      });
    }
    setNewSizeName("");
    setNewDiameter("");
    setNewStatus(true);
    setEditingSizeId(null);
    setShowAddSizeModal(true);
    if (typeof refreshAll === 'function') await refreshAll();
  };

  const handleEditSize = (size: Size) => {
    setNewSizeName(size.Description);
    setNewDiameter(size.DiameterMM.toString());
    setNewStatus(size.IsActive);
    setEditingSizeId(size.PipeSizeID);
    setShowAddSizeModal(true);
  };

  const handleOpenAddSize = () => {
    setNewSizeName("");
    setNewDiameter("");
    setNewStatus(true);
    setEditingSizeId(null);
    setShowAddSizeModal(true);
  };



  const handleDownloadRateChart = () => {
    exportToCSV();
  };

  const activeFiltersCount = [
    selectedCategory,
    selectedConnectionType,
    selectedTapSize,
    searchQuery,
  ].filter((f) => f).length;

  const getRateChartTitle = () => {
    return t.rateChartTitle;
  };




  const [activeTab, setActiveTab] = React.useState<'rate' | 'billing' | 'newconnection'>('rate');


  if (loading && rates.length === 0 && zones.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }


  return (
    <div className="flex-1 h-full overflow-hidden p-2 md:p-3 bg-gradient-to-br from-[#F8FBFF] via-[#EEF5FC] to-[#E9F1FA]">
      <div className="max-w-[1800px] mx-auto w-full">
        {/* Header with Gradient and Tabs */}
        <div className="relative bg-gradient-to-r from-[#005A9C] via-[#0077CC] to-[#005A9C] text-white p-1.5 md:p-2 rounded-lg mb-2 md:mb-3 shadow-xl overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-1.5">
            <div className="flex items-center gap-2">
              <motion.div
                className="bg-white/20 backdrop-blur-sm p-1 rounded-lg shadow-lg"
                whileHover={{ scale: 1.05, rotate: 5 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                <Settings className="h-3 w-3 md:h-4 md:w-4" />
              </motion.div>
              <div>
                <h1 className="text-xs md:text-sm mb-0">{t.title}</h1>
                <p className="text-[10px] md:text-xs text-blue-100">{t.subtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {activeFiltersCount > 0 && (
                <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/30 px-1.5 py-0.5 shadow-lg text-[10px] md:text-xs">
                  <Zap className="h-2.5 w-2.5 md:h-3 md:w-3 mr-1" />
                  {t.filtersActive}: {activeFiltersCount}
                </Badge>
              )}
            </div>
            <div className="mt-2 flex gap-2">
              <button
                className={`px-4 py-1.5 rounded-t-lg font-semibold text-xs md:text-sm transition-colors duration-150 ${activeTab === 'rate' ? 'bg-white text-[#005A9C] shadow' : 'bg-white/10 text-white hover:bg-white/20'}`}
                onClick={() => setActiveTab('rate')}
                type="button"
              >
                {t.rateMaster}
              </button>
              <button
                className={`px-4 py-1.5 rounded-t-lg font-semibold text-xs md:text-sm transition-colors duration-150 ${activeTab === 'billing' ? 'bg-white text-[#005A9C] shadow' : 'bg-white/10 text-white hover:bg-white/20'}`}
                onClick={() => setActiveTab('billing')}
                type="button"
              >
                {t.billingCycleMaster}
              </button>
              <button
                className={`px-4 py-1.5 rounded-t-lg font-semibold text-xs md:text-sm transition-colors duration-150 ${activeTab === 'newconnection' ? 'bg-white text-[#005A9C] shadow' : 'bg-white/10 text-white hover:bg-white/20'}`}
                onClick={() => setActiveTab('newconnection')}
                type="button"
              >
                {t.feeHeadMaster}
              </button>
            </div>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'rate' && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5 mb-2">
              <motion.div
                whileHover={{ y: -2, scale: 1.01 }}
                onClick={() => fetchListData({ isActive: true }, t.totalRates)}
                className="bg-white rounded-lg shadow-lg p-2 border-l-4 border-[#005A9C] relative overflow-hidden group cursor-pointer"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-transparent opacity-60"></div>
                <div className="absolute top-0 right-0 opacity-10">
                  <BarChart3 className="h-12 w-12 text-[#005A9C]" />
                </div>
                <div className="relative z-10 text-center">
                  <div className="flex items-center gap-1 mb-1 justify-center">
                    <div className="bg-gradient-to-br from-[#005A9C] to-[#0077CC] p-1 rounded shadow-sm">
                      <BarChart3 className="h-3 w-3 text-white" />
                    </div>
                    <p className="text-[10px] text-gray-700 font-semibold leading-tight text-center">
                      {t.totalRates}
                    </p>
                  </div>
                  <p className="text-2xl text-[#005A9C] mb-0 leading-none font-bold">
                    {statsData.totalRates}
                  </p>
                  <p className="text-[9px] text-gray-500 mt-0.5">
                    {t.viewRateChart}
                  </p>
                </div>
              </motion.div>
              <motion.div
                whileHover={{ y: -2, scale: 1.01 }}
                onClick={() => fetchListData({ connectionTypeID: 11 }, t.meterRates)}
                className="bg-white rounded-lg shadow-lg p-2 border-l-4 border-green-500 relative overflow-hidden group cursor-pointer"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-green-50 to-transparent opacity-60"></div>
                <div className="absolute top-0 right-0 opacity-10">
                  <TrendingUp className="h-12 w-12 text-green-500" />
                </div>
                <div className="relative z-10 text-center">
                  <div className="flex items-center gap-1 mb-1 justify-center">
                    <div className="bg-gradient-to-br from-green-500 to-green-600 p-1 rounded shadow-sm">
                      <TrendingUp className="h-3 w-3 text-white" />
                    </div>
                    <p className="text-[10px] text-gray-700 font-semibold leading-tight">
                      {t.meterRates}
                    </p>
                  </div>
                  <p className="text-2xl text-green-600 mb-0 leading-none font-bold">
                    {statsData.meterRates}
                  </p>
                  <p className="text-[9px] text-gray-500 mt-0.5">
                    {t.viewRateChart}
                  </p>
                </div>
              </motion.div>
              <motion.div
                whileHover={{ y: -2, scale: 1.01 }}
                onClick={() => fetchListData({ connectionTypeID: 12 }, t.nonMeterRates)}
                className="bg-white rounded-lg shadow-lg p-2 border-l-4 border-orange-500 relative overflow-hidden group cursor-pointer"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-orange-50 to-transparent opacity-60"></div>
                <div className="absolute top-0 right-0 opacity-10">
                  <Droplet className="h-12 w-12 text-orange-500" />
                </div>
                <div className="relative z-10 text-center">
                  <div className="flex items-center gap-1 mb-1 justify-center">
                    <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-1 rounded shadow-sm">
                      <Droplet className="h-3 w-3 text-white" />
                    </div>
                    <p className="text-[10px] text-gray-700 font-semibold leading-tight">
                      {t.nonMeterRates}
                    </p>
                  </div>
                  <p className="text-2xl text-orange-600 mb-0 leading-none font-bold">
                    {statsData.nonMeterRates}
                  </p>
                  <p className="text-[9px] text-gray-500 mt-0.5">
                    {t.viewRateChart}
                  </p>
                </div>
              </motion.div>
              <motion.div
                whileHover={{ y: -2, scale: 1.01 }}
                onClick={() => fetchListData({ isActive: false }, t.activeRates)}
                className="bg-white rounded-lg shadow-lg p-2 border-l-4 border-purple-500 relative overflow-hidden group cursor-pointer"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-purple-50 to-transparent opacity-60"></div>
                <div className="absolute top-0 right-0 opacity-10">
                  <CheckCircle2 className="h-12 w-12 text-purple-500" />
                </div>
                <div className="relative z-10 text-center">
                  <div className="flex items-center gap-1 mb-1 justify-center">
                    <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-1 rounded shadow-sm">
                      <CheckCircle2 className="h-3 w-3 text-white" />
                    </div>
                    <p className="text-[10px] text-gray-700 font-semibold leading-tight">
                      {t.activeRates}
                    </p>
                  </div>
                  <p className="text-2xl text-purple-600 mb-0 leading-none font-bold">
                    {statsData.activeRates}
                  </p>
                  <p className="text-[9px] text-gray-500 mt-0.5">
                    {t.viewRateChart}
                  </p>
                </div>
              </motion.div>
            </div>
            <Drawer
              open={showListModal}
              onClose={() => setShowListModal(false)}
              title={
                <h2 className="text-lg font-semibold text-[#005A9C]">
                  {listTitle}
                </h2>
              }
              side="left"
              width="2xl"
              footer={
                <Button
                  onClick={() => setShowListModal(false)}
                  variant="outline"
                  className="h-8 px-4 text-xs"
                >
                  {t.close}
                </Button>
              }
            >
              <div className="py-4 overflow-y-auto h-full px-1">
                <table className="w-full border-collapse border border-gray-200 ">
                  <thead className="bg-[#005A9C] text-white sticky top-0">
                    <tr>
                      {listData.length > 0 &&
                        Object.keys(listData[0]).map((key) => (
                          <th
                            key={key}
                            className="border border-gray-300 px-3 py-2 text-left text-xs font-semibold text-white"
                          >
                            {key}
                          </th>
                        ))}
                    </tr>
                  </thead>
                  <tbody>
                    {listData.map((row, index) => (
                      <tr key={row.id ?? index} className="hover:bg-gray-50">
                        {Object.entries(row).map(([key, value]) => (
                          <td
                            key={key + '-' + (row.id ?? index)}
                            className="border border-gray-300 px-3 py-2 text-xs text-gray-600"
                          >
                            {String(value)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Drawer>

            {/* Filters and Search Bar - Compact */}
            <div className="bg-white rounded-lg shadow-md p-2 mb-2 border border-gray-200">
              <div className="flex flex-col lg:flex-row gap-1.5 items-stretch lg:items-center w-full justify-between">
                {/* Search */}
                <div className="relative w-full lg:flex-shrink-0 lg:w-[200px]">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder={t.searchPlaceholder}
                    value={searchQuery}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                    className="pl-7 h-8 text-xs border-gray-300 focus:border-[#005A9C] focus:ring-[#005A9C] w-full"
                  />
                </div>

                {/* Filters */}
                <div className="flex flex-wrap gap-1.5 flex-1 items-center justify-end">
                  <Select
                    value={selectedCategory}
                    onValueChange={setSelectedCategory}
                  >
                    <SelectTrigger className="h-8 text-xs w-[110px] border-gray-300">
                      <SelectValue placeholder={t.category} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all-categories">{t.allTypes}</SelectItem>
                      {categories.filter(cat => cat.Description && cat.Description !== '').map((cat) => (
                        <SelectItem key={cat.ConnectionCategoryID ?? `cat-${cat.Description}`} value={cat.Description}>
                          {translateCategory(cat.Description)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={selectedConnectionType}
                    onValueChange={setSelectedConnectionType}
                  >
                    <SelectTrigger className="h-8 text-xs w-[120px] border-gray-300">
                      <SelectValue placeholder={t.connectionType} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all-types">{t.allTypes}</SelectItem>
                      {connectionTypes
                        .filter((type) =>
                          type && typeof type === 'object' && 'Description' in type && type.Description
                        )
                        .map((type, idx) => (
                          <SelectItem
                            key={type.ConnectionTypeID ?? idx}
                            value={type.Description}
                          >
                            {type.Description}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>

                  <Select value={selectedTapSize} onValueChange={setSelectedTapSize}>
                    <SelectTrigger className="h-8 text-xs w-[95px] border-gray-300">
                      <SelectValue placeholder={t.tapSize} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all-sizes">{t.allSizes}</SelectItem>
                      {tapSizes.filter(size => (typeof size === 'object' && size.Description) || (typeof size === 'string' && size)).map((size, idx) => (
                        <SelectItem key={typeof size === 'object' ? size.PipeSizeID ?? `size-${size.Description}` : size || idx} value={typeof size === 'object' ? size.Description : size}>
                          {typeof size === 'object' ? size.Description : size}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {activeFiltersCount > 0 && (
                    <Button
                      onClick={clearFilters}
                      size="sm"
                      className="h-8 px-3 text-xs bg-red-500 text-white hover:bg-red-600"
                    >
                      <X className="h-3.5 w-3.5 mr-1" />
                      {t.clearFilters}
                    </Button>
                  )}

                  {/* Add Buttons - Responsive Design */}
                  <div className="hidden xl:flex gap-1.5">
                    <Button
                      onClick={handleOpenAddZone}
                      size="sm"
                      className="h-8 px-3 text-xs bg-[#005A9C] text-white  whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      {t.addZone}
                    </Button>
                    <Button
                      onClick={handleOpenAddWard}
                      size="sm"
                      className="h-8 px-3 text-xs bg-[#005A9C] text-white  whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      {t.addWard}
                    </Button>
                    {/* Add Zone Modal */}
                    <AddZoneModal
                      open={showAddZoneModal}
                      onOpenChange={setShowAddZoneModal}
                      newDescription={newDescription}
                      setNewDescription={setNewDescription}
                      newAreaCode={newAreaCode}
                      setNewAreaCode={setNewAreaCode}
                      newSequenceNo={newSequenceNo}
                      setNewSequenceNo={setNewSequenceNo}
                      newZoneActive={newZoneActive}
                      setNewZoneActive={setNewZoneActive}
                      handleAddZone={handleAddZone}
                      zones={modalZones.length > 0 ? modalZones : zones}
                      editingZoneId={editingZoneId}

                      editingDescription={editingDescription}
                      setEditingDescription={setEditingDescription}
                      editingAreaCode={editingAreaCode}
                      setEditingAreaCode={setEditingAreaCode}
                      editingSequenceNo={editingSequenceNo}
                      setEditingSequenceNo={setEditingSequenceNo}

                      handleEditZone={handleEditZone}
                      onEdit={handleEditZone}
                      handleSaveEditZone={handleAddZone} // Reusing handleAddZone for save
                      handleCancelEditZone={() => setShowAddZoneModal(false)}
                      onRequestDelete={async (id) => {
                        // setZoneModalLoading(true); // Removed unused loading state
                        try {
                          await zoneActions.deleteZone(id);
                          // Refresh modal zones immediately
                          const response = await zoneActions.fetchZones();
                          if (response.success && response.data) {
                            setModalZones(response.data);
                            setZones(response.data);
                          }
                          if (refreshZones) refreshZones();
                        } catch (e) {
                          console.error("Failed to delete zone", e);
                          toast.error("Failed to delete area");
                        } finally {
                          // setZoneModalLoading(false); // Removed unused loading state
                        }
                      }}
                    />

                    {/* Add Ward Modal */}
                    <AddWardModal
                      open={showAddWardModal}
                      onOpenChange={setShowAddWardModal}
                      selectedZoneID={selectedZoneID}
                      setSelectedZoneID={setSelectedZoneID}
                      newDescription={newDescription}
                      setNewDescription={setNewDescription}
                      newSubAreaCode={editingWardId ? editingSubAreaCode : newSubAreaCode}
                      setNewSubAreaCode={editingWardId ? setEditingSubAreaCode : setNewSubAreaCode}
                      newSequenceNo={newSequenceNo}
                      setNewSequenceNo={setNewSequenceNo}
                      newWardActive={newWardActive}
                      setNewWardActive={setNewWardActive}
                      handleAddWard={handleAddWard}
                      zones={zones.map(zone => {
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        const z = zone as any;
                        return {
                          ...zone,
                          ZoneID: z.ZoneID ?? z.zoneID ?? z.id ?? 0,
                          Description: z.Description ?? z.description ?? z.zoneName ?? "",
                        };
                      })}
                      wards={wards}

                      editingWardId={editingWardId}
                      onEdit={handleEditWard}
                      onRequestDelete={(id) => {
                        handleDeleteWithConfirm(async (id) => {
                          await deleteWard(id);
                          if (refreshWards) refreshWards();
                        }, id);
                      }}
                    />
                    <Button
                      data-testid="add-category-btn"
                      onClick={handleOpenAddCategory}
                      size="sm"
                      className="h-8 px-3 text-xs bg-[#005A9C] text-white  whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      {t.addNewCategory}
                    </Button>

                    <Button
                      onClick={handleOpenAddType}
                      size="sm"
                      className="h-8 px-3 text-xs bg-[#005A9C] text-white  whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      {t.connectionType}
                    </Button>

                    <Button
                      onClick={handleOpenAddSize}
                      size="sm"
                      className="h-8 px-3 text-xs bg-[#005A9C] text-white  whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      {t.tapSize}
                    </Button>

                    <Button
                      data-testid="add-rate-btn"
                      onClick={handleAddNew}
                      size="sm"
                      className="h-8 px-3 text-xs bg-[#005A9C] text-white  whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      {t.addNewRate}
                    </Button>
                  </div>

                  {/* Medium screens: Icon + short text */}
                  <div className="hidden lg:flex xl:hidden gap-1.5">
                    <Button
                      data-testid="add-category-btn-md"
                      onClick={() => setShowAddCategoryModal(true)}
                      size="sm"
                      className="h-8 px-2 text-xs bg-blue-500 text-white hover:bg-blue-600"
                      title="Add Category"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </Button>

                    <Button
                      onClick={() => setShowAddTypeModal(true)}
                      size="sm"
                      className="h-8 px-2 text-xs bg-green-500 text-white hover:bg-green-600"
                      title={t.addNewType}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </Button>

                    <Button
                      data-testid="add-rate-btn-md"
                      onClick={handleAddNew}
                      size="sm"
                      className="h-8 px-3 text-xs bg-[#005A9C] text-white hover:bg-[#004080] whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      {t.addNewRate}
                    </Button>
                  </div>

                  {/* Mobile: Icon only buttons */}
                  <div className="flex lg:hidden gap-1">
                    <Button
                      onClick={() => setShowAddCategoryModal(true)}
                      size="sm"
                      className="h-8 px-2 text-xs bg-blue-500 text-white hover:bg-blue-600"
                      title={t.addNewCategory}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </Button>

                    <Button
                      onClick={() => setShowAddTypeModal(true)}
                      size="sm"
                      className="h-8 px-2 text-xs bg-green-500 text-white hover:bg-green-600"
                      title={t.addNewType}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </Button>

                    <Button
                      onClick={handleOpenAddSize}
                      size="sm"
                      className="h-8 px-2 text-xs bg-purple-500 text-white hover:bg-purple-600"
                      title={t.addNewSize}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </Button>

                    <Button
                      onClick={handleAddNew}
                      size="sm"
                      className="h-8 px-2 text-xs bg-[#005A9C] text-white hover:bg-[#004080]"
                      title={t.addNewRate}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {selectedRows.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-amber-50 border border-amber-300 rounded-lg p-2 mb-2 flex items-center justify-between"
              >
                <span className="text-xs text-amber-800">
                  {t.selectedCount}: {selectedRows.length}
                </span>
                <Button
                  onClick={async () => {
                    confirmDeleteToast(async () => {
                      if (deleteRate) {
                        for (const id of selectedRows) {
                          await deleteRate(id);
                        }
                        setSelectedRows([]);
                        if (typeof refreshAll === 'function') await refreshAll();
                        toast.success(t.selectedRatesDeleted || "Selected rates deleted successfully");
                      }
                    });
                  }}
                  size="sm"
                  variant="danger"
                  className="h-7 px-3 text-xs bg-red-500 hover:bg-red-600"
                >
                  <Trash2 className="h-3 w-3 mr-1" />
                  {t.deleteSelected}
                </Button>
              </motion.div>
            )}

            <MasterTable
              columns={[
                {
                  key: "selection",
                  label: (
                    <div className="flex justify-center">
                      <Checkbox
                        checked={
                          paginatedRates.length > 0 &&
                          paginatedRates.every((rate) => selectedRows.includes(rate.id))
                        }
                        onCheckedChange={selectAllOnPage}
                        className="border-white data-[state=checked]:bg-blue-600 data-[state=checked]:text-white"
                      />
                    </div>
                  ),
                  headerClassName: "w-12 text-center",
                  cellClassName: "text-center",
                  render: (_, row) => (
                    <Checkbox
                      checked={selectedRows.includes((row as unknown as WaterRate).id)}
                      onCheckedChange={() => selectRow((row as unknown as WaterRate).id)}
                    />
                  ),
                },
                { key: "zoneNo", label: t.zoneNo, cellClassName: "text-center", headerClassName: "text-center", },
                { key: "wardNo", label: t.wardNo, cellClassName: "text-center", headerClassName: "text-center", },
                { key: "category", label: t.category, cellClassName: "text-center", headerClassName: "text-center", },
                { key: "connectionType", label: t.connectionType, cellClassName: "text-center", headerClassName: "text-center", },
                { key: "tapSize", label: t.tapSize, cellClassName: "text-center", headerClassName: "text-center", },
                { key: "ratePerKL", label: t.ratePerKL, cellClassName: "text-center", headerClassName: "text-center", },
                { key: "annualFlatRate", label: t.annualFlatRate, cellClassName: "text-center", headerClassName: "text-center", },
                { key: "minimumCharge", label: t.minimumCharge, cellClassName: "text-center", headerClassName: "text-center", },
                { key: "meterOffPenalty", label: t.meterOffPenalty, cellClassName: "text-center", headerClassName: "text-center", },
                {
                  key: "status",
                  label: t.status,
                  render: (value) => <StatusBadge value={value as string} />,
                  cellClassName: "text-center",
                  headerClassName: "text-center",
                },
              ]}
              data={paginatedRates}
              loading={loading}
              pageNumber={currentPage}
              pageSize={entriesPerPage}
              totalCount={filteredRates.length}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              onEdit={handleEdit}
              onDelete={handleRequestDelete}
              getRowKey={(row) => (row as unknown as WaterRate).id}
              actionLabel={t.actions}
              emptyText="No rates found"
              footerRightContent={
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-gray-600">{t.showEntries}:</Label>
                  <Select
                    value={entriesPerPage.toString()}
                    onValueChange={(v) => {
                      setEntriesPerPage(parseInt(v));
                      setCurrentPage(1);
                    }}
                  >
                    <SelectTrigger className="h-7 text-xs w-[70px] border-gray-300">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5</SelectItem>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="25">25</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              }
            />
            < Drawer className="pr-2"
              open={showModal}
              onClose={() => setShowModal(false)
              }
              title={
                < div >
                  <h2 className="text-lg font-semibold text-[#005A9C]">
                    {editingRate ? t.editRate : t.addRate}
                  </h2>
                  <p className="text-xs text-gray-500">
                    {t.rateDetails}
                  </p>
                </div >
              }
              side="right"
              width="md"
              footer={
                < div className="flex justify-end gap-2 w-full" >
                  <Button
                    variant="outline"
                    onClick={() => setShowModal(false)}
                    className="h-8 px-4 text-xs"
                  >
                    {t.cancel}
                  </Button>
                  <Button
                    onClick={handleSave}
                    className="h-8 px-4 text-xs bg-[#005A9C] hover:bg-[#004080]"
                  >
                    {t.save}
                  </Button>
                </div >
              }
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                <div className="space-y-2">
                  <Label className="text-xs">{t.zoneNo}</Label>
                  <Select
                    value={formData.zoneNo?.toString() || ""}
                    onValueChange={v => { setFormData({ ...formData, zoneNo: v }); }}
                    disabled={zonesLoading}
                  >
                    <SelectTrigger className="h-9 text-xs border rounded-md">
                      <SelectValue placeholder={zonesLoading ? t.loading : t.selectZonePlaceholder} />
                    </SelectTrigger>
                    <SelectContent>
                      {zones
                        .filter((zone: Zone) => zone.ZoneID != null)
                        .map((zone: Zone) => (
                          <SelectItem key={zone.ZoneID} value={zone.ZoneID?.toString() || ""} className="text-xs">
                            {zone.Description}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">{t.wardNo}</Label>
                  <Select
                    value={formData.wardNo?.toString() || ""}
                    onValueChange={v => { setFormData({ ...formData, wardNo: v }); }}
                    disabled={wardsLoading || !formData.zoneNo}
                  >
                    <SelectTrigger className="h-9 text-xs border rounded-md">
                      <SelectValue placeholder={wardsLoading ? "Loading..." : (!formData.zoneNo ? "Select zone first" : "Select ward")} />
                    </SelectTrigger>
                    <SelectContent>
                      {wards
                        .filter((ward: Ward) => formData.zoneNo && String(ward.zoneID) === String(formData.zoneNo) && ward.wardID != null)
                        .map((ward: Ward) => (
                          <SelectItem key={ward.wardID} value={ward.wardID?.toString() || ""} className="text-sm">
                            {ward.description}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">{t.category}</Label>
                  <Select
                    value={formData.category?.toString() || ""}
                    onValueChange={v => setFormData({ ...formData, category: v })}
                  >
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories
                        .filter(cat => cat.ConnectionCategoryID != null)
                        .map((cat, idx) => (
                          <SelectItem key={`cat-${cat.ConnectionCategoryID ?? idx}`} value={cat.ConnectionCategoryID?.toString() || ""}>
                            {translateCategory(cat.Description)}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">{t.connectionType}</Label>
                  <Select
                    value={formData.connectionType?.toString() || ""}
                    onValueChange={v => setFormData({ ...formData, connectionType: v })}
                  >
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {connectionTypes
                        .filter(type => type && typeof type === 'object' && 'ConnectionTypeID' in type && type.ConnectionTypeID != null)
                        .map((type, idx) => (
                          <SelectItem key={type.ConnectionTypeID ?? idx} value={type.ConnectionTypeID?.toString() || ""}>
                            {type.Description}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">{t.tapSize}</Label>
                  <Select
                    value={formData.tapSize?.toString() || ""}
                    onValueChange={v => setFormData({ ...formData, tapSize: v })}
                  >
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">
                        {t.SelectSize}
                      </SelectItem>
                      {tapSizes
                        .filter(size => size.PipeSizeID != null)
                        .map((size) => (
                          <SelectItem key={`size-${size.PipeSizeID}`} value={size.PipeSizeID?.toString() || ""}>
                            {size.Description}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">{t.ratePerKL}</Label>
                  <Input
                    type="number"
                    value={formData.ratePerKL}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setFormData({
                        ...formData,
                        ratePerKL: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="h-9 text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">{t.annualFlatRate}</Label>
                  <Input
                    type="number"
                    value={formData.annualFlatRate}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setFormData({
                        ...formData,
                        annualFlatRate: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="h-9 text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">{t.minimumCharge}</Label>
                  <Input
                    type="number"
                    value={formData.minimumCharge}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setFormData({
                        ...formData,
                        minimumCharge: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="h-9 text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">{t.meterOffPenalty}</Label>
                  <Input
                    type="number"
                    value={formData.meterOffPenalty}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setFormData({
                        ...formData,
                        meterOffPenalty: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="h-9 text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">{t.status}</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(v: string) =>
                      setFormData({ ...formData, status: v })
                    }
                  >
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">{t.active}</SelectItem>
                      <SelectItem value="Inactive">{t.inactive}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </Drawer >
            <AddCategoryModal
              open={showAddCategoryModal}
              onOpenChange={setShowAddCategoryModal}
              newDescription={newDescription}
              setNewDescription={setNewDescription}
              newSequenceNo={newSequenceNo}
              setNewSequenceNo={setNewSequenceNo}
              newStatus={newStatus}
              setNewStatus={setNewStatus}
              onSave={handleAddCategory}
              refreshAll={refreshAll}
              categories={categories}
              onRequestDelete={(id) => {
                handleDeleteWithConfirm(handleDeleteCategory, id);
              }}
              onEdit={handleEditCategory}
            />
            {/* Add Type Modal */}
            <AddTypeModal
              open={showAddTypeModal}
              onOpenChange={setShowAddTypeModal}
              newTypeName={newTypeName}
              setNewTypeName={setNewTypeName}
              newSequenceNo={newTypeSequenceNo}
              setNewSequenceNo={setNewTypeSequenceNo}
              newActive={newTypeActive}
              setNewActive={setNewTypeActive}
              onSave={handleAddType}
              onEdit={handleEditType}
              editingTypeId={editingTypeId}
              connectionTypes={connectionTypes}
              onRequestDelete={(id) => {
                handleDeleteWithConfirm(deleteConnectionType, id);
              }}
            />
            {/* Add Size Modal - */}
            <AddSizeModal
              open={showAddSizeModal}
              onOpenChange={setShowAddSizeModal}
              newSizeName={newSizeName}
              setNewSizeName={setNewSizeName}
              newDiameter={newDiameter}
              setNewDiameter={setNewDiameter}
              newStatus={newStatus}
              setNewStatus={setNewStatus}
              handleAddSize={handleAddSize}
              onEdit={handleEditSize}
              editingSizeId={editingSizeId}
              tapSizes={tapSizes
                .filter((size) => !!size && typeof size === "object")
                .map((s) => {
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  const size = s as Record<string, any>;
                  return {
                    ...size,
                    PipeSizeID: size.PipeSizeID ?? size.pipeSizeID ?? size.id ?? "",
                    DiameterMM: size.DiameterMM ?? size.diameterMM ?? "",
                    Description: size.Description ?? size.description ?? size.sizeName ?? size.name ?? "",
                    DescriptionEnglish: size.DescriptionEnglish ?? size.descriptionEnglish ?? "",
                    SequenceNo: size.SequenceNo ?? size.sequenceNo ?? "",
                    IsActive: size.IsActive ?? size.isActive ?? true,
                    CreatedBy: size.CreatedBy ?? size.createdBy ?? "",
                    CreatedDate: size.CreatedDate ?? size.createdDate ?? "",
                    UpdatedBy: size.UpdatedBy ?? size.updatedBy ?? "",
                    UpdatedDate: size.UpdatedDate ?? size.updatedDate ?? "",
                  };
                })
              }
              onRequestDelete={(id) => {
                handleDeleteWithConfirm(deleteTapSize, id);
              }}
            />
            <Drawer
              open={showRateChartModal}
              onClose={() => setShowRateChartModal(false)}
              title={
                <div className="flex items-center justify-between w-full pr-8">
                  <span className="text-lg font-semibold text-[#005A9C]">{getRateChartTitle()}</span>
                  <Button
                    size="sm"
                    onClick={handleDownloadRateChart}
                    className="h-8 px-3 text-xs bg-[#005A9C] hover:bg-[#004080]"
                  >
                    <Download className="h-3.5 w-3.5 mr-1" />
                    {t.download}
                  </Button>
                </div>
              }
              side="right"
              width="md"
            >
              <div className="py-4 px-1">
                <p className="text-sm text-gray-600">
                  Rate chart visualization coming soon...
                </p>
              </div>
            </Drawer>
          </>
        )}
        {
          activeTab === 'billing' && (
            <BillingCycleMaster

              zones={initialZones}
              categories={initialCategories}
              billingCycles={initialBillingCycles}
            />
          )
        }
        {
          activeTab === 'newconnection' && (
            <NewConnectionBillingMaster
              initialFeeHeads={initialFeeHeads}
              initialFeeHeadRates={initialFeeHeadRates}
            />
          )
        }
      </div >

    </div >

  );
}




