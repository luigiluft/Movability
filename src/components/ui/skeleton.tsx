import { cn } from "@/lib/utils"

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-muted relative overflow-hidden",
        "before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer",
        "before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent",
        className
      )}
      {...props}
    />
  )
}

// Product Card Skeleton
function ProductCardSkeleton() {
  return (
    <div className="group bg-card rounded-xl overflow-hidden border border-border/50 shadow-card">
      {/* Image skeleton */}
      <div className="aspect-[4/3] bg-muted relative overflow-hidden">
        <Skeleton className="w-full h-full" />
      </div>
      
      {/* Content skeleton */}
      <div className="p-6 space-y-4">
        {/* Category badge */}
        <Skeleton className="h-6 w-20 rounded-full" />
        
        {/* Title */}
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-3/4" />
        
        {/* Description */}
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        
        {/* Price and discount */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-baseline gap-3">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-5 w-16" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
        
        {/* Button */}
        <Skeleton className="h-12 w-full rounded-full mt-6" />
      </div>
    </div>
  )
}

// Brand Card Skeleton
function BrandCardSkeleton() {
  return (
    <div className="aspect-[4/3] rounded-xl overflow-hidden bg-card border border-border/50 hover:shadow-card-hover transition-all duration-300">
      <div className="h-full flex items-center justify-center p-6">
        <Skeleton className="w-28 h-14 rounded-lg" />
      </div>
    </div>
  )
}

export { Skeleton, ProductCardSkeleton, BrandCardSkeleton }
