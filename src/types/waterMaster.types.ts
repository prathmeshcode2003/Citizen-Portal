// Types/interfaces for WTISManagement and related water master entities

export type Language = "en" | "hi" | "mr";





export interface BackendRate {
  [key: string]: unknown;
}


export interface Category {
  ConnectionCategoryID: number;
  Description: string;

  SequenceNo: number;
  IsActive: boolean;
  [key: string]: unknown;
}

export interface AddCategoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  newDescription: string;
  setNewDescription: (v: string) => void;
  newDescriptionEnglish: string;
  setNewDescriptionEnglish: (v: string) => void;
  newSequenceNo: string;
  setNewSequenceNo: (v: string) => void;
  newStatus: boolean;
  setNewStatus: (v: boolean) => void;
  addCategory: (desc: string, descEng: string, seqNo: number, isActive: boolean) => Promise<void>;
  updateCategory: (id: number, data: { Description: string; DescriptionEnglish: string; SequenceNo: number; IsActive: boolean; UpdatedBy: number }) => Promise<void>;
  refreshAll?: () => Promise<void>;
  categories: Category[];

  toast: {
    error: (msg: string) => void;
    success: (msg: string) => void;
  };
  onRequestDelete: (id: number) => void;
  locale?: Language;
}

export interface Size {
  PipeSizeID: number;
  DiameterMM: number;
  Description: string;

  SequenceNo: number;
  IsActive: boolean;
  CreatedBy: number;
  CreatedDate: string;
  UpdatedBy?: number;
  UpdatedDate?: string;
  [key: string]: unknown;
}

export interface AddSizeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  newSizeName: string;
  setNewSizeName: (v: string) => void;
  newDiameter: string;
  setNewDiameter: (v: string) => void;
  newStatus: boolean;
  setNewStatus: (v: boolean) => void;
  handleAddSize: () => void;
  tapSizes: Size[];
  sizeSearch: string;
  onRequestDelete: (id: number) => void;
  locale?: Language;
}

export interface ConnectionType {
  ConnectionTypeID: number;
  Description: string;

  SequenceNo: number;
  IsActive: boolean;
  [key: string]: unknown;
}

export interface AddTypeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  typeSearch: string;
  connectionTypes: ConnectionType[];

  onRequestDelete: (id: number) => void;
  locale?: Language;
}

export interface Zone {
  // Frontend/Old aliases
  ZoneID: number;

  // Backend AreaMaster columns
  AreaID?: number;
  AreaCode?: string;
  Description: string;
  DescriptionEnglish?: string; // Mapped to AreaCode usually, or keep if separate
  SequenceNo: number;
  IsActive: boolean;
  CreatedBy?: number;
  CreatedDate?: string;
  UpdatedBy?: number;
  UpdatedDate?: string;
  [key: string]: unknown;
}

export interface AddZoneModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  newDescription: string;
  setNewDescription: (v: string) => void;
  newAreaCode: string;
  setNewAreaCode: (v: string) => void;
  newSequenceNo: string;
  setNewSequenceNo: (v: string) => void;
  newZoneActive: boolean;
  setNewZoneActive: (v: boolean) => void;
  handleAddZone: () => void;
  zones: Zone[];
  editingZoneId: number | null;

  editingDescription: string;
  setEditingDescription: (v: string) => void;
  editingAreaCode: string;
  setEditingAreaCode: (v: string) => void;
  editingSequenceNo: string;
  setEditingSequenceNo: (v: string) => void;

  handleEditZone: (zone: Zone) => void;
  handleSaveEditZone: () => void;
  handleCancelEditZone: () => void;
  onRequestDelete: (id: number) => void;
  locale?: Language;
}


export interface ZoneMaster {
  ZoneID: number;
  Description: string;

}
// Duplicate CategoryMaster removed




export interface BillingCycleMasterProps {
  language: Language;
}






export interface TapSize {
  PipeSizeID: number;
  Description: string;
  DiameterMM?: number;
  SequenceNo?: number;
  IsActive?: boolean;
}

export interface WTISManagementProps {
  language: Language;
  waterRates: WaterRate[];
  zones: Zone[];
  wards?: Ward[];
  categories: Category[];
  billingCycles: unknown[]; // Keep unknown if no type available yet, or create BillingCycle type
  connectionTypes: ConnectionType[];
  tapSizes: Size[];
  feeHeads: FeeHead[];
  feeHeadRates: FeeHeadRate[];
}

export interface AddWardModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedZoneID: string;
  setSelectedZoneID: (id: string) => void;
  newDescription: string;
  setNewDescription: (desc: string) => void;
  newSubAreaCode: string;
  setNewSubAreaCode: (code: string) => void;
  newSequenceNo: string;
  setNewSequenceNo: (seq: string) => void;
  newWardActive: boolean;
  setNewWardActive: (active: boolean) => void;
  handleAddWard: () => void;
  zones: Zone[];
  wards: Ward[];
  wardSearch: string;
  editingWardId: number | null;
  setEditingWardId: (id: number | null) => void;
  editingWardValue: string;
  setEditingWardValue: (value: string) => void;
  editingSubAreaCode: string;
  setEditingSubAreaCode: (value: string) => void;
  editingWardSequenceNo: string;
  setEditingWardSequenceNo: (value: string) => void;
  editingWardActive: boolean;
  setEditingWardActive: (value: boolean) => void;
  handleSaveEditWard: () => void;
  handleCancelEditWard: () => void;
  onRequestDelete: (id: number) => void;
  setShowAddWardModal: (open: boolean) => void;
  locale?: Language;
}

export interface Ward {
  // Frontend/Old aliases
  wardID: number;

  // Backend SubAreaMaster columns
  SubAreaID?: number;
  AreaID: number;
  SubAreaCode?: string;
  description: string;
  descriptionEnglish?: string; // Mapped to SubAreaCode usually
  zoneID: number; // Keep for compatibility if needed, but AreaID is main
  sequenceNo: number;
  isActive: boolean;
  createdBy: number;
  createdDate: string;
  updatedBy?: number;
  updatedDate?: string;
  [key: string]: unknown;
}



export interface ApiResponse<T> {
  success: boolean;
  message: string;
  items?: T;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

// Backend Rate structure (matches API)
export interface BackendRate {
  rateID: number;
  zoneID: number;
  zoneName: string;
  zoneCode: string;
  wardID: number;
  wardName: string;
  wardCode: string;
  tapSizeID: number;
  tapSize: string;
  diameterMM: number;
  connectionTypeID: number;
  connectionTypeName: string;
  connectionCategoryID: number;
  categoryName: string;
  minReading: number;
  maxReading: number;
  perLiter: number;
  minimumCharge: number;
  meterOffPenalty: number;
  rate: number;
  year: number;
  zoneDescription?: string;
  wardDescription?: string;
  connectionTypeDescription?: string;
  connectionCategoryDescription?: string;
  pipeSizeDescription?: string;
  remark?: string;
  isActive: boolean;
  createdBy: number;
  createdDate: string;
  updatedBy?: number;
  updatedDate?: string;
  PipeSizeID: number;
  DiameterMM: number;
  Description: string;

  SequenceNo: number;
  IsActive: boolean;
  CreatedBy: number;
  CreatedDate: Date;
  UpdatedBy: string;
  UpdatedDate: Date;
}







export interface ConnectionCategory {
  CategoryID: number;
  CategoryName: string;
  Description?: string;
  isActive: boolean;
  createdBy: number;
  createdDate: string;
  updatedBy?: number;
  updatedDate?: string;
}

export interface PipeSize {
  PipeSizeID: number;
  pipeSizeID: number;
  description: string;
  descriptionEnglish: string;
  Description: string;

  sequenceNo: number;
  SequenceNo: number;
  sizeName: string;
  IsActive: boolean;
  diameterMM: number;
  isActive: boolean;
  createdBy: number;
  createdDate: string;
  updatedBy?: number;
  DiameterMM?: number;
  updatedDate?: string;
}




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
  // UI Properties
  zoneNo?: string;
  wardNo?: string;
  category?: string;
  connectionType?: string;
  tapSize?: string;
  ratePerKL?: number;
  annualFlatRate?: number;
  status?: string;
}

export interface UseRateManagementReturn {
  rates: WaterRate[];
  filteredRates: WaterRate[];
  paginatedRates: WaterRate[];
  stats: {
    total: number;
    meter: number;
    nonMeter: number;
    active: number;
  };
  currentPage: number;
  totalPages: number;
  entriesPerPage: number;
  selectedRows: number[];
  searchQuery: string;
  selectedCategory: string;
  selectedConnectionType: string;
  selectedTapSize: string;
  isLoading: boolean;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  setSelectedConnectionType: (type: string) => void;
  setSelectedTapSize: (size: string) => void;
  setCurrentPage: (page: number | ((prev: number) => number)) => void;
  setEntriesPerPage: (entries: number) => void;
  setSelectedRows: (rows: number[] | ((prev: number[]) => number[])) => void;
  addRate: (rate: Omit<WaterRate, "id">) => Promise<void>;
  updateRate: (id: number, rate: Partial<WaterRate>) => Promise<void>;
  deleteRate: (id: number) => Promise<void>;
  deleteSelectedRates: () => Promise<void>;
  toggleStatus: (id: number) => Promise<void>;
  clearFilters: () => void;
  selectAllOnPage: () => void;
  selectRow: (id: number) => void;
  refreshRates: () => Promise<void>;
  exportToCSV: () => Promise<void>;
}


export interface CategoryObj {
  ConnectionCategoryID: number;
  Description: string;

  SequenceNo: number;
  IsActive: boolean;
  CreatedBy: number;
  CreatedDate: string;
  UpdatedBy?: number;
  UpdatedDate?: string;
  [key: string]: unknown;
}

export interface TypeObj {
  ConnectionTypeID: number;
  Description: string;

  SequenceNo: number;
  IsActive: boolean;
  CreatedBy: number;
  CreatedDate: string;
  UpdatedBy?: number;
  UpdatedDate?: string;
  [key: string]: unknown;
}

export interface TapSizeObj {
  PipeSizeID: number;
  DiameterMM: number;
  Description: string;

  SequenceNo: number;
  IsActive: boolean;
  CreatedBy: number;
  CreatedDate: string;
  UpdatedBy?: number;
  UpdatedDate?: string;
  [key: string]: unknown;
}

export interface UseMasterDataReturn {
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
  updateTapSize: (id: number, data: { Description: string; SequenceNo: number; DiameterMM: number; IsActive: boolean }) => Promise<void>;
  deleteTapSize: (id: number) => Promise<void>;
  addZone: (zoneName: string, sequenceNo: number, isActive: boolean) => Promise<void>;
  deleteZone: (id: number) => Promise<void>;
  addWard: (description: string, ZoneID: number, IsActive: boolean, sequenceNo: number) => Promise<void>;
  editWard: (id: number, description: string, ZoneID: number, sequenceNo: number, IsActive: boolean) => Promise<void>;
  deleteWard: (id: number) => Promise<void>;
  refreshAll: () => Promise<void>;
  editZone: (id: number, zoneName: string, sequenceNo: number, isActive: boolean) => Promise<void>;
}


export interface ConsumerData {
  // 1. Consumer Details
  consumerNo: string;
  oldConsumerNo: string;
  wardNo: string;
  propertyNo: string;
  name: string;
  nameMarathi: string;
  address: string;
  addressMarathi: string;
  mobileNo: string;
  emailID: string;
  propertyImage?: string;

  // 2. Connection Details
  connectionType:
  | "Residential"
  | "Commercial"
  | "Industrial"
  | "Govt";
  connectionCategory: "Meter" | "No-Meter";
  connectionStatus: "Active" | "Inactive";
  connectionYear: string;

  // 3. Meter Details
  meterNo: string;
  meterType: string;
  meterSize: string;
  lastReadingDate: string;
  lastReadingValue: string;
  currentReadingDate: string;
  currentReadingValue: string;
  unitsConsumed: number;
  meterImage?: string;

  // 4. Bill Summary
  previousBillPeriodFrom: string;
  previousBillPeriodTo: string;
  currentBillMonth: string;
  currentBillYear: string;
  previousDueAmount: number;
  currentBillAmount: number;
  interestAmount: number;
  discountAmount: number;
  activeDiscountSchemeName: string;
  discountValidTill: string;
  totalPayableAmount: number;
  lastPaymentDate: string;

  // 5. Reading Details
  readingTakenBy: string;
  readingDate: string;
  readingMethod: "Manual" | "Smart Meter" | "Mobile App";
  remarks: string;

  // Legacy fields
  previousDue: number;
  currentBill: number;
  lateFees: number;
  unitsUsed: number;
  lastReading: string;
  currentReading: string;
}

export interface FeeHead {
  feeHeadID: number;
  sequenceNo?: number; // Replaced feeHeadCode
  feeHeadCode?: string | number;
  description: string;
  isActive: boolean;
  createdBy?: number;
  createdDate?: string;
  updatedBy?: number;
  updatedDate?: string;
  [key: string]: unknown;
}

export interface FeeHeadRate {
  feeHeadRateID: number;
  feeHeadID: number;
  feeHeadDescription?: string;
  connectionCategoryID: number;
  connectionCategoryDescription?: string;
  connectionTypeID: number;
  connectionTypeDescription?: string;
  pipeSizeID: number;
  pipeSizeDescription?: string;
  rateAmount: number;
  effectiveFromDate: string;
  effectiveToDate: string;
  isActive: boolean;
  remark?: string;
  IsActive?: boolean; // Handling case inconsistency if any
  sequenceNo?: number;
}

export interface Column<T> {
  key: keyof T | string;
  label: React.ReactNode;
  headerClassName?: string;
  cellClassName?: string;
  isStatus?: boolean;
  render?: (value: unknown, row: T, index: number) => React.ReactNode;
}

export interface MasterTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  actionLabel?: string;
  getRowKey?: (row: T, index: number) => string | number;
  maxBodyHeightClassName?: string;
  emptyText?: string;
  loadingText?: string;
  containerClassName?: string;
  tableClassName?: string;
  theadClassName?: string;
  rowClassName?: (row: T, index: number) => string;
  headerTitle?: React.ReactNode;
  headerSubtitle?: React.ReactNode;
  headerExtra?: React.ReactNode;
  footerLeftContent?: React.ReactNode;
  footerRightContent?: React.ReactNode;
}