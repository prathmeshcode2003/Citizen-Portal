import { Skeleton } from "@/components/common/Skeleton";

export function FilterSkeleton() {
    return (
        <div className="bg-white p-3 rounded-xl shadow-sm border border-blue-100 mb-4 space-y-4">
            <div className="flex flex-col md:flex-row gap-4 justify-between">
                <Skeleton className="h-10 w-1/3 rounded-lg" />
                <div className="flex gap-2">
                    <Skeleton className="h-10 w-32 rounded-lg" />
                    <Skeleton className="h-10 w-32 rounded-lg" />
                </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-10 w-full rounded-lg" />
                ))}
            </div>
        </div>
    );
}
