import React from "react";
import { Drawer } from "@/components/common/Drawer";

import { Input } from "@/components/common/Input";
import { ToggleSwitch } from "@/components/common/ToggleSwitch";
import { Plus } from "lucide-react";
import { confirmDeleteToast } from "@/components/common/confirmDeleteToast";
import t from "@/i18n/locales/en/wtis-en.json";
import { ConnectionType } from "@/types/waterMaster.types";
import { MasterTable, Column } from "@/components/common/MasterTable";
import { StatusBadge } from "@/components/common/StatusBadge";

interface AddTypeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  newTypeName: string;
  setNewTypeName: (v: string) => void;
  newSequenceNo: string;
  setNewSequenceNo: (v: string) => void;
  newActive: boolean;
  setNewActive: (v: boolean) => void;
  onSave: () => Promise<void>;
  onEdit: (type: ConnectionType) => void;
  editingTypeId: number | null;
  connectionTypes: ConnectionType[];
  onRequestDelete: (id: number) => void;
}

const AddTypeModal: React.FC<AddTypeModalProps> = ({
  open,
  onOpenChange,
  newTypeName,
  setNewTypeName,
  newSequenceNo,
  setNewSequenceNo,
  newActive,
  setNewActive,
  onSave,
  onEdit,
  connectionTypes,
  onRequestDelete,
}) => {

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave();
  };

  const handleDeleteTypeRow = async (id: number) => {
    confirmDeleteToast(async () => {
      await onRequestDelete(id);
    });
  };

  const [currentPage, setCurrentPage] = React.useState(1);
  const entriesPerPage = 10;
  

  const columns: Column<ConnectionType>[] = React.useMemo(() => [
    {
      key: 'srNo',
      label: t.sr,
      render: (_, __, index) => (currentPage - 1) * entriesPerPage + index + 1,
      headerClassName: "w-16 text-center",
      cellClassName: "text-center",
    },
    {
      key: 'description',
      label: t.name,
      render: (_, row: any) => row.Description ?? row.description ?? row.name ?? row.connectionTypeName ?? "",
      headerClassName: "text-center",
      cellClassName: "text-center",
    },
    {
      key: 'sequenceNo',
      label: t.sequenceNo,
      render: (_, row: any) => row.SequenceNo ?? row.sequenceNo ?? 1,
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



  const drawerTitle = (
    <div className="flex items-center gap-3">
      <div className="bg-gradient-to-br from-green-500 to-green-600 p-2.5 rounded-xl shadow-lg">
        <Plus className="h-5 w-5 text-white" />
      </div>
      <div>
        <h2 className="text-[#005A9C] text-base sm:text-lg font-semibold">{t.manageConnectionTypes}</h2>
        <p className="text-xs text-gray-500">{t.manageConnectionTypesDesc}</p>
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
    >
      <div className="flex flex-col h-full bg-[#F8FAFF]">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50/30">
          <form onSubmit={handleSave} className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 w-full">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-700">{t.typeName} <span className="text-red-500">*</span></label>
                <Input
                  className="h-9 text-sm border-gray-300"
                  placeholder={t.enterTypeName}
                  value={newTypeName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewTypeName(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-gray-700">{t.sequenceNo}</label>
                  <Input
                    type="number"
                    className="h-9 text-sm border-gray-300"
                    placeholder={t.sequenceNo}
                    value={newSequenceNo}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewSequenceNo(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-gray-700">{t.status}</label>
                  <div className="flex items-center h-9">
                    <ToggleSwitch
                      checked={newActive}
                      onChange={() => setNewActive(!newActive)}
                      label={newActive ? t.active : t.inactive}
                    />
                  </div>
                </div>
              </div>
            </div>
            <button
              type="submit"
              className="w-full mt-2 bg-[#005A9C] hover:bg-[#004080] text-white font-semibold rounded-lg h-10 flex items-center justify-center gap-2 text-sm transition-colors"
            >
              <Plus className="h-4 w-4" />
              {t.addType}
            </button>
          </form>
        </div>

        {/* List of Existing Types */}
        <div className="px-6 pt-4 pb-2 flex-1 overflow-hidden flex flex-col">
          <div className="font-semibold text-xs mb-2">{t.existingConnectionTypes} ({connectionTypes.length})</div>
          <div className="border border-green-200 rounded-lg overflow-hidden bg-white flex-1">
            <MasterTable
              columns={columns}
              data={connectionTypes.slice((currentPage - 1) * entriesPerPage, currentPage * entriesPerPage)}
              totalCount={connectionTypes.length}
              pageNumber={currentPage}
              pageSize={entriesPerPage}
              totalPages={Math.ceil(connectionTypes.length / entriesPerPage)}
              onPageChange={setCurrentPage}
              onEdit={onEdit}
              onDelete={(row: any) => handleDeleteTypeRow(row.ConnectionTypeID ?? row.connectionTypeID ?? row.id)}
              getRowKey={(row: any) => row.ConnectionTypeID ?? row.connectionTypeID ?? row.id ?? Math.random()}
              actionLabel={t.actions}
              emptyText="No connection types found"
              containerClassName="h-full"
              tableClassName="h-full"
            />
          </div>
        </div>
      </div>
    </Drawer>
  );

}
export default AddTypeModal;
