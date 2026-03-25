"use client";

import { Drawer } from "@/components/common/Drawer";
import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  Search,
  Plus,

  Calendar,
  CheckCircle2,
  TrendingUp,
  Activity,
} from "lucide-react";
import { motion } from "framer-motion";
import { confirmDeleteToast } from "@/components/common/confirmDeleteToast";

import { toast } from "sonner";
import { MasterTable, Column } from "@/components/common/MasterTable";
import { StatusBadge } from "@/components/common/StatusBadge";
// Use direct service call for billing cycles fetch for reliability
// import apiService from "@/lib/api/apiService"; // Removed
import { useZones } from "@/hooks/water-master/useZones";
import { Zone } from "@/types/waterMaster.types";
import { billingCycleActions } from "@/app/[locale]/water-master/waterRateActions";

// Types for master data
interface CategoryMaster {
  connectionCategoryID: number;
  categoryName: string;
}

interface BillingCycle {
  id: number;
  ZoneID: number;
  zoneID: number;
  Description: string;
  DescriptionEnglish: string;
  AreaCode: string;
  connectionCategoryID: number;
  categoryName: string;
  cycleType: string;
  financialYear: number;
  billGenerationDate: string;
  billPeriodStartDate: string;
  billPeriodEndDate: string;
  currentPenaltyPercent: number;
  currentPenaltyStartDate?: string;
  currentPenaltyEndDate?: string;
  pendingPenaltyPercent: number;
  zoneDescription: string;
  pendingPenaltyStartDate?: string;
  pendingPenaltyEndDate?: string;
  status: "Active" | "Inactive";
}

interface BillingCycleMasterProps {

  zones?: unknown[];
  categories?: unknown[];
  billingCycles?: unknown[];
}

export default function BillingCycleMaster({
  zones: initialZones,
  categories: initialCategories,
  billingCycles: initialBillingCycles = []
}: BillingCycleMasterProps) {
  // Master data state (must be inside component)
  // Use initial props if available, otherwise default to empty and let hooks/effects fill if needed

  // Initial cycles mapping function
  const mapBillingCycles = useCallback((rawItems: any[]) => {
    return rawItems.map((item: any) => ({
      ...item,
      id: item.billingCycleID ?? item.id,
      ZoneID: item.areaID ?? item.ZoneID ?? item.zoneID,
      connectionCategoryID: item.connectionTypeID ?? item.connectionCategoryID,
      // Map isActive boolean to status string for StatusBadge display
      status: (item.isActive === true || item.isActive === 1) ? "Active" : "Inactive",
    })) as BillingCycle[];
  }, []);

  // Initialize cycles from props or empty array
  const [cycles, setCycles] = useState<BillingCycle[]>(() => {
    if (Array.isArray(initialBillingCycles) && initialBillingCycles.length > 0) {
      return mapBillingCycles(initialBillingCycles);
    }
    return [];
  });

  // Initialize zones
  const [zones, setZones] = useState<Zone[]>(() => {
    if (initialZones && initialZones.length > 0) {
      return initialZones.map((zone: unknown) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const z = zone as any;
        return {
          ZoneID: z.ZoneID ?? z.zoneID ?? z.AreaID ?? z.areaID ?? z.id ?? 0,
          Description: z.Description ?? z.description ?? z.zoneName ?? z.name ?? "",
          DescriptionEnglish: z.DescriptionEnglish ?? z.descriptionEnglish ?? "",
          AreaCode: z.AreaCode ?? z.areaCode ?? "",
          SequenceNo: z.SequenceNo ?? z.sequenceNo ?? 0,
          IsActive: typeof z.IsActive === 'boolean' ? z.IsActive : !!z.isActive,
        };
      });
    }
    return [];
  });

  const { zones: fetchedZones } = useZones();

  // Initialize categories
  const [categories, setCategories] = useState<CategoryMaster[]>(() => {
    if (initialCategories && initialCategories.length > 0) {
      return initialCategories.map((cat: unknown) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const c = cat as any;
        return {
          connectionCategoryID: c.ConnectionCategoryID ?? c.connectionCategoryID ?? c.CategoryID ?? c.id,
          categoryName: c.Description ?? c.description ?? c.name ?? c.categoryName ?? '',
        };
      });
    }
    return [];
  });

  // Effects to update zones/categories if props change or are initially missing
  useEffect(() => {
    if (initialZones && initialZones.length > 0) {
      setZones(initialZones.map((z: any) => ({
        ZoneID: z.ZoneID ?? z.zoneID ?? z.AreaID ?? z.areaID ?? z.id ?? 0,
        Description: z.Description ?? z.description ?? z.zoneName ?? z.name ?? "",
        DescriptionEnglish: z.DescriptionEnglish ?? z.descriptionEnglish ?? "",
        AreaCode: z.AreaCode ?? z.areaCode ?? "",
        SequenceNo: z.SequenceNo ?? z.sequenceNo ?? 0,
        IsActive: typeof z.IsActive === 'boolean' ? z.IsActive : !!z.isActive,
      })));
    }
  }, [initialZones]);

  useEffect(() => {
    if (initialCategories && initialCategories.length > 0) {
      setCategories(initialCategories.map((c: any) => ({
        connectionCategoryID: c.ConnectionCategoryID ?? c.connectionCategoryID ?? c.CategoryID ?? c.id,
        categoryName: c.Description ?? c.description ?? c.name ?? c.categoryName ?? '',
      })));
    }
  }, [initialCategories]);

  // Effect to update zones if fetchedZones changes (client-side fallback/refresh)
  useEffect(() => {
    if (!initialZones?.length && Array.isArray(fetchedZones) && fetchedZones.length > 0) {
      setZones(
        fetchedZones.map((zone: unknown) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const z = zone as any;
          return {
            ZoneID: z.ZoneID ?? z.zoneID ?? z.AreaID ?? z.areaID ?? z.id ?? 0,
            Description: z.Description ?? z.description ?? z.zoneName ?? z.name ?? "",
            DescriptionEnglish: z.DescriptionEnglish ?? z.descriptionEnglish ?? "",
            AreaCode: z.AreaCode ?? z.areaCode ?? "",
            SequenceNo: z.SequenceNo ?? z.sequenceNo ?? 0,
            IsActive: typeof z.IsActive === 'boolean' ? z.IsActive : !!z.isActive,
          };
        })
      );
    }
  }, [fetchedZones, initialZones]);

  const [searchQuery, setSearchQuery] = useState("");

  const [selectedCycleType, setSelectedCycleType] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingCycle, setEditingCycle] = useState<BillingCycle | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  // Initialize loading state
  const [, setLoading] = useState(false);

  // Fetch billing cycles from API (refactored for reuse)
  const fetchBillingCycles = useCallback(() => {
    setLoading(true);
    billingCycleActions.fetchBillingCycles({ pageNumber: 1, pageSize: 100 })
      .then((res: unknown) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const response = res as any;
        const rawItems = response.items || response.data || (Array.isArray(response) ? response : []);
        if (Array.isArray(rawItems)) {
          setCycles(mapBillingCycles(rawItems));
        } else {
          setCycles([]);
        }
      })
      .catch(() => toast.error("Failed to fetch billing cycles"))
      .finally(() => setLoading(false));
  }, [mapBillingCycles]);

  // Only fetch from API on mount if initial data is missing
  useEffect(() => {
    if (!initialBillingCycles || initialBillingCycles.length === 0) {
      fetchBillingCycles();
    }
  }, [fetchBillingCycles, initialBillingCycles]);




  // Filter logic (map IDs to names for search)
  const filteredCycles = useMemo(() => cycles.filter((cycle) => {
    const zone = zones.find(z => z.ZoneID === cycle.ZoneID);
    const category = categories.find(c => c.connectionCategoryID === cycle.connectionCategoryID);
    const matchesSearch =
      (zone?.Description ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (category?.categoryName ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (cycle.cycleType ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (cycle.financialYear?.toString() ?? '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  }), [cycles, zones, categories, searchQuery]);

  // Pagination
  const totalPages = useMemo(() => Math.ceil(filteredCycles.length / itemsPerPage), [filteredCycles.length, itemsPerPage]);
  const startIndex = useMemo(() => (currentPage - 1) * itemsPerPage, [currentPage, itemsPerPage]);
  const paginatedCycles = useMemo(() => filteredCycles.slice(startIndex, startIndex + itemsPerPage), [filteredCycles, startIndex, itemsPerPage]);

  // Columns configuration
  const columns: Column<BillingCycle>[] = useMemo(() => [
    {
      key: "Description",
      label: "Area",
      render: (_, row) => {
        // row.ZoneID is mapped from areaID in fetchBillingCycles
        const id = (row as any).ZoneID || (row as any).areaID || (row as any).zoneID;
        const zone = zones.find(z => Number(z.ZoneID) === Number(id));
        return zone?.Description || (row as any).Description || '-';
      },
      cellClassName: "text-center",
      headerClassName: "text-center",
    },
    { key: "cycleType", label: "Cycle Type", cellClassName: "text-center", headerClassName: "text-center", },
    { key: "financialYear", label: "Financial Year", cellClassName: "text-center", headerClassName: "text-center", },
    {
      key: "billGenerationDate",
      label: "Bill Generation Date",
      render: (value) => formatDate(value as string),
      cellClassName: "text-center",
      headerClassName: "text-center",
    },
    {
      key: "billPeriodStartDate",
      label: "Bill Period Start",
      render: (value) => formatDate(value as string),
      cellClassName: "text-center",
      headerClassName: "text-center",
    },
    {
      key: "billPeriodEndDate",
      label: "Bill Period End",
      render: (value) => formatDate(value as string),
      cellClassName: "text-center",
      headerClassName: "text-center",
    },
    {
      key: "currentPenaltyPercent",
      label: "Current Penalty %",
      headerClassName: "text-center",
      cellClassName: "text-center",
      render: (value) => (
        <span className="inline-flex px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-800 border border-green-300">
          {value as number}%
        </span>
      ),
    },
    {
      key: "pendingPenaltyPercent",
      label: "Pending Penalty %",
      headerClassName: "text-center",
      cellClassName: "text-center",
      render: (value) => (
        <span className="inline-flex px-2 py-0.5 rounded-full text-xs bg-orange-100 text-orange-800 border border-orange-300">
          {value as number}%
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      headerClassName: "text-center",
      cellClassName: "text-center",
      // Using StatusBadge for consistency if appropriate, or custom render to match exact design
      render: (value) => <StatusBadge value={value as string} />,
    },
  ], [zones]);

  // Modal state
  const [formData, setFormData] = useState({
    zoneID: 0,
    cycleType: "Quarterly",
    financialYear: "2024-25",
    billGenerationDate: "",
    billPeriodStart: "",
    billPeriodEnd: "",
    currentPenaltyPercent: 5,
    currentPenaltyStartDate: "",
    currentPenaltyEndDate: "",
    pendingPenaltyPercent: 10,
    pendingPenaltyStartDate: "",
    pendingPenaltyEndDate: "",
    status: "Active" as "Active" | "Inactive",
    connectionCategoryID: 0,
    categoryName: "",
  });

  const handleAddNew = useCallback(() => {
    setEditingCycle(null);
    setFormData({
      zoneID: zones.length > 0 ? zones[0].ZoneID : 0,
      cycleType: "Quarterly",
      financialYear: "2024-25",
      billGenerationDate: "",
      billPeriodStart: "",
      billPeriodEnd: "",
      currentPenaltyPercent: 5,
      currentPenaltyStartDate: "",
      currentPenaltyEndDate: "",
      pendingPenaltyPercent: 10,
      pendingPenaltyStartDate: "",
      pendingPenaltyEndDate: "",
      status: "Active",
      categoryName: "",
      connectionCategoryID: 0,
    });
    setShowModal(true);
  }, [zones, setEditingCycle, setFormData, setShowModal]);

  const handleEdit = useCallback((cycle: BillingCycle) => {
    setEditingCycle(cycle);
    setFormData({
      zoneID: cycle.ZoneID,
      cycleType: cycle.cycleType,
      financialYear: cycle.financialYear.toString(),
      billGenerationDate: cycle.billGenerationDate,
      billPeriodStart: cycle.billPeriodStartDate,
      billPeriodEnd: cycle.billPeriodEndDate,
      currentPenaltyPercent: cycle.currentPenaltyPercent,
      currentPenaltyStartDate: cycle.currentPenaltyStartDate || "",
      currentPenaltyEndDate: cycle.currentPenaltyEndDate || "",
      pendingPenaltyPercent: cycle.pendingPenaltyPercent,
      pendingPenaltyStartDate: cycle.pendingPenaltyStartDate || "",
      pendingPenaltyEndDate: cycle.pendingPenaltyEndDate || "",
      status: cycle.status,
      categoryName: cycle.categoryName,
      connectionCategoryID: cycle.connectionCategoryID ?? 0,
    });
    setShowModal(true);
  }, [setEditingCycle, setFormData, setShowModal]);

  const handleSave = useCallback(async () => {
    setLoading(true);
    try {

      if (editingCycle) {
        // Parse financialYear: "2024-25" → 2025 (same logic as create payload)
        let updateFY = Number(formData.financialYear);
        if (isNaN(updateFY) || updateFY < 2000) {
          const fyMatch = formData.financialYear.match(/\d{4}-(\d{2,4})/);
          if (fyMatch) {
            const endPart = fyMatch[1];
            if (endPart.length === 2) {
              const startYear = formData.financialYear.match(/(\d{4})/)?.[1] ?? "";
              updateFY = Number(startYear.slice(0, 2) + endPart);
            } else {
              updateFY = Number(endPart);
            }
          } else {
            updateFY = new Date().getFullYear();
          }
        }

        // Update: Use actual DB column names matching WTS.BillingCycleMaster
        const updatePayload = {
          areaID: formData.zoneID,                          // DB: AreaID
          connectionTypeID: formData.connectionCategoryID,  // DB: ConnectionTypeID
          cycleType: formData.cycleType,
          financialYear: updateFY,
          billGenerationDate: formData.billGenerationDate || null,
          billPeriodStartDate: formData.billPeriodStart || null,
          billPeriodEndDate: formData.billPeriodEnd || null,
          currentPenaltyStartDate: formData.currentPenaltyStartDate || null,
          currentPenaltyEndDate: formData.currentPenaltyEndDate || null,
          pendingPenaltyStartDate: formData.pendingPenaltyStartDate || null,
          pendingPenaltyEndDate: formData.pendingPenaltyEndDate || null,
          currentPenaltyPercent: formData.currentPenaltyPercent,
          pendingPenaltyPercent: formData.pendingPenaltyPercent,
          isActive: formData.status === "Active",
          updatedBy: 1,
          updatedDate: new Date().toISOString().slice(0, 10),
        };
        await billingCycleActions.updateBillingCycle(editingCycle.id, updatePayload);
        toast.success("Billing cycle updated successfully");
        fetchBillingCycles();
      } else {
        // Validate required fields for backend
        if (!formData.zoneID) {
          toast.error("Please select an Area.");
          setLoading(false);
          return;
        }
        if (!formData.connectionCategoryID) {
          toast.error("Please select a Connection Category.");
          setLoading(false);
          return;
        }
        if (!formData.cycleType || !formData.financialYear || !formData.billGenerationDate || !formData.billPeriodStart || !formData.billPeriodEnd) {
          toast.error("Please fill all required fields.");
          setLoading(false);
          return;
        }
        // Build payload exactly matching the actual DB column names for WTS.BillingCycleMaster
        // DB columns: AreaID, ConnectionTypeID, CycleType, FinancialYear, etc.

        // Extract the numeric financial year (e.g. "2025-26" → 2026 using the end year)
        let fy = Number(formData.financialYear);
        if (isNaN(fy) || fy < 2000) {
          const fyMatch = formData.financialYear.match(/\d{4}-(\d{2,4})/);
          if (fyMatch) {
            const endPart = fyMatch[1];
            if (endPart.length === 2) {
              const startYear = formData.financialYear.match(/(\d{4})/)?.[1] ?? "";
              fy = Number(startYear.slice(0, 2) + endPart);
            } else {
              fy = Number(endPart);
            }
          } else {
            fy = new Date().getFullYear();
          }
        }

        // Backend expects date format "YYYY-MM-DD"
        const now = new Date().toISOString().slice(0, 10);
        const createPayload = {
          areaID: formData.zoneID,                          // DB column: AreaID
          connectionTypeID: formData.connectionCategoryID,  // DB column: ConnectionTypeID
          cycleType: formData.cycleType,
          financialYear: fy,
          billGenerationDate: formData.billGenerationDate || null,
          billPeriodStartDate: formData.billPeriodStart || null,
          billPeriodEndDate: formData.billPeriodEnd || null,
          currentPenaltyStartDate: formData.currentPenaltyStartDate || null,
          currentPenaltyEndDate: formData.currentPenaltyEndDate || null,
          pendingPenaltyStartDate: formData.pendingPenaltyStartDate || null,
          pendingPenaltyEndDate: formData.pendingPenaltyEndDate || null,
          currentPenaltyPercent: formData.currentPenaltyPercent,
          pendingPenaltyPercent: formData.pendingPenaltyPercent,
          remark: "",
          sequenceNo: 0,
          isActive: formData.status === "Active",
          createdBy: 1,
          createdDate: now,
          updatedBy: 0,
          updatedDate: now,
        };
        console.log("[BillingCycle] Creating with payload:", createPayload);
        const result = await billingCycleActions.createBillingCycle(createPayload);
        if (result && result.success === false) {
          toast.error(result.error || "Failed to create billing cycle");
          return;
        }
        toast.success("Billing cycle added successfully");
        fetchBillingCycles();
      }
      setShowModal(false);
    } catch (err) {
      console.error("[BillingCycle] Save error:", err);
      toast.error("Failed to save billing cycle");
    } finally {
      setLoading(false);
    }
  }, [editingCycle, formData, fetchBillingCycles, setShowModal, setLoading]);


  // Delete handler (revert to toast-based confirm)
  const handleDelete = useCallback((id: number) => {
    confirmDeleteToast(async () => {
      setLoading(true);
      try {
        await billingCycleActions.deleteBillingCycle(id);
        toast.success("Billing cycle deleted successfully");
        fetchBillingCycles();
      } catch {
        toast.error("Failed to delete billing cycle");
      } finally {
        setLoading(false);
      }
    });
  }, [fetchBillingCycles, setLoading, toast]);



  // Helper to format date as YYYY-MM-DD
  function formatDate(dateString: string | undefined) {
    if (!dateString) return '';
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toISOString().slice(0, 10);
  }


  return (
    <div className="flex-1 h-full overflow-hidden p-2 md:p-3 bg-gradient-to-br from-[#F8FBFF] via-[#EEF5FC] to-[#E9F1FA]">
      {/* ... Summary Cards ... */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5 mb-2">
        {/* ... (keep summary cards code) ... */}
        {[
          {
            label: "Total Cycles",
            value: cycles.length,
            color: "#005A9C",
            icon: Calendar,
          },
          {
            label: "Active Cycles",
            value: cycles.filter((c) => c.status === "Active").length,
            color: "green",
            icon: CheckCircle2,
          },
          {
            label: "Pending Cycles",
            value: 0,
            color: "orange",
            icon: TrendingUp,
          },
          {
            label: "Completed Cycles",
            value: 2,
            color: "purple",
            icon: Activity,
          },
        ].map((card, idx) => (
          <motion.div
            key={idx}
            whileHover={{ y: -2, scale: 1.01 }}
            className="bg-white rounded-lg shadow-lg p-2 border-l-4 relative overflow-hidden"
            style={{ borderColor: card.color }}
          >
            <div className="relative z-10 text-center">
              <p className="text-[10px] font-semibold text-gray-700">
                {card.label}
              </p>
              <p
                className="text-2xl font-bold"
                style={{ color: card.color }}
              >
                {card.value}
              </p>
              <p className="text-[9px] text-gray-500">View Details</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ... Action Bar ... */}
      <div className="bg-white rounded-lg shadow-md p-2 mb-2 border border-gray-200 flex items-center justify-between">
        {/* <div className="flex flex-col lg:flex-row gap-4"> */}
        {/* Search */}
        <div className="flex-1">
          <div className="relative w-auto mr-2" >
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by zone / class / financial year"
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
        </div>
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mr-2">
          <select
            value={formData.zoneID}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData({ ...formData, zoneID: Number(e.target.value) })}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          >

            <option value="">Select Area</option>
            {zones.map((zone: Zone) => (
              <option key={zone.ZoneID} value={zone.ZoneID?.toString() || ""} className="text-xs">
                {zone.Description}
              </option>
            ))}
          </select>
          <select
            value={selectedCycleType}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedCycleType(e.target.value)}
            className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
          >
            <option value="all">All Cycle Types</option>
            <option value="Monthly">Monthly</option>
            <option value="Quarterly">Quarterly</option>
            <option value="Half-Yearly">Half-Yearly</option>
            <option value="Yearly">Yearly</option>
          </select>
        </div>
        {/* Add Button */}
        <button
          onClick={handleAddNew}
          className="bg-[#005A9C] text-white px-6 py-2.5 rounded-lg hover:shadow-lg transition-shadow flex items-center gap-2 justify-center whitespace-nowrap"
        >
          <Plus className="h-5 w-5" />
          Add New Cycle
        </button>
        {/* </div> */}
      </div>

      {/* ... Table ... */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200">
        <MasterTable
          columns={columns}
          data={paginatedCycles}
          loading={false} // Add loading state if available
          pageNumber={currentPage}
          pageSize={itemsPerPage}
          totalCount={filteredCycles.length}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          onEdit={handleEdit}
          onDelete={(row) => handleDelete(row.id)}
          getRowKey={(row) => row.id}
          actionLabel="Actions"
        />
      </div>


      {/* Drawer */}
      <Drawer
        open={showModal}
        onClose={() => setShowModal(false)}
        title={
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <Calendar className="h-6 w-6 text-[#005A9C]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {editingCycle ? "Edit Cycle" : "Add New Cycle"}
              </h2>
              <p className="text-sm text-gray-500">
                {editingCycle ? "Update billing cycle details" : "Create a new billing cycle"}
              </p>
            </div>
          </div>
        }
        width="md"
        footer={
          <>
            <button
              onClick={() => setShowModal(false)}
              className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2.5 rounded-xl bg-[#005A9C] text-white font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
            >
              {editingCycle ? "Update Cycle" : "Create Cycle"}
            </button>
          </>
        }
      >
        {/* Drawer Body */}
        <div className="p-6 space-y-8">
          {/* Row 1: Zone, Connection Category, Cycle Type */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Zone */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Area</label>
              <select
                value={formData.zoneID}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData({ ...formData, zoneID: Number(e.target.value) })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              >
                <option value="">Select Area</option>
                {zones.map((zone: Zone) => (
                  <option key={zone.ZoneID} value={zone.ZoneID?.toString() || ""} className="text-xs">
                    {zone.Description}
                  </option>
                ))}
              </select>
            </div>
            {/* Connection Category */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Connection Category</label>
              <select
                value={formData.connectionCategoryID}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                  const selectedId = Number(e.target.value);
                  const selectedCat = categories.find(cat => cat.connectionCategoryID === selectedId);
                  setFormData({
                    ...formData,
                    connectionCategoryID: selectedId,
                    categoryName: selectedCat ? selectedCat.categoryName : ""
                  });
                }}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              >
                <option value={0}>Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.connectionCategoryID} value={cat.connectionCategoryID}>{cat.categoryName}</option>
                ))}
              </select>
            </div>
            {/* Cycle Type */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Cycle Type</label>
              <select
                value={formData.cycleType}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData({ ...formData, cycleType: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              >

                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Half-Yearly">Half-Yearly</option>
                <option value="Yearly">Yearly</option>
              </select>
            </div>
          </div>
          {/* Row 2: Financial Year, Current Penalty %, Pending Penalty % */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Financial Year */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Financial Year</label>
              <select
                value={formData.financialYear}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData({ ...formData, financialYear: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              >
                <option value="2023-24">2023-24</option>
                <option value="2024-25">2024-25</option>
                <option value="2025-26">2025-26</option>
              </select>
            </div>
            {/* Current Penalty % */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Current Penalty %</label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.currentPenaltyPercent}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, currentPenaltyPercent: Number(e.target.value) })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            {/* Pending Penalty % */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Pending Penalty %</label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.pendingPenaltyPercent}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, pendingPenaltyPercent: Number(e.target.value) })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
          </div>
          {/* Row 3: Bill Generation Date, Bill Period Start, Bill Period End */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Bill Generation Date */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Bill Generation Date</label>
              <input
                type="date"
                value={formData.billGenerationDate}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, billGenerationDate: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            {/* Bill Period Start */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Bill Period Start</label>
              <input
                type="date"
                value={formData.billPeriodStart}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, billPeriodStart: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            {/* Bill Period End */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Bill Period End</label>
              <input
                type="date"
                value={formData.billPeriodEnd}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, billPeriodEnd: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
          </div>
          {/* Row 4: Current Penalty Start Date, Current Penalty End Date, Pending Penalty Start Date */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Current Penalty Start Date */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Current Penalty Start Date</label>
              <input
                type="date"
                value={formData.currentPenaltyStartDate}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, currentPenaltyStartDate: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            {/* Current Penalty End Date */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Current Penalty End Date</label>
              <input
                type="date"
                value={formData.currentPenaltyEndDate}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, currentPenaltyEndDate: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            {/* Pending Penalty Start Date */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Pending Penalty Start Date</label>
              <input
                type="date"
                value={formData.pendingPenaltyStartDate}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, pendingPenaltyStartDate: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
          </div>
          {/* Row 5: Pending Penalty End Date, Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Pending Penalty End Date */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Pending Penalty End Date</label>
              <input
                type="date"
                value={formData.pendingPenaltyEndDate}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, pendingPenaltyEndDate: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
              <div className="flex items-center gap-4 mt-2">
                <button
                  type="button"
                  onClick={() => setFormData(f => ({ ...f, status: f.status === "Active" ? "Inactive" : "Active" }))}
                  className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${formData.status === "Active" ? "bg-green-500" : "bg-gray-300"}`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${formData.status === "Active" ? "translate-x-6" : "translate-x-1"}`}
                  />
                </button>
                <span className={`text-sm font-medium ${formData.status === "Active" ? "text-green-700" : "text-gray-600"}`}>
                  {formData.status === "Active" ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Drawer>
    </div >
  );
}
