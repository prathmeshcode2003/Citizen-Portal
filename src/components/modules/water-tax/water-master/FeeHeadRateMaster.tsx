import { Drawer } from '@/components/common/Drawer';
import React, { useState, useMemo, Suspense, lazy } from 'react';
import { confirmDeleteToast } from '@/components/common/confirmDeleteToast';
// import useSWR from 'swr'; // Removed
import { feeHeadActions } from '@/app/[locale]/water-master/feeHeadActions';
const Search = lazy(() => import('lucide-react').then(m => ({ default: m.Search })));
const Plus = lazy(() => import('lucide-react').then(m => ({ default: m.Plus })));
const Edit2 = lazy(() => import('lucide-react').then(m => ({ default: m.Edit2 })));
const Trash2 = lazy(() => import('lucide-react').then(m => ({ default: m.Trash2 })));
const CheckCircle2 = lazy(() => import('lucide-react').then(m => ({ default: m.CheckCircle2 })));

const List = lazy(() => import('lucide-react').then(m => ({ default: m.List })));
const TrendingUp = lazy(() => import('lucide-react').then(m => ({ default: m.TrendingUp })));
const IndianRupee = lazy(() => import('lucide-react').then(m => ({ default: m.IndianRupee })));
// const ChevronLeft = lazy(() => import('lucide-react').then(m => ({ default: m.ChevronLeft })));
// const ChevronRight = lazy(() => import('lucide-react').then(m => ({ default: m.ChevronRight })));


import { useMasterData } from '@/hooks/water-master/useMasterData';
import wtisEn from "@/i18n/locales/en/wtis-en.json";
import { FeeHead, FeeHeadRate } from '@/types/waterMaster.types';
import { MasterTable, Column } from "@/components/common/MasterTable";
import { StatusBadge } from "@/components/common/StatusBadge";

interface FeeHeadRateMasterProps {
    initialFeeHeads?: FeeHead[];
    initialFeeHeadRates?: FeeHeadRate[];
}

const NewConnectionBillingMaster = ({
    initialFeeHeads = [],
    initialFeeHeadRates = []
}: FeeHeadRateMasterProps) => {
    const t = wtisEn;

    // Local state for Master Data
    const [feeHeads, setFeeHeads] = useState<FeeHead[]>(initialFeeHeads);
    const [feeHeadRates, setFeeHeadRates] = useState<FeeHeadRate[]>(initialFeeHeadRates);
    const [searchQuery, setSearchQuery] = useState('');
    const [loadingRates, setLoadingRates] = useState(false);

    // Modal state for Fee Heads
    const [modalFeeHeads, setModalFeeHeads] = useState<FeeHead[]>([]);
    const [feeHeadModalMode, setFeeHeadModalMode] = useState<'add' | 'edit'>('add');
    const [feeHeadModalLoading, setFeeHeadModalLoading] = useState(false);
    const [feeHeadModalError, setFeeHeadModalError] = useState('');

    const [currentRatePage, setCurrentRatePage] = useState(1);
    const rateEntriesPerPage = 10;
    const {
        categories,
        connectionTypes,
        tapSizes,
    } = useMasterData();

    const rateColumns: Column<FeeHeadRate>[] = useMemo(() => [
        {
            key: 'srNo',
            label: t.srNo,
            render: (_, __, index) => (currentRatePage - 1) * rateEntriesPerPage + index + 1,
            headerClassName: "text-center w-16",
            cellClassName: "text-center",
        },

        {
            key: 'feeHeadDescription',
            cellClassName: "text-center",
            headerClassName: "text-center",
            label: t.feeHeadName,
            render: (_, row) => {
                const feeHead = feeHeads.find(fh => fh.feeHeadID === row.feeHeadID);
                return feeHead ? feeHead.description : row.feeHeadDescription || '-';
            }
        },
        {
            key: 'sequenceNo',
            label: 'Seq No',
            headerClassName: "text-center",
            cellClassName: "text-center",
            render: (_, row) => {
                // Use the rate's own sequenceNo, not the fee head's
                return (row as any).sequenceNo ?? (row as any).SequenceNo ?? '-';
            }
        },
        {
            key: 'pipeSizeDescription',
            label: t.diameterMM,
            cellClassName: "text-center",
            headerClassName: "text-center",
            render: (_, row) => {
                const size = tapSizes.find(s => s.PipeSizeID === row.pipeSizeID);
                return size ? size.DiameterMM : row.pipeSizeDescription || '-';
            }
        },
        {
            key: 'connectionCategoryDescription',
            label: t.categoryName,
            cellClassName: "text-center",
            headerClassName: "text-center",
            render: (_, row) => {
                const cat = categories.find(c => c.ConnectionCategoryID === row.connectionCategoryID);
                return cat ? cat.Description : row.connectionCategoryDescription || '-';
            }
        },
        {
            key: 'connectionTypeDescription',
            label: t.typeName,
            cellClassName: "text-center",
            headerClassName: "text-center",
            render: (_, row) => {
                const type = connectionTypes.find(t => t.ConnectionTypeID === row.connectionTypeID);
                return type ? type.Description : row.connectionTypeDescription || '-';
            }
        },
        {
            key: 'rateAmount',
            label: t.rateAmount.replace('{currency}', t.currencySymbol),
            cellClassName: "text-center",
            headerClassName: "text-center"
        },
        {
            key: 'effectiveFromDate',
            label: t.effectiveFrom,
            cellClassName: "text-center",
            headerClassName: "text-center",
            render: (val) => val ? new Date(val as string).toLocaleDateString() : '-'
        },
        {
            key: 'effectiveToDate',
            label: t.effectiveTo,
            cellClassName: "text-center",
            headerClassName: "text-center",
            render: (val) => val ? new Date(val as string).toLocaleDateString() : '-'
        },
        { key: 'remark', label: t.description },
        {
            key: 'isActive',
            label: t.status,
            headerClassName: "text-center",
            cellClassName: "text-center",
            render: (val) => <StatusBadge value={val ? "Active" : "Inactive"} />
        },
    ], [t, feeHeads, currentRatePage, rateEntriesPerPage, categories, connectionTypes, tapSizes]);

    const paginatedRates = useMemo(() => {
        const start = (currentRatePage - 1) * rateEntriesPerPage;
        return feeHeadRates.slice(start, start + rateEntriesPerPage);
    }, [currentRatePage, feeHeadRates, rateEntriesPerPage]);

    // Filtered and paginated data
    // Filtered and paginated data removed since we are using client-side pagination in the table directly or not using it yet properly for feeHeads?
    // The previous implementation used modalFeeHeads which is just all feeHeads.
    // Keeping only what's used.

    // Statistics
    const stats = {
        totalFeeHeads: feeHeads.length,
        activeFeeHeads: feeHeads.filter(f => f.isActive).length,
        totalRates: feeHeadRates.length,
        activeRates: feeHeadRates.filter(r => r.IsActive).length,
    };

    // Modal state
    const [showFeeHeadModal, setShowFeeHeadModal] = useState(false);
    const [showRateModal, setShowRateModal] = useState(false);

    interface FeeHeadFormState {
        feeHeadID: number | null;
        sequenceNo: string;
        isActive: boolean;
        description: string;
    }

    // Fee Head Modal form state
    const [feeHeadForm, setFeeHeadForm] = useState<FeeHeadFormState>({
        feeHeadID: null,
        sequenceNo: '',
        isActive: true,
        description: '',
    });

    // Handle Add/Update Fee Head
    const handleAddOrUpdateFeeHead = async () => {
        setFeeHeadModalLoading(true);
        setFeeHeadModalError('');
        try {
            if (feeHeadModalMode === 'add') {
                const payload = {
                    sequenceNo: Number(feeHeadForm.sequenceNo),
                    isActive: feeHeadForm.isActive,
                    description: feeHeadForm.description,
                };
                await feeHeadActions.createFeeHead(payload);
            } else if (feeHeadModalMode === 'edit' && feeHeadForm.feeHeadID) {
                const payload = {
                    sequenceNo: Number(feeHeadForm.sequenceNo),
                    isActive: feeHeadForm.isActive,
                    description: feeHeadForm.description,
                };
                await feeHeadActions.updateFeeHead(feeHeadForm.feeHeadID, payload);
            }
            // Refresh list
            const data = await feeHeadActions.fetchFeeHeads();
            setModalFeeHeads((data as { items?: FeeHead[] }).items || []);
            setFeeHeadForm({ feeHeadID: null, sequenceNo: '', isActive: true, description: '' });
            setFeeHeadModalMode('add');
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Error saving Fee Head';
            setFeeHeadModalError(errorMessage);
        }
        setFeeHeadModalLoading(false);
    };

    React.useEffect(() => {
        if (showFeeHeadModal) {
            setModalFeeHeads(feeHeads);
        }
    }, [showFeeHeadModal, feeHeads]);
    // Handle Edit
    const handleEditFeeHead = (fh: FeeHead) => {
        setFeeHeadForm({
            feeHeadID: fh.feeHeadID,
            sequenceNo: fh.sequenceNo?.toString() || '',
            isActive: fh.isActive,
            description: fh.description,
        });
        setFeeHeadModalMode('edit');
        setFeeHeadModalError('');
    };

    // Handle Delete (toast-based confirm, single definition)
    const handleDeleteFeeHead = (id: number) => {
        confirmDeleteToast(async () => {
            setFeeHeadModalLoading(true);
            try {
                await feeHeadActions.deleteFeeHead(id);
                const data = await feeHeadActions.fetchFeeHeads();
                setModalFeeHeads((data as { items?: FeeHead[] }).items || []);
            } catch (err: unknown) {
                const errorMessage = err instanceof Error ? err.message : 'Error deleting Fee Head';
                setFeeHeadModalError(errorMessage);
            }
            setFeeHeadModalLoading(false);
        });
    };
    const handleDeleteRate = (id: number) => {
        confirmDeleteToast(async () => {
            setRateModalLoading(true);
            try {
                await feeHeadActions.deleteFeeHeadRate(id);
                const data = await feeHeadActions.fetchFeeHeadRates();
                setModalFeeHeadRates((data as { items?: FeeHeadRate[] }).items || []);
            } catch (err: unknown) {
                const errorMessage = err instanceof Error ? err.message : 'Error deleting Fee Rate';
                setRateModalError(errorMessage);
            }
            setRateModalLoading(false);
        });
    };

    // Fee Rate Modal CRUD state
    interface RateFormState {
        feeHead: string;
        category: string;
        connectionType: string;
        pipeSize: string;
        rateAmount: number;
        effectiveFrom: string;
        effectiveTo: string;
        feeHeadRateID: number | null;
        isActive: boolean;
        remark: string;
        sequenceNo: string;
    }

    const [rateForm, setRateForm] = useState<RateFormState>({
        feeHead: '',
        category: '',
        connectionType: '',
        pipeSize: '',
        rateAmount: 0,
        effectiveFrom: '',
        effectiveTo: '',
        feeHeadRateID: null,
        isActive: true,
        remark: '',
        sequenceNo: '',
    });
    const [rateModalMode, setRateModalMode] = useState<'add' | 'edit'>('add');
    const [rateModalLoading, setRateModalLoading] = useState(false);
    const [rateModalError, setRateModalError] = useState('');
    const [modalFeeHeadRates, setModalFeeHeadRates] = useState<FeeHeadRate[]>([]);

    // Sync modalFeeHeadRates with feeHeadRates when modal opens
    React.useEffect(() => {
        if (showRateModal) setModalFeeHeadRates(feeHeadRates);
        // Only run when modal is opened
    }, [showRateModal, feeHeadRates]);

    // Reset form when opening modal in add mode
    const openAddRateModal = () => {
        setRateForm({
            feeHead: '',
            category: '',
            connectionType: '',
            pipeSize: '',
            rateAmount: 0,
            effectiveFrom: '',
            effectiveTo: '',
            feeHeadRateID: null,
            isActive: true,
            remark: '',
            sequenceNo: '',
        });
        setRateModalMode('add');
        setShowRateModal(true);
        setRateModalError('');
    };

    // Add or Update Fee Rate
    const handleAddOrUpdateRate = async () => {
        setRateModalLoading(true);
        setRateModalError('');
        try {
            if (rateModalMode === 'add') {
                const selectedFH = feeHeads.find(fh => fh.feeHeadID === Number(rateForm.feeHead));
                const payload = {
                    feeHeadID: Number(rateForm.feeHead),
                    connectionCategoryID: Number(rateForm.category),
                    connectionTypeID: Number(rateForm.connectionType),
                    pipeSizeID: Number(rateForm.pipeSize),
                    rateAmount: rateForm.rateAmount,
                    effectiveFromDate: rateForm.effectiveFrom,
                    effectiveToDate: rateForm.effectiveTo,
                    isActive: rateForm.isActive,
                    remark: rateForm.remark || selectedFH?.feeHeadCode?.toString() || selectedFH?.sequenceNo?.toString() || '',
                    sequenceNo: Number(rateForm.sequenceNo),
                    createdBy: 0,
                };
                await feeHeadActions.createFeeHeadRate(payload);
            } else if (rateModalMode === 'edit' && rateForm.feeHeadRateID) {
                const selectedFH = feeHeads.find(fh => fh.feeHeadID === Number(rateForm.feeHead));
                const payload = {
                    feeHeadID: Number(rateForm.feeHead),
                    connectionCategoryID: Number(rateForm.category),
                    connectionTypeID: Number(rateForm.connectionType),
                    pipeSizeID: Number(rateForm.pipeSize),
                    rateAmount: rateForm.rateAmount,
                    effectiveFromDate: rateForm.effectiveFrom,
                    effectiveToDate: rateForm.effectiveTo,
                    isActive: rateForm.isActive,
                    remark: rateForm.remark || selectedFH?.feeHeadCode?.toString() || selectedFH?.sequenceNo?.toString() || '',
                    sequenceNo: Number(rateForm.sequenceNo),
                    createdBy: 0,
                };
                await feeHeadActions.updateFeeHeadRate(rateForm.feeHeadRateID, payload);
            }
            // Refresh list
            const data = await feeHeadActions.fetchFeeHeadRates();
            setModalFeeHeadRates((data as { items?: FeeHeadRate[] }).items || []);
            setRateForm({
                feeHead: '',
                category: '',
                connectionType: '',
                pipeSize: '15mm',
                rateAmount: 0,
                effectiveFrom: '',
                effectiveTo: '',
                feeHeadRateID: null,
                isActive: true,
                remark: '',
                sequenceNo: '',
            });
            setRateModalMode('add');
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Error saving Fee Rate';
            setRateModalError(errorMessage);
        }
        setRateModalLoading(false);
    };

    // Edit Fee Rate
    const handleEditRate = (rate: FeeHeadRate) => {
        setRateForm({
            feeHead: rate.feeHeadID?.toString() || '',
            category: rate.connectionCategoryID?.toString() || '',
            connectionType: rate.connectionTypeID?.toString() || '',
            pipeSize: rate.pipeSizeID?.toString() || '',
            rateAmount: rate.rateAmount || 0,
            effectiveFrom: rate.effectiveFromDate ? rate.effectiveFromDate.slice(0, 10) : '',
            effectiveTo: rate.effectiveToDate ? rate.effectiveToDate.slice(0, 10) : '',
            feeHeadRateID: rate.feeHeadRateID,
            isActive: rate.isActive !== undefined ? rate.isActive : true,
            remark: rate.remark || '',
            sequenceNo: rate.sequenceNo?.toString() || '',
        });
        setRateModalMode('edit');
        setRateModalError('');
    };

    return (
        <>
            {/* ConfirmDeleteDialog removed, using toast-based confirm only */}
            <Suspense fallback={<div>Loading...</div>}>
                <div className="space-y-2">
                    {/* Statistics Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5">
                        {/* Total Fee Heads Card */}
                        <div className="bg-white rounded-lg shadow-lg p-2 border-l-4 border-[#005A9C] relative overflow-hidden">
                            <div className="absolute inset-0 bg-blue-50 opacity-60"></div>
                            <div className="relative z-10 text-center">
                                <div className="flex items-center justify-center gap-1 mb-1">
                                    <div className="bg-[#005A9C] p-1 rounded shadow-sm">
                                        <List className="h-3 w-3 text-white" />
                                    </div>
                                    <p className="text-[10px] text-gray-700 font-semibold leading-tight">{t.totalFeeHeads}</p>
                                </div>
                                <p className="text-2xl text-[#005A9C] mb-0 leading-none font-bold">{stats.totalFeeHeads}</p>
                            </div>
                        </div>
                        {/* Active Fee Heads Card */}
                        <div className="bg-white rounded-lg shadow-lg p-2 border-l-4 border-green-500 relative overflow-hidden">
                            <div className="absolute inset-0 bg-green-50 opacity-60"></div>
                            <div className="relative z-10 text-center">
                                <div className="flex items-center justify-center gap-1 mb-1">
                                    <div className="bg-green-500 p-1 rounded shadow-sm">
                                        <CheckCircle2 className="h-3 w-3 text-white" />
                                    </div>
                                    <p className="text-[10px] text-gray-700 font-semibold leading-tight">{t.activeFeeHeads}</p>
                                </div>
                                <p className="text-2xl text-green-600 mb-0 leading-none font-bold">{stats.activeFeeHeads}</p>
                            </div>
                        </div>
                        {/* Total Rates Card */}
                        <div className="bg-white rounded-lg shadow-lg p-2 border-l-4 border-orange-500 relative overflow-hidden">
                            <div className="absolute inset-0 bg-orange-50 opacity-60"></div>
                            <div className="relative z-10 text-center">
                                <div className="flex items-center justify-center gap-1 mb-1">
                                    <div className="bg-orange-500 p-1 rounded shadow-sm">
                                        <TrendingUp className="h-3 w-3 text-white" />
                                    </div>
                                    <p className="text-[10px] text-gray-700 font-semibold leading-tight">{t.totalRates}</p>
                                </div>
                                <p className="text-2xl text-orange-600 mb-0 leading-none font-bold">{stats.totalRates}</p>
                            </div>
                        </div>
                        {/* Active Rates Card */}
                        <div className="bg-white rounded-lg shadow-lg p-2 border-l-4 border-purple-500 relative overflow-hidden">
                            <div className="absolute inset-0 bg-purple-50 opacity-60"></div>
                            <div className="relative z-10 text-center">
                                <div className="flex items-center justify-center gap-1 mb-1">
                                    <div className="bg-purple-500 p-1 rounded shadow-sm">
                                        <IndianRupee className="h-3 w-3 text-white" />
                                    </div>
                                    <p className="text-[10px] text-gray-700 font-semibold leading-tight">{t.activeRates}</p>
                                </div>
                                <p className="text-2xl text-purple-600 mb-0 leading-none font-bold">{stats.activeRates}</p>
                            </div>
                        </div>
                    </div>
                    {/* Action Bar */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2">
                        <div className="flex flex-col lg:flex-row gap-2">
                            {/* Search */}
                            <div className="flex-1">
                                <div className="relative">
                                    <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder={t.searchFeeHeadPlaceholder}
                                        value={searchQuery}
                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                                        className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                                    />
                                </div>
                            </div>
                            {/* Add Buttons */}
                            <div className="flex gap-2">
                                <button
                                    className="bg-[#005A9C] text-white px-4 py-2 rounded-lg hover:bg-[#004578] transition-colors flex items-center gap-2 justify-center whitespace-nowrap text-sm"
                                    onClick={() => setShowFeeHeadModal(true)}
                                >
                                    <Plus className="h-4 w-4" /> {t.addFeeHead}
                                </button>
                                <button
                                    className="bg-[#005A9C] text-white px-4 py-2 rounded-lg hover:bg-[#004578] transition-colors flex items-center gap-2 justify-center whitespace-nowrap text-sm"
                                    onClick={openAddRateModal}
                                >
                                    <Plus className="h-4 w-4" /> {t.addRates}
                                </button>
                            </div>
                            {/* Fee Head Modal */}
                            <Drawer
                                open={showFeeHeadModal}
                                onClose={() => setShowFeeHeadModal(false)}
                                title={
                                    <div className="flex items-center gap-3">
                                        <div className="bg-[#005A9C] p-2 rounded-lg">
                                            <Plus className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold text-gray-900">{t.manageFeeHead}</h2>
                                            <p className="text-sm text-gray-500">{t.manageFeeHeadDesc}</p>
                                        </div>
                                    </div>
                                }
                                width="md"
                                footer={
                                    <button
                                        onClick={() => setShowFeeHeadModal(false)}
                                        className="px-6 py-2.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700 font-medium"
                                    >
                                        {t.close}
                                    </button>
                                }
                            >
                                <div className="p-6 space-y-4">
                                    {/* All fields in a single row */}
                                    <div className="grid grid-cols-12 gap-6 items-end">
                                        {/* Fee Head Code / Sequence No */}
                                        <div className="col-span-4">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">{t.description}</label>
                                            <input
                                                type="text"
                                                value={feeHeadForm.description}
                                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFeeHeadForm(f => ({ ...f, description: e.target.value }))}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                                placeholder={t.enterDescription}
                                            />
                                        </div>
                                        <div className="col-span-3">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Sequence No</label>
                                            <input
                                                type="number"
                                                value={feeHeadForm.sequenceNo}
                                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFeeHeadForm(f => ({ ...f, sequenceNo: e.target.value }))}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                                placeholder="Enter Sequence No"
                                            />
                                        </div>
                                        {/* Status */}
                                        <div className="col-span-3">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">{t.status}</label>
                                            <div className="flex items-center h-12">
                                                <button
                                                    type="button"
                                                    onClick={() => setFeeHeadForm(f => ({ ...f, isActive: !f.isActive }))}
                                                    className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${feeHeadForm.isActive ? "bg-green-500" : "bg-gray-300"}`}
                                                >
                                                    <span
                                                        className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${feeHeadForm.isActive ? "translate-x-6" : "translate-x-1"}`}
                                                    />
                                                </button>
                                                <span className={`ml-3 text-sm font-medium ${feeHeadForm.isActive ? "text-green-700" : "text-gray-600"}`}>{feeHeadForm.isActive ? t.active : t.inactive}</span>
                                            </div>
                                        </div>
                                        {/* Description */}

                                        {/* Add Fee Head Button */}
                                        <div className="col-span-2">
                                            <button
                                                className="w-full bg-[#005A9C] text-white py-3 rounded-xl hover:bg-[#004578] transition-colors flex items-center justify-center gap-2 font-medium shadow-lg shadow-blue-100"
                                                onClick={handleAddOrUpdateFeeHead}
                                                disabled={feeHeadModalLoading}
                                            >
                                                <Plus className="h-5 w-5" />
                                                {feeHeadModalMode === 'add' ? t.add : t.updateFeeHead}
                                            </button>
                                        </div>
                                    </div>
                                    {feeHeadModalError && <div className="text-red-500 text-sm mb-2 bg-red-50 p-3 rounded-lg border border-red-100">{feeHeadModalError}</div>}
                                    {/* Existing Fee Heads Table */}
                                    <div className="mt-8">
                                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                            {t.existingFeeHeads}
                                            <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">{modalFeeHeads.length}</span>
                                        </h3>
                                        <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
                                            <table className="w-full text-sm">
                                                <thead className="bg-gray-50 text-gray-700 font-semibold border-b border-gray-200">
                                                    <tr>
                                                        <th className="px-4 py-3 text-left">{t.srNo}</th>
                                                        <th className="px-4 py-3 text-left">{t.description}</th>
                                                        <th className="px-4 py-3 text-left">Sequence No</th>
                                                        <th className="px-4 py-3 text-left">{t.status}</th>
                                                        <th className="px-4 py-3 text-center">{t.actions}</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-100 bg-white">
                                                    {modalFeeHeads.map((rate, idx) => {
                                                        const feeHead = feeHeads.find(fh => fh.feeHeadID === rate.feeHeadID);
                                                        return (
                                                            <tr key={rate.feeHeadID || idx} className="hover:bg-gray-50 from-gray-50 to-white transition-colors">
                                                                <td className="px-4 py-3 text-gray-600">{idx + 1}</td>
                                                                <td key={feeHead?.feeHeadID} className="px-4 py-3 font-medium text-gray-900">{rate.description}</td>
                                                                <td className="px-4 py-3 text-gray-900">{rate.sequenceNo || '-'}</td>


                                                                <td className="px-4 py-3">
                                                                    {rate.isActive ?
                                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-100">
                                                                            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                                                                            {t.active}
                                                                        </span>
                                                                        :
                                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-100">
                                                                            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                                                            {t.inactive}
                                                                        </span>
                                                                    }
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    <div className="flex gap-1 justify-center">
                                                                        <button title="Edit" onClick={() => handleEditFeeHead(rate)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Edit2 className="w-4 h-4" /></button>
                                                                        <button title="Delete" onClick={() => handleDeleteFeeHead(rate.feeHeadID)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        )
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </Drawer>

                            {/* Fee Rate Modal */}
                            <Drawer
                                open={showRateModal}
                                onClose={() => setShowRateModal(false)}
                                title={
                                    <div className="flex items-center gap-3">
                                        <div className="bg-[#005A9C] p-2 rounded-lg">
                                            <Plus className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold text-gray-900">{t.manageFeeRates}</h2>
                                            <p className="text-sm text-gray-500">{t.manageFeeRatesDesc}</p>
                                        </div>
                                    </div>
                                }
                                width="lg"
                                footer={
                                    <button
                                        onClick={() => setShowRateModal(false)}
                                        className="px-6 py-2.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700 font-medium"
                                    >
                                        {t.close}
                                    </button>
                                }
                            >
                                <div className="p-6 space-y-6">
                                    <div className="grid grid-cols-3 gap-6">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">{t.selectFeeHead}</label>
                                            <select
                                                value={rateForm.feeHead}
                                                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setRateForm(f => ({ ...f, feeHead: e.target.value }))}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                            >
                                                <option value="">{t.selectFeeHead}</option>
                                                {feeHeads.filter(f => f.isActive).map(fh => (
                                                    <option key={fh.feeHeadID} value={fh.feeHeadID}>{fh.sequenceNo} - {fh.description}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">{t.category}</label>
                                            <select
                                                value={rateForm.category}
                                                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setRateForm(f => ({ ...f, category: e.target.value }))}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                            >
                                                <option value="">{t.selectCategory}</option>
                                                {categories.map(cat => (
                                                    <option key={cat.ConnectionCategoryID} value={cat.ConnectionCategoryID}>{cat.Description}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">{t.connectionType}</label>
                                            <select
                                                value={rateForm.connectionType}
                                                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setRateForm(f => ({ ...f, connectionType: e.target.value }))}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                            >
                                                <option value="">{t.selectType}</option>
                                                {connectionTypes.map(cat => (
                                                    <option key={cat.ConnectionTypeID} value={cat.ConnectionTypeID}>{cat.Description}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-12 gap-6 items-end">
                                        <div className="col-span-2">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">{t.tapSize}</label>
                                            <select
                                                value={rateForm.pipeSize}
                                                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setRateForm(f => ({ ...f, pipeSize: e.target.value }))}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                            >
                                                <option value="">{t.selectSize}</option>
                                                {tapSizes.map(size => (
                                                    <option key={size.PipeSizeID} value={size.PipeSizeID}>{size.Description || size.DiameterMM}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">{t.rateAmount.replace('{currency}', t.currencySymbol)}</label>
                                            <input
                                                type="number"
                                                value={rateForm.rateAmount}
                                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRateForm(f => ({ ...f, rateAmount: parseFloat(e.target.value) || 0 }))}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                                placeholder="0"
                                                min="0"
                                            />
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Sequence No</label>
                                            <input
                                                type="number"
                                                value={rateForm.sequenceNo}
                                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRateForm(f => ({ ...f, sequenceNo: e.target.value }))}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                                placeholder="0"
                                                min="0"
                                            />
                                        </div>
                                        <div className="col-span-3">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">{t.effectiveFrom}</label>
                                            <input
                                                type="date"
                                                value={rateForm.effectiveFrom}
                                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRateForm(f => ({ ...f, effectiveFrom: e.target.value }))}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                            />
                                        </div>
                                        <div className="col-span-3">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">{t.effectiveTo}</label>
                                            <input
                                                type="date"
                                                value={rateForm.effectiveTo}
                                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRateForm(f => ({ ...f, effectiveTo: e.target.value }))}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                            />
                                        </div>
                                        <div className="col-span-2 flex gap-2">
                                            <button
                                                className="w-full bg-[#005A9C] text-white py-3 rounded-xl hover:bg-[#004578] transition-colors flex items-center justify-center gap-2 font-medium shadow-lg shadow-blue-100"
                                                onClick={handleAddOrUpdateRate}
                                                disabled={rateModalLoading}
                                            >
                                                <Plus className="h-5 w-5" />
                                                {rateModalMode === 'add' ? t.add : t.update}
                                            </button>
                                            {rateModalMode === 'edit' && (
                                                <button
                                                    className="w-full bg-gray-100 text-gray-700 py-3 rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2 font-medium"
                                                    onClick={openAddRateModal}
                                                    disabled={rateModalLoading}
                                                >
                                                    {t.cancel}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    {rateModalError && <div className="text-red-500 text-sm mb-2 bg-red-50 p-3 rounded-lg border border-red-100">{rateModalError}</div>}
                                    {/* Existing Fee Rates Table */}
                                    <div className="mt-8">
                                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                            {t.existingFeeRates}
                                            <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">{modalFeeHeadRates.length}</span>
                                        </h3>
                                        <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
                                            <table className="w-full text-sm">
                                                <thead className="bg-gray-50 text-gray-700 font-semibold border-b border-gray-200">
                                                    <tr>
                                                        <th className="px-4 py-3 text-center">{t.srNo}</th>
                                                        <th className="px-4 py-3 text-center">Sequence No</th>
                                                        <th className="px-4 py-3 text-center">{t.feeHeadName}</th>
                                                        <th className="px-4 py-3 text-center">{t.diameterMM}</th>
                                                        <th className="px-4 py-3 text-center">{t.categoryName}</th>
                                                        <th className="px-4 py-3 text-center">{t.typeName}</th>
                                                        <th className="px-4 py-3 text-center">{t.rateAmount.replace('{currency}', t.currencySymbol)}</th>
                                                        <th className="px-4 py-3 text-center">{t.effectiveFrom}</th>
                                                        <th className="px-4 py-3 text-center">{t.effectiveTo}</th>
                                                        <th className="px-4 py-3 text-center">{t.description}</th>
                                                        <th className="px-4 py-3 text-center">{t.status}</th>
                                                        <th className="px-4 py-3 text-center">{t.actions}</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-100 bg-white">
                                                    {modalFeeHeadRates.map((rate, idx) => {
                                                        const feeHead = feeHeads.find(fh => fh.feeHeadID === rate.feeHeadID);
                                                        return (
                                                            <tr key={rate.feeHeadRateID || idx} className="hover:bg-gray-50 transition-colors">
                                                                <td className="px-4 py-3 text-gray-600  text-center">{idx + 1}</td>
                                                                <td className="px-4 py-3 text-gray-900 font-medium text-center">{feeHead?.sequenceNo || '-'}</td>
                                                                <td className="px-4 py-3 text-gray-600 text-center">{feeHead?.description || rate.feeHeadDescription || '-'}</td>
                                                                <td className="px-4 py-3 text-gray-600 text-center">{tapSizes.find(s => s.PipeSizeID === rate.pipeSizeID)?.DiameterMM || rate.pipeSizeDescription || '-'}</td>
                                                                <td className="px-4 py-3 text-gray-600 text-center">{categories.find(c => c.ConnectionCategoryID === rate.connectionCategoryID)?.Description || rate.connectionCategoryDescription || '-'}</td>
                                                                <td className="px-4 py-3 text-gray-600 text-center">{connectionTypes.find(t => t.ConnectionTypeID === rate.connectionTypeID)?.Description || rate.connectionTypeDescription || '-'}</td>
                                                                <td className="px-4 py-3 text-gray-600 text-center">{rate.rateAmount || '-'}</td>
                                                                <td className="px-4 py-3 text-gray-600 text-center">{rate.effectiveFromDate ? new Date(rate.effectiveFromDate).toLocaleDateString() : '-'}</td>
                                                                <td className="px-4 py-3 text-gray-600 text-center">{rate.effectiveToDate ? new Date(rate.effectiveToDate).toLocaleDateString() : '-'}</td>
                                                                <td className="px-4 py-3 text-gray-600 text-center">{rate.remark || '-'}</td>
                                                                <td className="px-4 py-3 text-center">
                                                                    {rate.isActive ?
                                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-100">
                                                                            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                                                                            {t.active}
                                                                        </span>
                                                                        :
                                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-100">
                                                                            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                                                            {t.inactive}
                                                                        </span>
                                                                    }
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    <div className="flex gap-1 justify-center">
                                                                        <button title="Edit" onClick={() => handleEditRate(rate)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Edit2 className="w-4 h-4" /></button>
                                                                        <button title="Delete" onClick={() => handleDeleteRate(rate.feeHeadRateID)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        )
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </Drawer>
                        </div>
                    </div>

                    {/* Table: Fee Head Rate Master (with new header) */}
                    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden mt-6">
                        <MasterTable
                            columns={rateColumns}
                            data={paginatedRates}
                            loading={loadingRates}
                            pageNumber={currentRatePage}
                            pageSize={rateEntriesPerPage}
                            totalCount={feeHeadRates.length}
                            totalPages={Math.ceil(feeHeadRates.length / rateEntriesPerPage)}
                            onPageChange={setCurrentRatePage}
                            onEdit={handleEditRate}
                            onDelete={(row) => handleDeleteRate((row as FeeHeadRate).feeHeadRateID!)}
                            getRowKey={(row) => (row as FeeHeadRate).feeHeadRateID || Math.random()}
                            //actionLabel=""
                            emptyText="No rates found"
                        />
                    </div>
                </div>
            </Suspense>
        </>
    );
};

export default NewConnectionBillingMaster;