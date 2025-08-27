import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Eye, ShoppingCart, Heart, Star, Minus, Plus, 
  Truck, Shield, RotateCcw, Check 
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useShopify } from "@/contexts/ShopifyContext";
import { formatPrice } from "@/lib/shopify";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Product {
  id: string;
  title: string;
  description?: string;
  price: number;
  compare_at_price?: number;
  images?: any[];
  variants?: any[];
  product_type?: string;
  vendor?: string;
  available?: boolean;
  tags?: string[];
  default_variant_id?: string;
}

interface EnhancedQuickViewProps {
  product: Product;
  trigger?: React.ReactNode;
  className?: string;
}

const EnhancedQuickView = ({ product, trigger, className }: EnhancedQuickViewProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { addToCart } = useShopify();

  const currentVariant = product.variants?.[selectedVariant] || null;
  const variantId = currentVariant?.id || product.default_variant_id;
  const currentPrice = currentVariant?.price || product.price;
  const comparePrice = currentVariant?.compareAtPrice || product.compare_at_price;
  const discount = comparePrice && currentPrice ? Math.round(((comparePrice - currentPrice) / comparePrice) * 100) : 0;

  const handleAddToCart = async () => {
    if (!product.available) return;
    
    setIsLoading(true);
    try {
      if (variantId && variantId.includes('gid://shopify')) {
        await addToCart(variantId, quantity);
        toast({
          title: "Produto adicionado!",
          description: `${product.title} foi adicionado ao seu carrinho.`,
          duration: 3000,
        });
        setIsOpen(false);
      } else {
        toast({
          title: "Produto não disponível",
          description: "Este produto ainda não está disponível para compra online.",
          duration: 4000,
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Erro ao adicionar",
        description: "Não foi possível adicionar o produto ao carrinho.",
        duration: 3000,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    toast({
      title: isLiked ? "Removido dos favoritos" : "Adicionado aos favoritos",
      description: product.title,
      duration: 2000,
    });
  };

  const features = [
    { icon: Truck, text: "Frete grátis acima de R$ 2.500", available: true },
    { icon: Shield, text: "Garantia internacional", available: true },
    { icon: RotateCcw, text: "Troca em 30 dias", available: true },
    { icon: Check, text: "Produto autêntico", available: true },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button
            variant="outline"
            size="icon"
            className={cn("rounded-full", className)}
          >
            <Eye className="h-4 w-4" />
          </Button>
        )}
      </DialogTrigger>
      
      <DialogContent className="max-w-4xl max-h-[90vh] p-0">
        <ScrollArea className="max-h-[90vh]">
          <div className="grid md:grid-cols-2 gap-0">
            {/* Product Images */}
            <div className="relative">
              <div className="aspect-square bg-muted flex items-center justify-center">
                {product.images && product.images.length > 0 ? (
                  <img
                    src={product.images[0].src || product.images[0]}
                    alt={product.title}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="text-muted-foreground">
                    <Eye className="w-12 h-12" />
                  </div>
                )}
              </div>
              
              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {!product.available && (
                  <Badge variant="destructive">Indisponível</Badge>
                )}
                {discount > 0 && (
                  <Badge variant="destructive">-{discount}%</Badge>
                )}
                {product.tags?.includes('new') && (
                  <Badge className="bg-primary">Novo</Badge>
                )}
              </div>
            </div>

            {/* Product Details */}
            <div className="p-6 flex flex-col">
              <DialogHeader className="text-left p-0 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {product.vendor && (
                      <Badge variant="secondary" className="mb-2">
                        {product.vendor}
                      </Badge>
                    )}
                    <DialogTitle className="text-xl font-bold leading-tight">
                      {product.title}
                    </DialogTitle>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleLike}
                    className={cn(
                      "ml-2 rounded-full",
                      isLiked ? "text-red-500" : "text-muted-foreground"
                    )}
                  >
                    <Heart className={cn("h-5 w-5", isLiked && "fill-current")} />
                  </Button>
                </div>

                {/* Rating */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={cn(
                          "w-4 h-4",
                          i < 4 ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"
                        )}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-muted-foreground">(4.5)</span>
                </div>

                {/* Price */}
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-bold text-foreground">
                      {formatPrice(currentPrice)}
                    </span>
                    {comparePrice && comparePrice > currentPrice && (
                      <span className="text-lg text-muted-foreground line-through">
                        {formatPrice(comparePrice)}
                      </span>
                    )}
                  </div>
                  {discount > 0 && (
                    <p className="text-sm text-green-600 font-medium">
                      Economize {formatPrice(comparePrice! - currentPrice)}
                    </p>
                  )}
                </div>
              </DialogHeader>

              <Separator className="my-4" />

              {/* Variants */}
              {product.variants && product.variants.length > 1 && (
                <div className="space-y-3">
                  <h4 className="font-medium">Opções:</h4>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((variant, index) => (
                      <Button
                        key={variant.id}
                        variant={selectedVariant === index ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedVariant(index)}
                        className="text-xs"
                      >
                        {variant.title}
                      </Button>
                    ))}
                  </div>
                  <Separator />
                </div>
              )}

              {/* Description */}
              {product.description && (
                <div className="space-y-2">
                  <h4 className="font-medium">Descrição:</h4>
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {product.description}
                  </p>
                  <Separator className="my-4" />
                </div>
              )}

              {/* Features */}
              <div className="space-y-3">
                <h4 className="font-medium">Benefícios:</h4>
                <div className="grid grid-cols-2 gap-2">
                  {features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <feature.icon className="w-4 h-4 text-primary" />
                      <span className="text-xs text-muted-foreground">
                        {feature.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-auto pt-6 space-y-4">
                {/* Quantity Selector */}
                <div className="flex items-center justify-between">
                  <span className="font-medium">Quantidade:</span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center text-sm font-medium">
                      {quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setQuantity(quantity + 1)}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                {/* Add to Cart Button */}
                <Button
                  onClick={handleAddToCart}
                  disabled={isLoading || !product.available}
                  className="w-full bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80"
                  size="lg"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      Adicionando...
                    </div>
                  ) : !product.available ? (
                    "Indisponível"
                  ) : (
                    <div className="flex items-center gap-2">
                      <ShoppingCart className="w-4 h-4" />
                      Adicionar ao Carrinho
                    </div>
                  )}
                </Button>

                {/* View Full Product */}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    window.location.href = `/produto/${product.id}`;
                  }}
                >
                  Ver Produto Completo
                </Button>
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default EnhancedQuickView;