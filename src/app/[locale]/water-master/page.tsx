import apiService from "@/lib/api/apiService";
import WaterMasterClientPage from "./WaterMasterClientPage";
import { BackendRate, Zone, Ward, Category, ConnectionType, Size, FeeHead, FeeHeadRate } from "@/types/waterMaster.types";

export type Language = "en" | "mr" | "hi";

export default async function Home() {
  // Initialize data containers
  let waterRates: BackendRate[] = [];
  let zones: Zone[] = [];
  let wards: Ward[] = [];
  let categories: Category[] = [];
  let billingCycles: unknown[] = [];
  let connectionTypes: ConnectionType[] = [];
  let tapSizes: Size[] = [];
  let feeHeads: FeeHead[] = [];
  let feeHeadRates: FeeHeadRate[] = [];

  try {
  // Parallel fetching for performance
    const [
      ratesRes,
      zonesRes,
      wardsRes,
      categoriesRes,
      billingCyclesRes,
      connectionTypesRes,
      tapSizesRes,
      feeHeadsRes,
      feeRatesRes
    ] = await Promise.allSettled([
      apiService.getRates({ pageNumber: 1, pageSize: 1000 }),
      apiService.getZones({ pageNumber: 1, pageSize: 1000, IsActive: true }),
      apiService.getWards({ pageNumber: 1, pageSize: 1000, isActive: true }),
      apiService.getConnectionCategories({ pageNumber: 1, pageSize: 1000, isActive: true }),
      apiService.getBillingCyclesMaster({ pageNumber: 1, pageSize: 1000 }),
      apiService.getConnectionTypes({ pageNumber: 1, pageSize: 1000, isActive: true }),
      apiService.getPipeSizes({ pageNumber: 1, pageSize: 1000, isActive: true }),
      apiService.getFeeHeads({ pageNumber: 1, pageSize: 1000, isActive: true }),
      apiService.getFeeHeadRates({ pageNumber: 1, pageSize: 1000, isActive: true })
    ]);

    // Handle responses
    if (ratesRes.status === 'fulfilled') waterRates = ratesRes.value.items || [];
    if (zonesRes.status === 'fulfilled') zones = zonesRes.value.items || []; // Zone seems fine
    if (wardsRes.status === 'fulfilled') wards = wardsRes.value.items || [];
    if (feeHeadsRes.status === 'fulfilled') feeHeads = feeHeadsRes.value.items || [];
    if (feeRatesRes.status === 'fulfilled') feeHeadRates = feeRatesRes.value.items || [];

    if (categoriesRes.status === 'fulfilled') {
      const rawCats = categoriesRes.value.items || [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      categories = rawCats.map((c: unknown) => {
        const cat = c as Record<string, unknown>;
        return {
          // API returns lowercase field names
          ConnectionCategoryID: (cat.connectionCategoryID ?? cat.ConnectionCategoryID ?? cat.CategoryID ?? cat.categoryID ?? 0) as number,
          Description: (cat.description ?? cat.Description ?? cat.CategoryName ?? cat.categoryName ?? '') as string,
          SequenceNo: (cat.sequenceNo ?? cat.SequenceNo ?? 0) as number,
          IsActive: (typeof cat.isActive !== 'undefined' ? cat.isActive : (typeof cat.IsActive !== 'undefined' ? cat.IsActive : true)) as boolean,
        };
      });
    }

    if (billingCyclesRes.status === 'fulfilled') billingCycles = billingCyclesRes.value.items || [];

    if (connectionTypesRes.status === 'fulfilled') {
      const rawTypes = connectionTypesRes.value.items || [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      connectionTypes = rawTypes.map((t: unknown) => {
        const type = t as Record<string, unknown>;
        return {
          // API returns lowercase field names
          ConnectionTypeID: (type.connectionTypeID ?? type.ConnectionTypeID ?? type.typeID ?? 0) as number,
          Description: (type.description ?? type.Description ?? type.connectionTypeName ?? type.typeName ?? '') as string,
          SequenceNo: (type.sequenceNo ?? type.SequenceNo ?? 0) as number,
          IsActive: (typeof type.isActive !== 'undefined' ? type.isActive : (typeof type.IsActive !== 'undefined' ? type.IsActive : true)) as boolean,
        };
      });
    }

    // Tap sizes might return array directly or paginated response
    if (tapSizesRes.status === 'fulfilled') {
      const tsVal = tapSizesRes.value;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rawSizes = (Array.isArray(tsVal) ? tsVal : (tsVal.items || [])) as any[];
      tapSizes = rawSizes.map(s => ({
        PipeSizeID: s.PipeSizeID ?? s.pipeSizeID,
        DiameterMM: s.DiameterMM ?? s.diameterMM ?? 0,
        Description: s.Description ?? s.sizeName ?? s.description,
        DescriptionEnglish: s.DescriptionEnglish ?? s.descriptionEnglish ?? '',
        SequenceNo: s.SequenceNo ?? s.sequenceNo ?? 0,
        IsActive: s.IsActive ?? s.isActive ?? true,
        CreatedBy: s.CreatedBy ?? 1,
        CreatedDate: s.CreatedDate ?? new Date().toISOString()
      }));
    }

  } catch (_e) {
    console.error("Failed to fetch master data:", _e);
  }

  // Debug: Log the first rate to see its structure
  if (waterRates.length > 0) {
    console.log("Sample waterRate structure:", waterRates[0]);
    console.log("All waterRate keys:", Object.keys(waterRates[0]));
  }

  return (
    <WaterMasterClientPage
      waterRates={waterRates}
      zones={zones}
      wards={wards}
      categories={categories}
      billingCycles={billingCycles}
      connectionTypes={connectionTypes}
      tapSizes={tapSizes}
      feeHeads={feeHeads}
      feeHeadRates={feeHeadRates}
    />
  );
}
