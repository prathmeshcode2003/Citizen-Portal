import React from "react";
import { Drawer } from "@/components/common/Drawer";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { ToggleSwitch } from "@/components/common/ToggleSwitch";
import { Plus } from "lucide-react";
import { confirmDeleteToast } from "@/components/common/confirmDeleteToast";

import t from "@/i18n/locales/en/wtis-en.json";
import { Zone, Ward } from "@/types/waterMaster.types";
import { MasterTable, Column } from "@/components/common/MasterTable";
import { StatusBadge } from "@/components/common/StatusBadge";


interface AddWardModalProps {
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
  editingWardId: number | null; // Used to change button text (Add vs Update)
  onEdit: (ward: Ward) => void;
  onRequestDelete: (id: number) => void;
}

const AddWardModal: React.FC<AddWardModalProps> = ({
  open,
  onOpenChange,
  selectedZoneID,
  setSelectedZoneID,
  newDescription,
  setNewDescription,
  newSubAreaCode,
  setNewSubAreaCode,
  newSequenceNo,
  setNewSequenceNo,
  newWardActive,
  setNewWardActive,
  handleAddWard,
  zones,
  wards,
  editingWardId,
  onEdit,
  onRequestDelete,
}) => {
  const [currentPage, setCurrentPage] = React.useState(1);
  const entriesPerPage = 10;
  const totalPages = Math.ceil(wards.length / entriesPerPage);

  const columns: Column<Ward>[] = React.useMemo(() => [
    {
      key: 'srNo',
      label: t.srNo,
      render: (_, __, index) => (currentPage - 1) * entriesPerPage + index + 1,
      headerClassName: "w-16 text-center",
      cellClassName: "text-center",
    },
    {
      key: "SubAreaCode",
      label: t.wardNo, // Using wardNo for Sub Area Code as per request context, or add specific key if needed. Usually 'Ward No' implies the code.
      sortable: true,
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
      render: (_, row: any) => row.SequenceNo ?? row.sequenceNo ?? '',
      headerClassName: "text-center",
      cellClassName: "text-center",
    },
    {
      key: 'isActive',
      label: t.status,
      headerClassName: "text-center",
      cellClassName: "text-center",
      render: (_, row: any) => {
        const isActive = typeof row.isActive !== 'undefined' ? row.isActive : (typeof row.IsActive !== 'undefined' ? row.IsActive : true);
        return <StatusBadge value={isActive ? "Active" : "Inactive"} />;
      }
    },
  ], [currentPage, entriesPerPage]);



  // Delete handler (revert to toast-based confirm)
  const handleDeleteWardRow = (id: number) => {
    confirmDeleteToast(async () => {
      await onRequestDelete(id);
    });
  };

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
      <div className="bg-gradient-to-br from-teal-500 to-teal-600 p-2.5 rounded-xl shadow-lg">
        <Plus className="h-5 w-5 text-white" />
      </div>
      <div>
        <h2 className="text-teal-700 text-base sm:text-lg mb-0.5">
          {t.addNewWard}
        </h2>
        <p className="text-xs text-gray-500">
          {t.addNewWardDesc}
        </p>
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
        {/* Add New Ward Input */}
        <div className="px-6 pt-4 pb-2 flex flex-col gap-2 border-b border-gray-200 bg-white">
          <div className="flex flex-col gap-4 w-full">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-700">{t.selectZone} <span className="text-red-500">*</span></label>
              <select
                value={selectedZoneID}
                onChange={e => setSelectedZoneID(e.target.value)}
                className="h-9 text-sm bg-white border border-gray-300 rounded px-2 w-full"
              >
                <option value="">{t.selectZone}</option>
                {zones.map((zone: Zone) => (
                  <option key={zone.ZoneID} value={zone.ZoneID.toString()}>
                    {zone.Description}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-700">{t.wardNo} <span className="text-red-500">*</span></label>
              <Input
                className="h-9 text-sm border-gray-300"
                placeholder={t.wardNo}
                value={newSubAreaCode}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewSubAreaCode(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-700">{t.description} <span className="text-red-500">*</span></label>
              <Input
                className="h-9 text-sm border-gray-300"
                placeholder={t.description}
                value={newDescription}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewDescription(e.target.value)}
                required
              />
            </div>


            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-700">{t.sequenceNo} <span className="text-red-500">*</span></label>
                <Input
                  className="h-9 text-sm border-gray-300"
                  placeholder={t.sequenceNo}
                  type="number"
                  value={newSequenceNo}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewSequenceNo(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-700">{t.status}</label>
                <div className="flex items-center h-9">
                  <ToggleSwitch
                    checked={typeof newWardActive === 'undefined' ? true : newWardActive}
                    onChange={() => setNewWardActive(!newWardActive)}
                    label={typeof newWardActive === 'undefined' ? t.active : (newWardActive ? t.active : t.inactive)}
                  />
                </div>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAddWard}
            className="w-full mt-2 bg-[#005A9C] hover:bg-[#004080] text-white font-semibold rounded-lg h-10 flex items-center justify-center gap-2 text-sm transition-colors"
          >
            <Plus className="h-4 w-4" />
            {editingWardId ? t.save : t.addWard}
          </button>
        </div>
        <div className="px-6 py-4 overflow-hidden flex-1 flex flex-col">
          <div className="space-y-3 flex-1 flex flex-col">
            <label className="text-xs text-gray-600 font-semibold uppercase tracking-wide">
              {t.existingWards} ({wards.length})
            </label>
            <div className="border border-teal-200 rounded-lg overflow-hidden bg-white flex-1">
              <MasterTable
                columns={columns}
                data={wards.slice((currentPage - 1) * entriesPerPage, currentPage * entriesPerPage)}
                totalCount={wards.length}
                pageNumber={currentPage}
                pageSize={entriesPerPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                onEdit={onEdit}
                onDelete={(row: any) => handleDeleteWardRow(row.WardID ?? row.wardID ?? row.id)}
                getRowKey={(row: any) => row.WardID ?? row.wardID ?? row.id ?? Math.random()}
                actionLabel={t.actions}
                emptyText="No subareas found"
                containerClassName="h-full"
                tableClassName="h-full"
              />
            </div>
          </div>
        </div>
      </div>
    </Drawer >
  );
}
export default AddWardModal;
