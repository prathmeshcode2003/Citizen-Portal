import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import AddTypeModal from '@/components/modules/water-tax/water-master/modals/AddTypeModal';

// Mock useMasterData
vi.mock('@/hooks/water-master/useMasterData', () => ({
  useMasterData: vi.fn(() => ({
    addConnectionType: vi.fn(),
    updateConnectionType: vi.fn(),
    deleteConnectionType: vi.fn(),
    refreshAll: vi.fn(),
  })),
}));

describe('AddTypeModal', () => {
  const mockT = (key: string) => key;

  it('renders without crashing', () => {
    render(
      <AddTypeModal
        open={true}
        onOpenChange={() => { }}
        connectionTypes={[]}
        onRequestDelete={() => { }}
        t={mockT as any}



      />
    );
    expect(screen.getByRole('heading', { name: /Manage Connection Types/i })).toBeInTheDocument();
  });
});
