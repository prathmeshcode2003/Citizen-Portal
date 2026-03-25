import { render, screen } from '@testing-library/react';
import WTISManagement from '@/components/modules/water-tax/water-master/WTISManagement';
import { vi } from 'vitest';

// Mock the actions and hooks
vi.mock('@/app/[locale]/water-master/waterRateActions', () => ({
  initializeLookupMaps: vi.fn(() => Promise.resolve()),
  mapFrontendToBackendCreate: vi.fn(),
  categoryActions: {},
  waterRateActions: {
    fetchRates: vi.fn().mockResolvedValue({ success: true, data: [] }),
    updateRate: vi.fn(),
    createRate: vi.fn(),
  },
}));

vi.mock('@/hooks/water-master/useRateManagement', () => ({
  useRateManagement: vi.fn(() => ({
    deleteSelectedRates: vi.fn(),
  })),
}));

vi.mock('@/hooks/water-master/useMasterData', () => ({
  useMasterData: vi.fn(() => ({
    categories: [],
    connectionTypes: [],
    tapSizes: [],
    refreshAll: vi.fn(),
  })),
}));

vi.mock('@/hooks/water-master/useZones', () => ({
  useZones: vi.fn(() => ({
    zones: [],
    loading: false,
  })),
}));

describe('WTISManagement', () => {
  const mockProps = {
    language: 'en' as const,
    waterRates: [
      {
        rateID: 1,
        zoneID: 1,
        zoneName: 'Zone 1',
        mapped: true,
        isActive: true,
      }
    ],
    zones: [],
    wards: [],
    categories: [],
    billingCycles: [],
    connectionTypes: [],
    tapSizes: [],
  };

  it('renders without crashing', async () => {
    render(<WTISManagement {...mockProps} />);

    // Check for the main title present in the header
    const headerTitle = await screen.findByText(/Water Tax Information System/i, {}, { timeout: 10000 });
    expect(headerTitle).toBeInTheDocument();

    // Check for the Rate Master tab button
    expect(screen.getByRole('button', { name: /Rate Master/i })).toBeInTheDocument();
  }, 15000);
});
