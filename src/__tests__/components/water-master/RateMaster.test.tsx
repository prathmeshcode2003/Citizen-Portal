import { render, screen } from '@testing-library/react';
import { RateMaster } from '@/components/modules/water-tax/water-master/RateMaster';
import { vi } from 'vitest';

// Mock the hooks and actions
vi.mock('@/hooks/water-master/useZones', () => ({
  useZones: vi.fn(() => ({ zones: [] })),
}));

vi.mock('@/hooks/water-master/useWards', () => ({
  useWards: vi.fn(() => ({ wards: [] })),
}));

vi.mock('@/app/[locale]/water-master/waterRateActions', () => ({
  waterRateActions: {
    fetchRates: vi.fn().mockResolvedValue({ success: true, data: [] }),
  },
}));

describe('RateMaster', () => {
  it('renders without crashing', () => {
    render(<RateMaster language="en" />);
    // Rate Master renders "Rate Master" in its title section commonly
    expect(screen.getByText(/Water Tax Information System/i)).toBeInTheDocument();
  });
});
