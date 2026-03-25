import { render, screen } from '@testing-library/react';
import { RateTable } from '@/components/modules/water-tax/water-master/RateTable';

describe('RateTable', () => {
  it('renders without crashing', () => {
    render(
      <RateTable
        rates={[]}
        selectedRows={[]}
        startIndex={0}
        onSelectAll={() => { }}
        onSelectRow={() => { }}
        onEdit={() => { }}
        onToggleStatus={() => { }}
        translations={{ srNo: 'Sr No', zoneNo: 'Zone', wardNo: 'Ward', tableCategory: 'Category', tableConnectionType: 'Type', tableTapSize: 'Tap Size', tableRatePerKL: 'Rate/KL', tableAnnualRate: 'Annual Rate', tableMinCharge: 'Min Charge', tableMeterPenalty: 'Penalty', tableStatus: 'Status', tableActions: 'Actions', active: 'Active', inactive: 'Inactive', edit: 'Edit', disable: 'Disable', enable: 'Enable' }}
        translateCategory={cat => cat}
        translateConnectionType={type => type}
      />
    );
    expect(screen.getByText(/Sr No/i)).toBeInTheDocument();
  });
});
