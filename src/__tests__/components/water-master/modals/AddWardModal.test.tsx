import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import AddWardModal from '@/components/modules/water-tax/water-master/modals/AddWardModal';

describe('AddWardModal', () => {


  it('renders without crashing', () => {
    render(
      <AddWardModal
        open={true}
        onOpenChange={() => { }}
        selectedZoneID="1"
        setSelectedZoneID={() => { }}
        newDescription="desc"
        setNewDescription={() => { }}
        newDescriptionEnglish="descEng"
        setNewDescriptionEnglish={() => { }}
        newSequenceNo="1"
        setNewSequenceNo={() => { }}
        newWardActive={true}
        setNewWardActive={() => { }}
        handleAddWard={() => { }}
        zones={[]}
        wards={[]}

        editingWardId={null}
        setEditingWardId={() => { }}
        editingWardValue=""
        setEditingWardValue={() => { }}
        editingWardDescriptionEnglish=""
        setEditingWardDescriptionEnglish={() => { }}
        editingWardSequenceNo=""
        setEditingWardSequenceNo={() => { }}
        editingWardActive={true}
        setEditingWardActive={() => { }}

        handleSaveEditWard={() => { }}
        handleCancelEditWard={() => { }}
        onRequestDelete={() => { }}
        setShowAddWardModal={() => { }}

      />
    );
    expect(screen.getByRole('heading', { name: /Add New Ward/i })).toBeInTheDocument();
  });
});
