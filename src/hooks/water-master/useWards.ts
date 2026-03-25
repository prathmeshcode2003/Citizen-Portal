
import { useState, useCallback } from 'react';
import { fetchWardsAction } from "@/app/[locale]/water-master/actions";
import { Ward } from "@/types/waterMaster.types";

export function useWards(initialData: Ward[] = []) {
    const [wards, setWards] = useState<Ward[]>(initialData);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const refreshWards = useCallback(async () => {
        setLoading(true);
        try {
            const data = await fetchWardsAction({ pageNumber: 1, pageSize: 1000, isActive: true });
            const items = Array.isArray(data) ? data : (Array.isArray(data?.items) ? data.items : []);

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const mapped = items.map((w: any) => {
                // Map SubArea fields to Ward interface
                return {
                    wardID: w.wardID ?? w.WardID ?? w.SubAreaID ?? w.subAreaID ?? w.id ?? 0,
                    description: w.description ?? w.Description ?? w.wardName ?? w.SubAreaName ?? '',
                    descriptionEnglish: w.descriptionEnglish ?? w.DescriptionEnglish ?? w.wardCode ?? w.SubAreaCode ?? '',
                    zoneID: w.zoneID ?? w.ZoneID ?? w.AreaID ?? w.areaID ?? 0,
                    sequenceNo: w.sequenceNo ?? w.SequenceNo ?? 0,
                    isActive: typeof w.isActive === 'boolean' ? w.isActive : (typeof w.IsActive === 'boolean' ? w.IsActive : true),
                    createdBy: w.createdBy ?? w.CreatedBy ?? 0,
                    createdDate: w.createdDate ?? w.CreatedDate ?? new Date().toISOString(),
                    updatedBy: w.updatedBy ?? w.UpdatedBy,
                    updatedDate: w.updatedDate ?? w.UpdatedDate,

                    // Preserve original SubArea fields if needed
                    SubAreaID: w.SubAreaID ?? w.subAreaID,
                    AreaID: w.AreaID ?? w.areaID,
                    SubAreaCode: w.SubAreaCode ?? w.subAreaCode,
                };
            });
            setWards(mapped as Ward[]);
            setError(null);
        } catch (err) {
            console.error("Failed to fetch wards manually:", err);
            setError(err as Error);
        } finally {
            setLoading(false);
        }
    }, []);

    return { wards, loading, error, refreshWards, setWards };
}
