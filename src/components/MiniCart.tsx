import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, X, Plus, Minus, ShoppingBag } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useShopify } from "@/contexts/ShopifyContext";
import { formatPrice } from "@/lib/shopify";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";

const MiniCart = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { cart, cartCount, removeFromCart, updateCartItem, checkout } = useShopify();

  // Calculate cart total
  const cartTotal = cart?.lineItems?.reduce((total, item) => {
    return total + (parseFloat(item.variant.price.amount) * item.quantity);
  }, 0) || 0;

  const handleQuantityUpdate = async (lineItemId: string, newQuantity: number) => {
    if (newQuantity === 0) {
      await removeFromCart(lineItemId);
    } else {
      await updateCartItem(lineItemId, newQuantity);
    }
  };

  const handleCheckout = () => {
    setIsOpen(false);
    checkout();
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="relative hover:bg-accent/50"
        >
          <ShoppingCart className="h-5 w-5" />
          {cartCount > 0 && (
            <Badge 
              className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs bg-primary text-primary-foreground"
            >
              {cartCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      
      <SheetContent className="w-full sm:max-w-lg flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            Seu Carrinho ({cartCount})
          </SheetTitle>
          <SheetDescription>
            {cartCount === 0 
              ? "Seu carrinho está vazio" 
              : `${cartCount} ${cartCount === 1 ? 'item' : 'itens'} no seu carrinho`
            }
          </SheetDescription>
        </SheetHeader>

        {cartCount === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center">
              <ShoppingCart className="w-10 h-10 text-muted-foreground" />
            </div>
            <div>
              <p className="text-lg font-medium text-foreground">Carrinho vazio</p>
              <p className="text-sm text-muted-foreground">Adicione produtos para começar</p>
            </div>
            <Button 
              onClick={() => setIsOpen(false)}
              className="w-full"
            >
              Continuar Comprando
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 -mx-6 px-6">
              <div className="space-y-4">
                {cart?.lineItems?.map((item) => (
                  <div key={item.id} className="flex gap-3 py-3 border-b border-border/50">
                    <div className="w-16 h-16 bg-muted rounded-lg flex-shrink-0 overflow-hidden">
                      {item.variant.image && (
                        <img
                          src={item.variant.image.src}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm line-clamp-2 text-foreground">
                        {item.title}
                      </h4>
                      {item.variant.title !== 'Default Title' && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {item.variant.title}
                        </p>
                      )}
                      
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => handleQuantityUpdate(item.id, item.quantity - 1)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="text-sm font-medium w-8 text-center">
                            {item.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => handleQuantityUpdate(item.id, item.quantity + 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-muted-foreground hover:text-destructive"
                          onClick={() => removeFromCart(item.id)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                      
                      <div className="mt-2 flex justify-between items-center">
                        <span className="text-sm font-bold text-foreground">
                          {formatPrice(parseFloat(item.variant.price.amount) * item.quantity)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatPrice(item.variant.price.amount)} cada
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            <div className="space-y-4 pt-4 border-t border-border">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-foreground">Total:</span>
                <span className="text-xl font-bold text-primary">
                  {formatPrice(cartTotal)}
                </span>
              </div>
              
              <div className="space-y-2">
                <Button 
                  onClick={handleCheckout}
                  className="w-full bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80"
                  size="lg"
                >
                  Finalizar Compra
                </Button>
                
                <Button 
                  variant="outline" 
                  onClick={() => setIsOpen(false)}
                  className="w-full"
                >
                  Continuar Comprando
                </Button>
              </div>
              
              <p className="text-xs text-muted-foreground text-center">
                Frete e impostos calculados no checkout
              </p>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default MiniCart;