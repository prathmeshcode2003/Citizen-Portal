
import React from "react";
import { Drawer } from "@/components/common/Drawer";
import { Input } from "@/components/common/Input";
import { Plus } from "lucide-react";
import { ToggleSwitch } from "@/components/common/ToggleSwitch";
import t from "@/i18n/locales/en/wtis-en.json";
import { Category } from "@/types/waterMaster.types";
import { MasterTable, Column } from "@/components/common/MasterTable";
import { StatusBadge } from "@/components/common/StatusBadge";

interface AddCategoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  newDescription: string;
  setNewDescription: (v: string) => void;
  newSequenceNo: string;
  setNewSequenceNo: (v: string) => void;
  newStatus: boolean;
  setNewStatus: (v: boolean) => void;
  onSave: () => Promise<void>;
  refreshAll?: () => Promise<void>;
  categories: Category[];
  onRequestDelete: (id: number) => void;
  onEdit: (cat: Category) => void;
  // Legacy/Unused props kept optional to avoid strict breaking if passed
  addCategory?: any;
  updateCategory?: any;
  handleDeleteCategory?: any;
}

const AddCategoryModal: React.FC<AddCategoryModalProps> = ({
  open,
  onOpenChange,
  newDescription,
  setNewDescription,
  newSequenceNo,
  setNewSequenceNo,
  newStatus,
  setNewStatus,
  onSave,
  categories,
  onRequestDelete,
  onEdit,
}) => {
  const [currentPage, setCurrentPage] = React.useState(1);
  const entriesPerPage = 10;
  const totalPages = Math.ceil(categories.length / entriesPerPage);

  const columns: Column<Category>[] = React.useMemo(() => [
    {
      key: 'srNo',
      label: t.sr,
      render: (_, __, index) => (currentPage - 1) * entriesPerPage + index + 1,
      headerClassName: "w-16 text-center",
      cellClassName: "text-center",
    },
    {
      key: 'Description',
      label: t.categoryName,
      render: (_, row: any) => row.Description || row.description || row.CategoryName || row.categoryName || '',
      headerClassName: "text-center",
      cellClassName: "text-center",
    },
    {
      key: 'sequenceNo',
      label: t.sequenceNo,
      render: (_, row: any) => row.sequenceNo || row.SequenceNo || '',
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
    }
  ], [currentPage, entriesPerPage]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave();
  };

  React.useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(1);
  }, [currentPage, categories.length, totalPages]);

  return (
    <Drawer
      open={open}
      onClose={() => onOpenChange(false)}
      title={t.addNewCategory}
      side="right"
      width="md"
    >
      <div className="flex flex-col h-full bg-[#F8FAFF]">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50/30">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 w-full">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-700">{t.categoryName} <span className="text-red-500">*</span></label>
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
                    value={newSequenceNo}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewSequenceNo(e.target.value)}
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
              type="submit"
              className="w-full mt-2 bg-[#005A9C] hover:bg-[#004080] text-white font-semibold rounded-lg h-10 flex items-center justify-center gap-2 text-sm transition-colors"
            >
              <Plus className="h-4 w-4" />
              {t.addCategory}
            </button>
          </form>
        </div>
        <div className="px-6 pt-4 pb-2 flex-1 overflow-hidden flex flex-col">
          <div className="font-semibold text-xs mb-2">{t.existingCategories} ({categories.length})</div>
          <div className="border border-blue-200 rounded-lg overflow-hidden bg-white flex-1">
            <MasterTable
              columns={columns}
              data={categories.slice((currentPage - 1) * entriesPerPage, currentPage * entriesPerPage)}
              totalCount={categories.length}
              pageNumber={currentPage}
              pageSize={entriesPerPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              onEdit={onEdit}
              onDelete={(row) => onRequestDelete((row as any).ConnectionCategoryID ?? (row as any).connectionCategoryID ?? (row as any).id)}
              getRowKey={(row) => (row as any).ConnectionCategoryID ?? (row as any).connectionCategoryID ?? (row as any).id ?? Math.random()}
              actionLabel={t.actions}
              emptyText="No categories found"
              containerClassName="h-full"
            />
          </div>
        </div>
      </div>
    </Drawer>
  );
}
export default AddCategoryModal;
