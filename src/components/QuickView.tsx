import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Heart, Eye, ShoppingCart, Star, Truck, Shield, ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuickViewProps {
  product: {
    id: string;
    image: string;
    images?: string[];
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
    features?: string[];
  };
  trigger: React.ReactNode;
}

const QuickView = ({ product, trigger }: QuickViewProps) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const images = product.images || [product.image];
  
  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleAddToCart = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-square bg-muted rounded-lg overflow-hidden">
              <img
                src={images[currentImageIndex]}
                alt={product.title}
                className="w-full h-full object-contain"
                loading="lazy"
              />
              
              {images.length > 1 && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white"
                    onClick={prevImage}
                    aria-label="Imagem anterior"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white"
                    onClick={nextImage}
                    aria-label="Próxima imagem"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </>
              )}
              
              {/* Badges */}
              <div className="absolute top-3 left-3 flex flex-col gap-2">
                {product.isNew && (
                  <Badge className="bg-primary text-primary-foreground">✨ Novo</Badge>
                )}
                {product.isHotDeal && (
                  <Badge variant="destructive">🔥 Hot Deal</Badge>
                )}
                {product.discount && (
                  <Badge variant="destructive">-{product.discount}%</Badge>
                )}
              </div>
            </div>
            
            {/* Image Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {images.map((img, index) => (
                  <button
                    key={index}
                    className={cn(
                      "flex-shrink-0 w-16 h-16 rounded border-2 overflow-hidden",
                      index === currentImageIndex ? "border-primary" : "border-border"
                    )}
                    onClick={() => setCurrentImageIndex(index)}
                  >
                    <img
                      src={img}
                      alt={`${product.title} - ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Header */}
            <div>
              <Badge className="mb-2 bg-primary/10 text-primary">
                {product.category}
              </Badge>
              <h2 className="text-2xl font-bold text-foreground mb-2">
                {product.title}
              </h2>
              
              {/* Rating & Reviews */}
              {product.rating && (
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex items-center">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={cn(
                          "w-4 h-4",
                          i < Math.floor(product.rating!)
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-muted-foreground"
                        )}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-muted-foreground">
                    ({product.reviews || 0} avaliações)
                  </span>
                </div>
              )}
            </div>

            {/* Price */}
            <div className="space-y-1">
              {product.originalPrice && (
                <p className="text-lg text-muted-foreground line-through">
                  R$ {product.originalPrice.toLocaleString('pt-BR')}
                </p>
              )}
              <p className="text-3xl font-bold text-foreground">
                R$ {product.price.toLocaleString('pt-BR')}
              </p>
              {product.originalPrice && (
                <p className="text-sm text-primary font-semibold">
                  Economize R$ {(product.originalPrice - product.price).toLocaleString('pt-BR')}
                </p>
              )}
            </div>

            {/* Stock Status */}
            {product.inStock !== undefined && (
              <div className="flex items-center gap-2">
                <div className={cn(
                  "w-2 h-2 rounded-full",
                  product.inStock ? "bg-green-500" : "bg-red-500"
                )} />
                <span className={cn(
                  "text-sm font-medium",
                  product.inStock ? "text-green-700" : "text-red-700"
                )}>
                  {product.inStock ? 
                    (product.stockCount ? `${product.stockCount} em estoque` : "Em estoque") :
                    "Fora de estoque"
                  }
                </span>
              </div>
            )}

            {/* Description */}
            <p className="text-muted-foreground leading-relaxed">
              {product.description}
            </p>

            {/* Features */}
            {product.features && (
              <div className="space-y-2">
                <h3 className="font-semibold">Características:</h3>
                <ul className="space-y-1">
                  {product.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Trust Indicators */}
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Truck className="w-4 h-4" />
                <span>Frete grátis</span>
              </div>
              <div className="flex items-center gap-1">
                <Shield className="w-4 h-4" />
                <span>Garantia</span>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <div className="flex gap-2">
                <Button
                  onClick={handleAddToCart}
                  disabled={isLoading || !product.inStock}
                  className="flex-1"
                  size="lg"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      Adicionando...
                    </div>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Adicionar ao Carrinho
                    </>
                  )}
                </Button>
                
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setIsLiked(!isLiked)}
                  className={cn(
                    "px-4",
                    isLiked && "border-red-500 text-red-500"
                  )}
                  aria-label={isLiked ? "Remover dos favoritos" : "Adicionar aos favoritos"}
                >
                  <Heart className={cn("w-4 h-4", isLiked && "fill-current")} />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default QuickView;