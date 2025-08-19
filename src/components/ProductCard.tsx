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
    <div className="group relative bg-card rounded-xl overflow-hidden border border-border/50 hover:border-primary/20 transition-all duration-500 hover:-translate-y-2 hover:shadow-product-hover">
      {/* Premium Glassmorphism Badges */}
      <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
        {isNew && (
          <Badge className="bg-gradient-to-r from-bike-blue/90 to-bike-purple/90 text-white border-0 backdrop-blur-sm shadow-glow animate-pulse-glow">
            ✨ New
          </Badge>
        )}
        {isHotDeal && (
          <Badge className="bg-gradient-to-r from-bike-red/90 to-bike-orange/90 text-white border-0 backdrop-blur-sm shadow-glow animate-glow">
            🔥 Hot Deal
          </Badge>
        )}
        {discount && (
          <Badge className="bg-gradient-to-r from-bike-gold/90 to-bike-orange/90 text-white border-0 backdrop-blur-sm font-bold">
            -{discount}
          </Badge>
        )}
      </div>

      {/* Premium Quick Actions */}
      <div className="absolute top-4 right-4 z-20 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-4 group-hover:translate-x-0">
        <div className="flex flex-col gap-3">
          <Button 
            size="icon" 
            variant="secondary" 
            className={cn(
              "h-10 w-10 rounded-full bg-white/90 backdrop-blur-md border-0 shadow-card hover:shadow-glow transition-all duration-300 hover:scale-110",
              isLiked && "bg-bike-red/90 text-white hover:bg-bike-red"
            )}
            onClick={() => setIsLiked(!isLiked)}
          >
            <Heart className={cn("h-4 w-4 transition-transform duration-300", isLiked && "fill-current scale-110")} />
          </Button>
          <Button 
            size="icon" 
            variant="secondary" 
            className="h-10 w-10 rounded-full bg-white/90 backdrop-blur-md border-0 shadow-card hover:shadow-glow transition-all duration-300 hover:scale-110"
          >
            <Eye className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Premium Image Container */}
      <div className="aspect-[4/3] overflow-hidden bg-gradient-subtle relative">
        <img 
          src={image} 
          alt={title}
          className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700 ease-out"
          loading="lazy"
        />
        {/* Image Overlay on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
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
            <div className="text-bike-red font-bold text-sm bg-bike-red/10 px-2 py-1 rounded-full">
              Save {discount}
            </div>
          )}
        </div>
        
        {/* Premium Interactive Button */}
        <Button 
          className={cn(
            "w-full mt-6 h-12 rounded-full font-semibold text-base",
            "bg-gradient-to-r from-primary to-primary-muted hover:from-primary-muted hover:to-primary",
            "opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0",
            "transition-all duration-500 shadow-glow hover:shadow-glow-hover",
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