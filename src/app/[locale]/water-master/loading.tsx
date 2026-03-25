import { PageHeaderSkeleton } from "@/components/common/skeletons/PageHeaderSkeleton";
import { StatsSkeleton } from "@/components/common/skeletons/StatsSkeleton";
import { FilterSkeleton } from "@/components/common/skeletons/FilterSkeleton";
import { TableSkeleton } from "@/components/common/skeletons/TableSkeleton";


export default function Loading() {
    return (
        <div className="flex-1 h-full overflow-hidden p-2 md:p-3 bg-gradient-to-br from-[#F8FBFF] via-[#EEF5FC] to-[#E9F1FA]">
            <div className="max-w-[1800px] mx-auto w-full">
                <PageHeaderSkeleton />
                <StatsSkeleton />
                <FilterSkeleton />
                <TableSkeleton />
            </div>
        </div>
    );
}
