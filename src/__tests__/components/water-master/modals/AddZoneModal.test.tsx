import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import AddZoneModal from '@/components/modules/water-tax/water-master/modals/AddZoneModal';

// Mock useMasterData if it's used (it often is in these modals now)
vi.mock('@/hooks/water-master/useMasterData', () => ({
  useMasterData: vi.fn(() => ({
    refreshAll: vi.fn(),
  })),
}));

describe('AddZoneModal', () => {
  it('renders without crashing', () => {
    render(
      <AddZoneModal
        open={true}
        onOpenChange={() => { }}
        newDescription="desc"
        setNewDescription={() => { }}
        newDescriptionEnglish="descEng"
        setNewDescriptionEnglish={() => { }}
        newSequenceNo="1"
        setNewSequenceNo={() => { }}
        newZoneActive={true}
        setNewZoneActive={() => { }}
        handleAddZone={async () => { }}
        zones={[]}

        onRequestDelete={() => { }}
      />
    );
    expect(screen.getByRole('heading', { name: /Manage Zones/i })).toBeInTheDocument();
  });
});
