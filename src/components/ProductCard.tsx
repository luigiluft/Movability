import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Eye, ShoppingCart, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useShopify } from "@/contexts/ShopifyContext";
import EnhancedQuickView from "./EnhancedQuickView";

interface ProductCardProps {
  id?: string;
  variantId?: string; // Add variant ID prop for cart functionality
  image: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  isNew?: boolean;
  isHotDeal?: boolean;
  category: string;
  rating?: number;
  reviews?: number;
  inStock?: boolean;
  stockCount?: number;
}

const ProductCard = ({ 
  id,
  variantId,
  image, 
  title, 
  description, 
  price, 
  originalPrice, 
  discount, 
  isNew, 
  isHotDeal,
  category,
  rating,
  reviews,
  inStock = true,
  stockCount
}: ProductCardProps) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { addToCart } = useShopify();

  const handleLike = () => {
    setIsLiked(!isLiked);
    toast({
      title: isLiked ? "Removido dos favoritos" : "Adicionado aos favoritos",
      description: title,
      duration: 2000,
    });
  };

  const handleAddToCart = async () => {
    if (!inStock) return;
    
    setIsLoading(true);
    try {
      console.log('🛒 Adding to cart with variant ID:', variantId, 'for product:', title);
      
      // Use the variant ID for adding to cart
      if (variantId && variantId.includes('gid://shopify')) {
        console.log('✅ Using Shopify variant ID:', variantId);
        await addToCart(variantId, 1);
        toast({
          title: "Produto adicionado!",
          description: `${title} foi adicionado ao seu carrinho.`,
          duration: 3000,
        });
      } else {
        console.log('⚠️ No valid Shopify variant ID found:', variantId);
        toast({
          title: "Produto não disponível",
          description: "Este produto ainda não está disponível para compra online. Execute a sincronização.",
          duration: 4000,
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('❌ Error adding to cart:', error);
      toast({
        title: "Erro ao adicionar",
        description: "Não foi possível adicionar o produto ao carrinho. Tente novamente.",
        duration: 3000,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      // Handle card click for keyboard navigation
    }
  };

  const productData = {
    id: id || title.toLowerCase().replace(/\s+/g, '-'),
    image,
    title,
    description,
    price,
    originalPrice,
    discount,
    isNew,
    isHotDeal,
    category,
    rating,
    reviews,
    inStock,
    stockCount,
    features: [
      "Quadro de carbono premium",
      "Componentes de alta performance", 
      "Geometria otimizada para conforto",
      "Garantia internacional"
    ]
  };

  return (
    <article 
      ref={cardRef}
      className="relative group bg-card rounded-xl border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-xl overflow-hidden flex flex-col h-full focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      role="article"
      aria-labelledby={`product-title-${productData.id}`}
    >
      {/* Product Image */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        {!imageLoaded && (
          <div className="absolute inset-0 bg-muted animate-pulse" />
        )}
        <img
          src={image}
          alt={`${title} - Imagem do produto`}
          className={cn(
            "w-full h-full object-contain object-center bg-white transition-all duration-500 group-hover:scale-105",
            imageLoaded ? "opacity-100" : "opacity-0"
          )}
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
        />
        
        {/* Stock Overlay */}
        {!inStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <Badge variant="destructive" className="text-sm font-semibold">
              Fora de Estoque
            </Badge>
          </div>
        )}
        
        {/* Mobile-Optimized Badges */}
        <div className="absolute top-2 sm:top-3 left-2 sm:left-3 flex flex-col gap-1 sm:gap-2 z-10">
          {isNew && (
            <Badge className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground text-xs font-bold px-2 py-1 border border-primary/20 shadow-sm">
              <span className="hidden sm:inline">✨ Novo</span>
              <span className="sm:hidden">Novo</span>
            </Badge>
          )}
          {isHotDeal && (
            <Badge className="bg-gradient-to-r from-accent to-accent/80 text-accent-foreground text-xs font-bold px-2 py-1 border border-accent/20 shadow-sm">
              <span className="hidden sm:inline">🔥 Hot Deal</span>
              <span className="sm:hidden">Hot</span>
            </Badge>
          )}
          {discount && discount > 0 && (
            <Badge variant="destructive" className="text-xs font-bold px-2 py-1 shadow-sm">
              -{discount}%
            </Badge>
          )}
        </div>

        {/* Mobile-Friendly Action Buttons */}
        <div className="absolute top-2 sm:top-3 right-2 sm:right-3 flex flex-col gap-1 sm:gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLike}
            className={cn(
              "min-w-[44px] min-h-[44px] w-10 h-10 sm:w-10 sm:h-10 rounded-full border border-border/50 bg-background/90 backdrop-blur-sm transition-all duration-200 hover:scale-110 touch-target",
              isLiked 
                ? "text-red-500 border-red-500/50 bg-red-50" 
                : "text-muted-foreground hover:text-foreground"
            )}
            aria-label={isLiked ? "Remover dos favoritos" : "Adicionar aos favoritos"}
          >
            <Heart className={cn("h-4 w-4 sm:h-4 sm:w-4", isLiked && "fill-current")} />
          </Button>
          
          <EnhancedQuickView
            product={{
              id: id || title.toLowerCase().replace(/\s+/g, '-'),
              title,
              description,
              price,
              compare_at_price: originalPrice,
              images: image ? [{ src: image }] : [],
              product_type: category,
              available: inStock,
              default_variant_id: variantId,
            }}
            trigger={
              <Button
                variant="ghost"
                size="icon"
                className="min-w-[44px] min-h-[44px] w-10 h-10 sm:w-10 sm:h-10 rounded-full border border-border/50 bg-background/90 backdrop-blur-sm text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-110 touch-target"
                aria-label="Ver produto"
              >
                <Eye className="h-4 w-4 sm:h-4 sm:w-4" />
              </Button>
            }
          />
        </div>
      </div>

      {/* Product Info - Flex grow to push button to bottom */}
      <div className="p-3 sm:p-4 flex flex-col flex-grow">
        <div className="space-y-2 sm:space-y-3 flex-grow">
          {/* Category & Stock Status */}
          <div className="flex items-center justify-between">
            {category && (
              <Badge className="bg-primary/10 text-primary text-xs font-semibold px-2 py-1 rounded-full uppercase tracking-wide">
                {category}
              </Badge>
            )}
            {inStock && stockCount && (
              <span className="text-xs text-muted-foreground">
                {stockCount} em estoque
              </span>
            )}
          </div>
          
          {/* Mobile-Optimized Title */}
          <h3 
            id={`product-title-${productData.id}`}
            className="font-semibold text-foreground line-clamp-2 leading-snug text-sm sm:text-base md:text-lg"
          >
            {title}
          </h3>
          
          {/* Mobile-Friendly Rating */}
          {rating && rating > 0 && (
            <div className="flex items-center gap-1">
              <div className="flex items-center">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      "w-3 h-3 sm:w-4 sm:h-4",
                      i < Math.floor(rating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-muted-foreground/30"
                    )}
                  />
                ))}
              </div>
              <span className="text-xs sm:text-sm text-muted-foreground">
                ({reviews || 0})
              </span>
            </div>
          )}
          
          {/* Responsive Description */}
          {description && (
            <p className="text-xs sm:text-sm md:text-base text-muted-foreground line-clamp-2 leading-relaxed">
              {description}
            </p>
          )}
          
          {/* Mobile-Optimized Price Section */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex flex-col gap-1">
              {originalPrice && originalPrice > price && (
                <span className="text-xs sm:text-sm text-muted-foreground line-through">
                  R$ {originalPrice.toLocaleString('pt-BR')}
                </span>
              )}
              <span className="text-base sm:text-lg md:text-xl font-bold text-foreground">
                R$ {price.toLocaleString('pt-BR')}
              </span>
              {originalPrice && originalPrice > price && (
                <span className="text-xs sm:text-sm text-green-600 font-medium">
                  Economize R$ {(originalPrice - price).toLocaleString('pt-BR')}
                </span>
              )}
            </div>
          </div>
        </div>
        
        {/* Mobile-First Add to Cart Button */}
        <div className="mt-3 sm:mt-4">
          <Button
            onClick={handleAddToCart}
            disabled={isLoading || !inStock}
            className={cn(
              "w-full bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 text-primary-foreground font-semibold shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105 min-h-[48px] sm:min-h-[44px] touch-target",
              !inStock && "opacity-50 cursor-not-allowed"
            )}
            size="sm"
            aria-label={`Adicionar ${title} ao carrinho`}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 sm:w-4 sm:h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                <span className="text-sm sm:text-sm">Adicionando...</span>
              </div>
            ) : !inStock ? (
              <span className="text-sm sm:text-sm">Indisponível</span>
            ) : (
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 sm:w-4 sm:h-4" />
                <span className="text-sm sm:text-sm font-medium">Adicionar ao Carrinho</span>
              </div>
            )}
          </Button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;