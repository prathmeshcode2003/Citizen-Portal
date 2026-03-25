import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import AddCategoryModal from '@/components/modules/water-tax/water-master/modals/AddCategoryModal';

describe('AddCategoryModal', () => {
  const mockToast = {
    success: () => { },
    error: () => { },
  };

  it('renders without crashing', () => {
    render(
      <AddCategoryModal
        open={true}
        onOpenChange={() => { }}
        newDescription="desc"
        setNewDescription={() => { }}
        newDescriptionEnglish="descEng"
        setNewDescriptionEnglish={() => { }}
        newSequenceNo="1"
        setNewSequenceNo={() => { }}
        newStatus={true}
        setNewStatus={() => { }}
        addCategory={async () => { }}
        updateCategory={async () => { }}
        categories={[]}
        handleDeleteCategory={async () => { }}
        toast={mockToast as any}
        onRequestDelete={() => { }}
      />
    );
    expect(screen.getByRole('heading', { name: /Manage Categories/i })).toBeInTheDocument();
  });
});
