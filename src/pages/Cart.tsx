import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useShopify } from '@/contexts/ShopifyContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Plus, Minus, Trash2, ShoppingBag, ArrowLeft, CreditCard } from 'lucide-react';
import { formatPrice } from '@/lib/shopify';
import { useToast } from '@/hooks/use-toast';

const Cart = () => {
  const navigate = useNavigate();
  const { cart, updateCartItem, removeFromCart, checkout } = useShopify();
  const { toast } = useToast();
  const [loading, setLoading] = useState<string | null>(null);

  const handleUpdateQuantity = async (lineItemId: string, quantity: number) => {
    if (quantity < 1) return;
    
    setLoading(lineItemId);
    try {
      await updateCartItem(lineItemId, quantity);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar a quantidade.",
        variant: "destructive",
      });
    } finally {
      setLoading(null);
    }
  };

  const handleRemoveItem = async (lineItemId: string) => {
    setLoading(lineItemId);
    try {
      await removeFromCart(lineItemId);
      toast({
        title: "Produto removido",
        description: "O item foi removido do seu carrinho.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível remover o item.",
        variant: "destructive",
      });
    } finally {
      setLoading(null);
    }
  };

  const handleCheckout = () => {
    if (!cart || cart.lineItems.length === 0) return;
    checkout();
  };

  if (!cart) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
        <Footer />
      </>
    );
  }

  const lineItems = cart.lineItems || [];
  const isEmpty = lineItems.length === 0;

  return (
    <>
      <Helmet>
        <title>Carrinho de Compras - Bike Store</title>
        <meta name="description" content="Revise seus itens e finalize sua compra com segurança." />
      </Helmet>

      <Header />
      
      <main className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          {/* Breadcrumb */}
          <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
            <button onClick={() => navigate('/')} className="hover:text-foreground">
              Home
            </button>
            <span>/</span>
            <span className="text-foreground">Carrinho</span>
          </nav>

          {/* Page Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Seu Carrinho</h1>
              <p className="text-muted-foreground">
                {isEmpty ? 'Seu carrinho está vazio' : `${lineItems.length} item(s) no carrinho`}
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => navigate('/')}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Continuar Comprando
            </Button>
          </div>

          {isEmpty ? (
            <div className="text-center py-16">
              <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Seu carrinho está vazio</h2>
              <p className="text-muted-foreground mb-6">
                Adicione alguns produtos ao seu carrinho para continuar
              </p>
              <Button onClick={() => navigate('/')}>
                Explorar Produtos
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-4">
                {lineItems.map((item: any) => (
                  <Card key={item.id}>
                    <CardContent className="p-6">
                      <div className="flex gap-4">
                        {/* Product Image */}
                        <div className="w-24 h-24 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                          <img
                            src={item.variant?.image?.src || '/placeholder.svg'}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Product Details */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-lg mb-1 truncate">
                            {item.title}
                          </h3>
                          <p className="text-sm text-muted-foreground mb-2">
                            {item.variant?.title !== 'Default Title' && item.variant?.title}
                          </p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                                disabled={loading === item.id || item.quantity <= 1}
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="w-12 text-center font-medium">
                                {item.quantity}
                              </span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                                disabled={loading === item.id}
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold">
                                {formatPrice(item.variant?.price)}
                              </div>
                              {item.quantity > 1 && (
                                <div className="text-sm text-muted-foreground">
                                  Total: {formatPrice(parseFloat(item.variant?.price) * item.quantity)}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Remove Button */}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveItem(item.id)}
                          disabled={loading === item.id}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <Card className="sticky top-4">
                  <CardContent className="p-6">
                    <h2 className="text-xl font-semibold mb-4">Resumo do Pedido</h2>
                    
                    <div className="space-y-3 mb-4">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>{formatPrice(cart.subtotalPrice)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Frete</span>
                        <span className="text-green-600">Grátis</span>
                      </div>
                      {cart.totalTax && parseFloat(cart.totalTax) > 0 && (
                        <div className="flex justify-between">
                          <span>Impostos</span>
                          <span>{formatPrice(cart.totalTax)}</span>
                        </div>
                      )}
                    </div>

                    <Separator className="my-4" />

                    <div className="flex justify-between text-lg font-semibold mb-6">
                      <span>Total</span>
                      <span>{formatPrice(cart.totalPrice)}</span>
                    </div>

                    <Button
                      onClick={handleCheckout}
                      className="w-full gap-2"
                      size="lg"
                    >
                      <CreditCard className="h-4 w-4" />
                      Finalizar Compra
                    </Button>

                    {/* Trust Indicators */}
                    <div className="mt-6 space-y-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <span>Compra 100% segura</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <span>Frete grátis acima de R$ 299</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <span>Garantia de 30 dias</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
};

export default Cart;