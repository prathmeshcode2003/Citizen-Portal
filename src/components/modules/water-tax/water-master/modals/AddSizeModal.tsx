import React from "react";
import { Drawer } from "@/components/common/Drawer";

import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { ToggleSwitch } from "@/components/common/ToggleSwitch";
import { Edit2 } from "lucide-react";
import { confirmDeleteToast } from "@/components/common/confirmDeleteToast";

import t from "@/i18n/locales/en/wtis-en.json";
import { Size } from "@/types/waterMaster.types";
import { MasterTable, Column } from "@/components/common/MasterTable";
import { StatusBadge } from "@/components/common/StatusBadge";

interface AddSizeModalProps {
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

  onRequestDelete: (id: number) => void;
  onEdit: (size: Size) => void;
  editingSizeId?: number | null;
}

const AddSizeModal: React.FC<AddSizeModalProps> = ({
  open,
  onOpenChange,
  newSizeName,
  setNewSizeName,
  newDiameter,
  setNewDiameter,
  newStatus,
  setNewStatus,
  handleAddSize,
  tapSizes,

  onRequestDelete,
  onEdit,
  editingSizeId,
}) => {
  const [currentPage, setCurrentPage] = React.useState(1);
  const entriesPerPage = 10;


  const columns: Column<Size>[] = React.useMemo(() => [
    {
      key: 'srNo',
      label: t.sr,
      render: (_, __, index) => (currentPage - 1) * entriesPerPage + index + 1,
      headerClassName: "w-16 text-center",
      cellClassName: "text-center",
    },
    {
      key: 'description',
      label: t.description,
      render: (_, row: any) => row.Description ?? row.description ?? row.sizeName ?? '',
      headerClassName: "text-center",
      cellClassName: "text-center",
    },
    {
      key: 'diameterMM',
      label: t.diameterMM,
      render: (_, row: any) => row.DiameterMM ?? row.diameterMM ?? 0,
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

  // Delete handler (revert to toast-based confirm)
  const handleDeleteSizeRow = (id: number) => {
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
      <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-2.5 rounded-xl shadow-lg">
        <Edit2 className="h-5 w-5 text-white" />
      </div>
      <div>
        <h2 className="text-purple-700 text-base sm:text-lg mb-0.5">
          {t.managePipeSizes}
        </h2>
        <p className="text-xs text-gray-500">
          {t.managePipeSizesDesc}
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
        <div className="px-6 pt-4 pb-2 flex flex-col gap-2 border-b border-gray-200 bg-white">
          <div className="flex flex-col gap-4 w-full">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-700">{t.description} <span className="text-red-500">*</span></label>
              <Input
                className="h-9 text-sm border-gray-300"
                placeholder={t.description}
                value={newSizeName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewSizeName(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-700">{t.diameterMM} <span className="text-red-500">*</span></label>
                <Input
                  className="h-9 text-sm border-gray-300"
                  placeholder={t.diameterMM}
                  type="number"
                  value={newDiameter}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewDiameter(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-700">{t.status}</label>
                <div className="flex items-center h-9">
                  <ToggleSwitch
                    checked={typeof newStatus === 'undefined' ? true : newStatus}
                    onChange={() => setNewStatus(!newStatus)}
                    label={typeof newStatus === 'undefined' ? t.active : (newStatus ? t.active : t.inactive)}
                  />
                </div>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="w-full mt-2 bg-[#005A9C] hover:bg-[#6d28d9] text-white font-semibold rounded-lg h-10 flex items-center justify-center gap-2 text-sm transition-colors"
            onClick={handleAddSize}
          >
            <Edit2 className="h-4 w-4" />
            {editingSizeId ? t.updatePipeSize : t.addPipeSize}
          </button>
        </div>
        <div className="px-6 py-4 overflow-hidden flex-1 flex flex-col">
          <div className="space-y-3 flex-1 flex flex-col">
            <label className="text-xs text-gray-600 font-semibold uppercase tracking-wide">
              {t.existingPipeSizes} ({tapSizes.length})
            </label>
            <div className="border border-purple-200 rounded-lg overflow-hidden bg-white flex-1">
              <MasterTable
                columns={columns}
                data={tapSizes.slice((currentPage - 1) * entriesPerPage, currentPage * entriesPerPage)}
                totalCount={tapSizes.length}
                pageNumber={currentPage}
                pageSize={entriesPerPage}
                totalPages={Math.ceil(tapSizes.length / entriesPerPage)}
                onPageChange={setCurrentPage}
                onEdit={onEdit}
                onDelete={(row: any) => handleDeleteSizeRow(row.PipeSizeID ?? row.pipeSizeID ?? row.id)}
                getRowKey={(row: any) => row.PipeSizeID ?? row.pipeSizeID ?? row.id ?? Math.random()}
                actionLabel={t.actions}
                emptyText="No pipe sizes found"
                containerClassName="h-full"
                tableClassName="h-full"
              />
            </div>
          </div>
        </div>
      </div>
    </Drawer>
  );
}
export default AddSizeModal;
