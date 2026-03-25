import { Skeleton } from "@/components/common/Skeleton";

export function PageHeaderSkeleton() {
    return (
        <div className="relative bg-white/50 p-1.5 md:p-2 rounded-lg mb-2 md:mb-3 shadow-sm overflow-hidden h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <div className="space-y-1">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-32" />
                </div>
            </div>
            <div className="flex gap-2">
                <Skeleton className="h-9 w-24 rounded-md" />
                <Skeleton className="h-9 w-24 rounded-md" />
            </div>
        </div>
    );
}
