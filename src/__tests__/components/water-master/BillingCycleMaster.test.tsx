import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import BillingCycleMaster from '@/components/modules/water-tax/water-master/BillingCycleMaster';

// Mock useMasterData to prevent real API calls
vi.mock('@/hooks/water-master/useMasterData', () => ({
  useMasterData: vi.fn(() => ({
    zones: [],
    categories: [],
    billingCycles: [],
    refreshAll: vi.fn(),
  })),
}));

// Mock billingCycleActions
vi.mock('@/app/[locale]/water-master/waterRateActions', () => ({
  billingCycleActions: {
    fetchBillingCycles: vi.fn().mockResolvedValue({ success: true, data: [] }),
    createBillingCycle: vi.fn(),
    updateBillingCycle: vi.fn(),
    deleteBillingCycle: vi.fn(),
  },
  categoryActions: {
    fetchCategories: vi.fn().mockResolvedValue({ success: true, data: [] }),
  },
}));

vi.mock('@/hooks/water-master/useZones', () => ({
  useZones: vi.fn(() => ({
    zones: [],
    loading: false,
  })),
}));

describe('BillingCycleMaster', () => {
  const mockProps = {
    language: 'en' as const,
    zones: [],
    categories: [],
    billingCycles: [],
  };

  it('renders without crashing', async () => {
    render(<BillingCycleMaster {...mockProps} />);
    // Basic smoke test
    // Check for "Total Cycles" which is in the statistics cards
    await waitFor(() => {
      expect(screen.getByText(/Total Cycles/i)).toBeInTheDocument();
    }, { timeout: 5000 });
  });
});
