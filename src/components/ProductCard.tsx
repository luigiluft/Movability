import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Eye, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  image: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount?: number;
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

  const handleLike = () => {
    setIsLiked(!isLiked);
  };

  const handleAddToCart = async () => {
    setIsLoading(true);
    // Simulate loading
    await new Promise(resolve => setTimeout(resolve, 800));
    setIsLoading(false);
  };

  return (
    <div className="relative group bg-card rounded-xl border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg overflow-hidden flex flex-col h-full">
      {/* Product Image */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-contain object-center bg-white transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        
        {/* Vibrant Badges */}
        <div className="absolute top-2 sm:top-3 left-2 sm:left-3 flex flex-col gap-1 sm:gap-2">
          {isNew && (
            <span className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground text-xs font-bold px-2 py-1 rounded-full border border-primary/20 shadow-sm">
              ✨ Novo
            </span>
          )}
          {isHotDeal && (
            <span className="bg-gradient-to-r from-accent to-accent/80 text-accent-foreground text-xs font-bold px-2 py-1 rounded-full border border-accent/20 shadow-sm">
              🔥 Hot Deal
            </span>
          )}
          {discount && (
            <span className="bg-gradient-to-r from-destructive to-destructive/80 text-destructive-foreground text-xs font-bold px-2 py-1 rounded-full border border-destructive/20 shadow-sm">
              -{discount}%
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="absolute top-2 sm:top-3 right-2 sm:right-3 flex flex-col gap-1 sm:gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            onClick={handleLike}
            className={`p-1.5 sm:p-2 rounded-full border border-border/50 bg-background/90 backdrop-blur-sm transition-all duration-200 hover:scale-110 ${
              isLiked 
                ? "text-destructive border-destructive/50 bg-destructive/10" 
                : "text-muted-foreground hover:text-foreground"
            }`}
            aria-label={isLiked ? "Remove from favorites" : "Add to favorites"}
          >
            <Heart className={`h-3 w-3 sm:h-4 sm:w-4 ${isLiked ? "fill-current" : ""}`} />
          </button>
          
          <button
            className="p-1.5 sm:p-2 rounded-full border border-border/50 bg-background/90 backdrop-blur-sm text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-110"
            aria-label="Quick view"
          >
            <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
          </button>
        </div>
      </div>

      {/* Product Info - Flex grow to push button to bottom */}
      <div className="p-3 sm:p-4 flex flex-col flex-grow">
        <div className="space-y-2 sm:space-y-3 flex-grow">
          {/* Category */}
          {category && (
            <span className="inline-block bg-primary/10 text-primary text-xs font-semibold px-2 py-1 rounded-full uppercase tracking-wide">
              {category}
            </span>
          )}
          
          {/* Title */}
          <h3 className="font-semibold text-foreground line-clamp-2 leading-snug text-sm sm:text-base">
            {title}
          </h3>
          
          {/* Description */}
          {description && (
            <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 leading-relaxed">
              {description}
            </p>
          )}
          
          {/* Price Section */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex flex-col gap-1">
              {originalPrice && (
                <span className="text-xs sm:text-sm text-muted-foreground line-through">
                  R$ {originalPrice.toLocaleString('pt-BR')}
                </span>
              )}
              <span className="text-base sm:text-lg font-bold text-foreground">
                R$ {price.toLocaleString('pt-BR')}
              </span>
            </div>
          </div>
        </div>
        
        {/* Add to Cart Button - Always at bottom */}
        <div className="mt-4">
          <Button
            onClick={handleAddToCart}
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 text-primary-foreground font-semibold shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105"
            size="sm"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                <span className="text-xs sm:text-sm">Adicionando...</span>
              </div>
            ) : (
              <span className="text-xs sm:text-sm">Adicionar ao Carrinho</span>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;