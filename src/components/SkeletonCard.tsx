import { Skeleton } from "@/components/ui/skeleton";

const SkeletonCard = () => {
  return (
    <div className="relative group bg-card rounded-xl border border-border/50 overflow-hidden flex flex-col h-full">
      {/* Image Skeleton */}
      <Skeleton className="aspect-square w-full" />
      
      {/* Content Skeleton */}
      <div className="p-3 sm:p-4 flex flex-col flex-grow">
        <div className="space-y-2 sm:space-y-3 flex-grow">
          {/* Category Skeleton */}
          <Skeleton className="h-6 w-20 rounded-full" />
          
          {/* Title Skeleton */}
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-3/4" />
          
          {/* Description Skeleton */}
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
          
          {/* Price Skeleton */}
          <div className="flex items-center justify-between pt-1">
            <div className="space-y-1">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-6 w-32" />
            </div>
          </div>
        </div>
        
        {/* Button Skeleton */}
        <div className="mt-4">
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
};

export default SkeletonCard;