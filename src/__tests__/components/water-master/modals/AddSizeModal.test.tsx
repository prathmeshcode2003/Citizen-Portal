import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import AddSizeModal from '@/components/modules/water-tax/water-master/modals/AddSizeModal';

describe('AddSizeModal', () => {
  const mockT = (key: string) => key;

  it('renders without crashing', () => {
    render(
      <AddSizeModal
        open={true}
        onOpenChange={() => { }}
        newSizeName="size"
        setNewSizeName={() => { }}
        newDiameter="10"
        setNewDiameter={() => { }}
        newStatus={true}
        setNewStatus={() => { }}
        handleAddSize={async () => { }}
        tapSizes={[]}
        onRequestDelete={() => { }}
        t={mockT as any}

      />
    );
    expect(screen.getByRole('heading', { name: /Manage Pipe Sizes/i })).toBeInTheDocument();
  });
});
