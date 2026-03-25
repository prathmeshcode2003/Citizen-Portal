import { Skeleton } from "@/components/common/Skeleton";

interface StatsSkeletonProps {
    count?: number;
}

export function StatsSkeleton({ count = 4 }: StatsSkeletonProps) {
    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            {Array.from({ length: count }).map((_, i) => (
                <div
                    key={i}
                    className="bg-white p-4 rounded-xl shadow-sm border border-blue-100 space-y-2"
                >
                    <div className="flex justify-between items-center">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-8 w-8 rounded-full" />
                    </div>
                    <Skeleton className="h-8 w-16" />
                </div>
            ))}
        </div>
    );
}
