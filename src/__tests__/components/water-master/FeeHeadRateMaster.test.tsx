import { render, screen, waitFor } from '@testing-library/react';
import NewConnectionBillingMaster from '@/components/modules/water-tax/water-master/FeeHeadRateMaster';
import { describe, it, expect, vi } from 'vitest';

// Mock the hooks
vi.mock('next-intl', () => ({
  useTranslations: vi.fn(() => (key: string) => key),
}));

// Mock useMasterData to prevent real API calls
vi.mock('@/hooks/water-master/useMasterData', () => ({
  useMasterData: vi.fn(() => ({
    categories: [],
    connectionTypes: [],
    tapSizes: [],
  })),
}));

// Mock SWR
vi.mock('swr', () => ({
  default: vi.fn((key) => {
    if (key === 'feeHeads') return { data: { items: [] }, isLoading: false, error: null };
    if (key === 'feeHeadRates') return { data: { items: [] }, isLoading: false, error: null };
    return { data: null, isLoading: false, error: null };
  }),
}));

// Mock actions
vi.mock('@/app/[locale]/water-master/feeHeadActions', () => ({
  feeHeadActions: {
    fetchFeeHeads: vi.fn().mockResolvedValue({ items: [] }),
    fetchFeeHeadRates: vi.fn().mockResolvedValue({ items: [] }),
    createFeeHead: vi.fn(),
    updateFeeHead: vi.fn(),
    deleteFeeHead: vi.fn(),
    createFeeHeadRate: vi.fn(),
    updateFeeHeadRate: vi.fn(),
    deleteFeeHeadRate: vi.fn(),
  },
}));

describe('FeeHeadRateMaster', () => {
  it('renders without crashing', async () => {
    render(<NewConnectionBillingMaster />);

    // Wait for loading to finish (handling Suspense)
    await waitFor(() => {
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    }, { timeout: 5000 });

    // Check for "Total Fee Heads" which is in the statistics cards
    expect(screen.getByText(/Total Fee Heads/i)).toBeInTheDocument();
  });
});
