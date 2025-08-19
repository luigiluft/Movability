import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Eye, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  image: string;
  title: string;
  description: string;
  price: string;
  originalPrice?: string;
  discount?: string;
  isNew?: boolean;
  isHotDeal?: boolean;
  category: string;
}

const ProductCard = ({ 
  image, 
  title, 
  description, 
  price, 
  originalPrice, 
  discount, 
  isNew, 
  isHotDeal,
  category 
}: ProductCardProps) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleAddToCart = async () => {
    setIsLoading(true);
    // Simulate loading
    await new Promise(resolve => setTimeout(resolve, 800));
    setIsLoading(false);
  };

  return (
    <div className="group relative bg-card rounded-xl overflow-hidden border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-card-hover">
      {/* Sober Badges */}
      <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
        {isNew && (
          <Badge className="bg-brand-dark text-white border border-brand-grey/20 text-xs font-medium px-3 py-1">
            New
          </Badge>
        )}
        {isHotDeal && (
          <Badge className="bg-brand-grey text-white border border-brand-dark/20 text-xs font-medium px-3 py-1">
            Hot Deal
          </Badge>
        )}
        {discount && (
          <Badge className="bg-brand-green text-white border border-brand-green/20 text-xs font-medium px-3 py-1">
            -{discount}
          </Badge>
        )}
      </div>

      {/* Elegant Quick Actions */}
      <div className="absolute top-4 right-4 z-20 opacity-0 group-hover:opacity-100 transition-all duration-300">
        <div className="flex flex-col gap-2">
          <Button 
            size="icon" 
            variant="secondary" 
            className={cn(
              "h-9 w-9 rounded-full bg-white/90 backdrop-blur-sm border border-border/20 shadow-sm hover:shadow-card transition-all duration-200",
              isLiked && "bg-brand-green text-white hover:bg-brand-green/90"
            )}
            onClick={() => setIsLiked(!isLiked)}
          >
            <Heart className={cn("h-4 w-4 transition-all duration-200", isLiked && "fill-current")} />
          </Button>
          <Button 
            size="icon" 
            variant="secondary" 
            className="h-9 w-9 rounded-full bg-white/90 backdrop-blur-sm border border-border/20 shadow-sm hover:shadow-card transition-all duration-200"
          >
            <Eye className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Clean Image Container */}
      <div className="aspect-[4/3] overflow-hidden bg-gradient-subtle relative">
        <img 
          src={image} 
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />
        {/* Subtle Overlay on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      {/* Premium Content */}
      <div className="p-6 space-y-4">
        {/* Category with elegant styling */}
        <div className="flex items-center gap-2">
          <Badge 
            variant="outline" 
            className="text-xs px-3 py-1 bg-gradient-subtle border-primary/20 text-primary font-medium rounded-full"
          >
            {category}
          </Badge>
        </div>
        
        {/* Title with premium typography */}
        <h3 className="font-bold text-xl leading-tight mb-3 line-clamp-2 group-hover:text-primary transition-colors duration-300">
          {title}
        </h3>
        
        {/* Description with better spacing */}
        <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2">
          {description}
        </p>
        
        {/* Premium Price Display */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-baseline gap-3">
            <span className="font-bold text-2xl text-primary">{price}</span>
            {originalPrice && (
              <span className="text-muted-foreground line-through text-base">
                {originalPrice}
              </span>
            )}
          </div>
          {discount && (
            <div className="text-brand-green font-semibold text-sm bg-brand-green/10 px-3 py-1 rounded-full border border-brand-green/20">
              Save {discount}
            </div>
          )}
        </div>
        
        {/* Clean Interactive Button */}
        <Button 
          className={cn(
            "w-full mt-6 h-11 font-semibold text-base",
            "bg-primary hover:bg-primary/90",
            "opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0",
            "transition-all duration-300 shadow-sm hover:shadow-card",
            "disabled:opacity-50 disabled:cursor-not-allowed"
          )}
          onClick={handleAddToCart}
          disabled={isLoading}
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Adding...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" />
              Add to Cart
            </div>
          )}
        </Button>
      </div>
    </div>
  );
};

export default ProductCard;