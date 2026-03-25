"use client";

import { Header } from "@/components/layout/Header";
// Fix import path - assuming WTISManagement is the correct default export
import WTISManagement from "@/components/modules/water-tax/water-master/WTISManagement";
import { BackendRate, Zone, Ward, Category, ConnectionType, Size, FeeHead, FeeHeadRate } from "@/types/waterMaster.types";
import { useState } from "react";
import { type Language } from "./page";

interface WaterMasterClientPageProps {
  waterRates: BackendRate[];
  zones: Zone[];
  wards: Ward[];
  categories: Category[];
  billingCycles: unknown[];
  connectionTypes: ConnectionType[];
  tapSizes: Size[];
  feeHeads: FeeHead[];
  feeHeadRates: FeeHeadRate[];
}

export default function WaterMasterClientPage({
  waterRates,
  zones,
  wards,
  categories,
  billingCycles,
  connectionTypes,
  tapSizes,
  feeHeads,
  feeHeadRates
}: WaterMasterClientPageProps) {
  const [currentLanguage, setCurrentLanguage] = useState<Language>("mr");

  // Create lookup maps for efficient ID-to-name conversion
  // API returns lowercase fields (description, connectionCategoryID), so handle both
  const zoneMap = new Map(zones.map((z: any) => [z.ZoneID ?? z.AreaID ?? z.zoneID, z.Description ?? z.description ?? '']));
  const wardMap = new Map(wards.map((w: any) => [w.wardID ?? w.WardID ?? w.subAreaID, w.description ?? w.Description ?? '']));
  const categoryMap = new Map(categories.map((c: any) => [c.ConnectionCategoryID ?? c.connectionCategoryID, c.Description ?? c.description ?? '']));
  const connectionTypeMap = new Map(connectionTypes.map((ct: any) => [ct.ConnectionTypeID ?? ct.connectionTypeID, ct.Description ?? ct.description ?? '']));
  const tapSizeMap = new Map(tapSizes.map((ts: any) => [ts.PipeSizeID ?? ts.pipeSizeID, ts.Description ?? ts.description ?? ts.DiameterMM ?? '']));

  // Map BackendRate to table row format expected by WTISManagement, with guards
  const mappedRates = (waterRates ?? [])
    .filter(rate => !!rate)
    .map((rate: any, idx: number) => {
      const zoneId = (rate as any)?.zoneID ?? (rate as any)?.areaID;
      // Rate API may return subAreaID or wardID for the sub-area reference
      const wardId = (rate as any)?.subAreaID ?? (rate as any)?.wardID ?? (rate as any)?.SubAreaID;
      const categoryId = (rate as any)?.connectionCategoryID ?? (rate as any)?.ConnectionCategoryID;
      const typeId = (rate as any)?.connectionTypeID ?? (rate as any)?.ConnectionTypeID ?? (rate as any)?.typeID ?? (rate as any)?.typeId;
      const tapSizeId = (rate as any)?.pipeSizeID ?? (rate as any)?.PipeSizeID ?? (rate as any)?.tapSizeID ?? (rate as any)?.tapSizeId;

      // Prioritize Map lookups using all possible ID formats
      const zoneName = zoneMap.get(zoneId) || zoneMap.get(Number(zoneId)) || zoneMap.get(String(zoneId)) || (rate as any)?.zoneName || (rate as any)?.zoneCode || "";
      const wardName = wardMap.get(wardId) || wardMap.get(Number(wardId)) || wardMap.get(String(wardId)) || (rate as any)?.wardName || (rate as any)?.subAreaName || (rate as any)?.wardCode || "";
      const categoryName = categoryMap.get(categoryId) || categoryMap.get(Number(categoryId)) || categoryMap.get(String(categoryId)) || (rate as any)?.categoryName || "";
      const typeName = connectionTypeMap.get(typeId) || connectionTypeMap.get(Number(typeId)) || connectionTypeMap.get(String(typeId)) || (rate as any)?.connectionTypeName || "";
      const tapSizeName = tapSizeMap.get(tapSizeId) || tapSizeMap.get(Number(tapSizeId)) || tapSizeMap.get(String(tapSizeId)) || (rate as any)?.tapSize || (rate as any)?.pipeSizeDescription || "";

      return {
        ...rate, // Spread original rate
        pipeSizeID: rate?.PipeSizeID ?? rate?.tapSizeID ?? 0,
        sequenceNo: rate?.SequenceNo ?? 0,
        remark: rate?.remark ?? "",
        id: rate?.rateID ?? idx,
        zoneNo: zoneName,
        wardNo: wardName,
        category: categoryName,
        connectionType: typeName,
        tapSize: tapSizeName,
        ratePerKL: rate?.rate ?? rate?.perLiter ?? 0,
        annualFlatRate: rate?.rate ?? 0,
        minimumCharge: rate?.minimumCharge ?? 0,
        meterOffPenalty: rate?.meterOffPenalty ?? 0,
        status: rate?.isActive ? "Active" : "Inactive",
        mapped: true, // Flag to prevent re-mapping
      };
    });

  // Dummy user info, replace with real data from auth context if available
  // const userName = "Suresh Patil";
  // const userRole = "Water Department Engineer";

  return (
    <div className="h-full bg-gradient-to-br from-blue-50 via-white to-blue-50 flex flex-col pt-20">
      {/* Header now accepts language props */}
      <Header
        language={currentLanguage}
        onLanguageChange={setCurrentLanguage}
        waterRates={mappedRates} // Passing mapped rates if Header needs them for stats or export
      />
      <WTISManagement
        language={currentLanguage}
        waterRates={mappedRates}
        zones={zones}
        wards={wards}
        categories={categories}
        billingCycles={billingCycles}
        connectionTypes={connectionTypes}
        tapSizes={tapSizes}
        feeHeads={feeHeads}
        feeHeadRates={feeHeadRates}
      />

    </div>
  );
}
