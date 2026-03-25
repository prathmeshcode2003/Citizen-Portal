import { useState, useCallback } from 'react';
import { fetchZonesAction } from "@/app/[locale]/water-master/actions";
import { Zone } from "@/types/waterMaster.types";

export function useZones(initialData: Zone[] = []) {
  const [zones, setZones] = useState<Zone[]>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const refreshZones = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchZonesAction({ pageNumber: 1, pageSize: 1000, isActive: true });
      const items = Array.isArray(res) ? res : (Array.isArray(res?.items) ? res.items : []);
      setZones(items as Zone[]);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch zones manually:", err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, []);

  return { zones, loading, error, refreshZones, setZones };
}
