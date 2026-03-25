import React from "react";
import { Drawer } from "@/components/common/Drawer";
import { Input } from "@/components/common/Input";
import { Button } from "@/components/common/Button";
import { Plus } from "lucide-react";
import { ToggleSwitch } from "@/components/common/ToggleSwitch";
import { confirmDeleteToast } from "@/components/common/confirmDeleteToast";
import t from "@/i18n/locales/en/wtis-en.json";
import { Zone } from "@/types/waterMaster.types";
import { MasterTable, Column } from "@/components/common/MasterTable";
import { StatusBadge } from "@/components/common/StatusBadge";


interface AddZoneModalProps {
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
  onRequestDelete: (id: number) => void;
  handleEditZone: (zone: Zone) => void;
  editingZoneId?: number | null;
  isLoading?: boolean;

  editingDescription?: string;
  setEditingDescription?: (v: string) => void;
  editingAreaCode?: string;
  setEditingAreaCode?: (v: string) => void;
  editingSequenceNo?: string;
  setEditingSequenceNo?: (v: string) => void;
  handleSaveEditZone?: () => void;
  handleCancelEditZone?: () => void;
  onEdit: (zone: Zone) => void; // Keep for backward compatibility or alias
}

const AddZoneModal: React.FC<AddZoneModalProps> = ({
  open,
  onOpenChange,
  newDescription,
  setNewDescription,
  newAreaCode,
  setNewAreaCode,
  newSequenceNo,
  setNewSequenceNo,
  newZoneActive,
  setNewZoneActive,
  handleAddZone,
  zones,
  onRequestDelete,
  onEdit,
  editingZoneId,
  isLoading = false,
}) => {
  // Delete handler (revert to toast-based confirm)
  const handleDeleteZoneRow = (id: number) => {
    confirmDeleteToast(async () => {
      await onRequestDelete(id);
    });
  };

  const [currentPage, setCurrentPage] = React.useState(1);
  const entriesPerPage = 10;
  const totalPages = Math.ceil(zones.length / entriesPerPage);

  const columns: Column<Zone>[] = React.useMemo(() => [
    {
      key: 'srNo',
      label: t.sr,
      render: (_, __, index) => (currentPage - 1) * entriesPerPage + index + 1,
      headerClassName: "w-16 text-center",
      cellClassName: "text-center",

    },
    {
      key: 'areaCode',
      label: "Area Code",
      render: (_, row: any) => row.AreaCode ?? row.areaCode ?? '',
      headerClassName: "text-center",
      cellClassName: "text-center",
    },
    {
      key: 'description',
      label: t.description,
      render: (_, row: any) => row.Description ?? row.description ?? '',
      headerClassName: "text-center",
      cellClassName: "text-center",
    },
    {
      key: 'sequenceNo',
      label: t.sequenceNo,
      render: (_, row: any) => row.SequenceNo ?? row.sequenceNo ?? 0,
      headerClassName: "text-center",
      cellClassName: "text-center",
    },
    {
      key: 'isActive',
      label: t.status,
      headerClassName: "text-center",
      cellClassName: "text-center",
      render: (_, row: any) => {
        const isActive = typeof row.IsActive !== 'undefined' ? row.IsActive : (typeof row.isActive !== 'undefined' ? row.isActive : true);
        return <StatusBadge value={isActive ? "Active" : "Inactive"} />;
      }
    },
  ], [currentPage, entriesPerPage]);

  React.useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(1);
  }, [zones.length, totalPages, currentPage]);

  const drawerFooter = (
    <Button
      onClick={() => onOpenChange(false)}
      variant="outline"
      size="md"
      className="h-10 px-6 text-sm border-gray-300 hover:bg-gray-100"
    >
      {t.close}
    </Button>
  );

  const drawerTitle = (
    <div className="flex items-center gap-3">
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-2.5 rounded-xl shadow-lg">
        <Plus className="h-5 w-5 text-white" />
      </div>
      <div>
        <h2 className="text-[#005A9C] text-base sm:text-lg font-semibold">{t.manageZones}</h2>
        <p className="text-xs text-gray-500">{t.manageZonesDesc}</p>
      </div>
    </div>
  );

  return (
    <Drawer
      open={open}
      onClose={() => onOpenChange(false)}
      title={drawerTitle}
      side="right"
      width="md"
      footer={drawerFooter}
    >
      <div className="flex flex-col h-full bg-[#F8FAFF]">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50/30">
          <div className="space-y-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">

              {/* Area Code */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-700">
                  Area Code<span className="text-red-500">*</span>
                </label>
                <Input
                  className="h-10 text-sm border-gray-300"
                  placeholder="Enter Area Code"
                  value={newAreaCode}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setNewAreaCode(e.target.value)
                  }
                  required
                  disabled={isLoading}
                />
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-700">
                  {t.description}<span className="text-red-500">*</span>
                </label>
                <Input
                  className="h-10 text-sm border-gray-300"
                  placeholder={t.description}
                  value={newDescription}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setNewDescription(e.target.value)
                  }
                  required
                  disabled={isLoading}
                />
              </div>

              {/* Sequence No */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-700">
                  {t.sequenceNo}<span className="text-red-500">*</span>
                </label>
                <Input
                  className="h-10 text-sm border-gray-300"
                  type="number"
                  placeholder={t.sequenceNo}
                  value={newSequenceNo}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setNewSequenceNo(e.target.value)
                  }
                  required
                  disabled={isLoading}
                />
              </div>

              {/* Status */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-700">
                  {t.status}<span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2 h-10 px-2">
                  <ToggleSwitch
                    checked={
                      typeof newZoneActive === "undefined"
                        ? true
                        : newZoneActive
                    }
                    onChange={() => setNewZoneActive(!newZoneActive)}
                    label={
                      typeof newZoneActive === "undefined"
                        ? t.active
                        : newZoneActive
                          ? t.active
                          : t.inactive
                    }
                    disabled={isLoading}
                  />
                </div>
              </div>

            </div>

            <button
              onClick={handleAddZone}
              type="button"
              disabled={isLoading}
              className={`w-full mt-2 bg-[#005A9C] hover:bg-[#004080] text-white font-semibold rounded-lg h-10 flex items-center justify-center gap-2 text-sm transition-colors ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {isLoading ? (
                <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2"></span>
              ) : (
                <Plus className="h-4 w-4" />
              )}
              {editingZoneId ? (isLoading ? 'Updating...' : t.updateZone) : (isLoading ? 'Adding...' : t.addZone)}
            </button>
          </div>
        </div>
        <div className="px-6 pt-4 pb-2 flex-1 overflow-hidden flex flex-col">
          <div className="font-semibold text-xs mb-2">{t.existingZones} ({zones.length})</div>
          <div className="border border-blue-200 rounded-lg overflow-hidden bg-white flex-1">
            <MasterTable
              columns={columns}
              data={zones.slice((currentPage - 1) * entriesPerPage, currentPage * entriesPerPage)}
              totalCount={zones.length}
              pageNumber={currentPage}
              pageSize={entriesPerPage}
              totalPages={Math.ceil(zones.length / entriesPerPage)}
              onPageChange={setCurrentPage}
              onEdit={onEdit}
              onDelete={(row: any) => handleDeleteZoneRow(row.ZoneID ?? row.zoneID ?? row.id)}
              getRowKey={(row: any) => row.ZoneID ?? row.zoneID ?? row.id ?? Math.random()}
              actionLabel={t.actions}
              emptyText={t.noZonesFound || "No zones found"}
              containerClassName="h-full"
              tableClassName="h-full"
            />
          </div>
        </div>
      </div>
    </Drawer >
  );
}
export default AddZoneModal;
