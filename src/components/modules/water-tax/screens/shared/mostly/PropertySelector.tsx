'use client';

import { Building } from 'lucide-react';
import { Select } from '@/components/common/select';
import { Card } from '@/components/common/Card';

interface Property {
    propertyNumber: string;
    address: string;
    connectionCount: number;
}

interface PropertySelectorProps {
    properties: Property[];
    currentProperty: string;
    onPropertyChange: (propertyNumber: string) => void;
}

/**
 * PropertySelector - Client Component
 * 
 * Dropdown to select and switch between user properties.
 * Manages local dropdown state and fires onChange callback.
 */
export function PropertySelector({
    properties,
    currentProperty,
    onPropertyChange,
}: PropertySelectorProps) {
    return (
        <Card className="w-full lg:w-[260px] bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 p-3 shadow-md flex-shrink-0">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Building className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                    <Select 
                        label="Select Property"
                        value={currentProperty} 
                        onChange={onPropertyChange}
                        options={properties.map(p => ({
                            label: `${p.propertyNumber}${p.address ? ` - ${p.address}` : ""}`,
                            value: p.propertyNumber
                        }))}
                        className="bg-white/80 border-blue-100"
                    />
                </div>
            </div>
        </Card>
    );
}
