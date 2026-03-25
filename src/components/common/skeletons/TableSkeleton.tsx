import { Skeleton } from "@/components/common/Skeleton";

interface TableSkeletonProps {
    rows?: number;
    columns?: number;
}

export function TableSkeleton({ rows = 10, columns = 6 }: TableSkeletonProps) {
    return (
        <div className="bg-white rounded-xl shadow-lg border border-blue-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex justify-between">
                <Skeleton className="h-6 w-32" />
                <div className="flex gap-2">
                    <Skeleton className="h-8 w-8 rounded" />
                    <Skeleton className="h-8 w-8 rounded" />
                </div>
            </div>
            <div className="p-0">
                <div className="space-y-2 p-4">
                    {/* Table Header */}
                    <div className="flex gap-4 mb-4">
                        {Array.from({ length: columns }).map((_, i) => (
                            <Skeleton key={i} className="h-6 flex-1 bg-slate-200" />
                        ))}
                    </div>
                    {/* Table Rows */}
                    {Array.from({ length: rows }).map((_, i) => (
                        <div key={i} className="flex gap-4 py-3 border-b border-slate-50">
                            {Array.from({ length: columns }).map((_, j) => (
                                <Skeleton key={j} className="h-4 flex-1" />
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
