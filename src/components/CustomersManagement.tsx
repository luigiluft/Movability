import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { formatPrice } from '@/lib/shopify';
import { Download, RefreshCw, Search, Eye, Phone, Mail, MapPin, Copy, ExternalLink, Settings } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert';

interface ShopifyOrder {
  id: string;
  shopify_order_id: string;
  order_number: string | null;
  email: string;
  customer_name: string | null;
  phone: string | null;
  total_price: number | null;
  currency: string | null;
  financial_status: string | null;
  fulfillment_status: string | null;
  line_items: any;
  shipping_address: any;
  billing_address: any;
  customer_data: any;
  created_at: string;
}

export const CustomersManagement = () => {
  const { toast } = useToast();
  const [orders, setOrders] = useState<ShopifyOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<ShopifyOrder | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      // Log admin action for accessing customer data
      try {
        await supabase.rpc('log_admin_action', {
          action_type: 'view_customer_orders',
          target_table: 'shopify_orders'
        });
      } catch (logError) {
        console.warn('Failed to log admin action:', logError);
      }

      // Use regular query - RLS policies will handle security
      const { data, error } = await supabase
        .from('shopify_orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setOrders(data || []);
    } catch (error) {
      console.error('Error loading orders:', error);
      toast({
        title: 'Erro ao carregar pedidos',
        description: 'Não foi possível carregar a lista de compradores.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    const headers = ['Pedido', 'Cliente', 'Email', 'Telefone', 'Total', 'Status', 'Data'];
    const csvData = orders.map(order => [
      order.order_number,
      order.customer_name,
      order.email,
      order.phone || 'N/A',
      formatPrice(order.total_price, order.currency),
      order.financial_status,
      new Date(order.created_at).toLocaleDateString('pt-BR')
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `compradores_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: 'Exportação concluída!',
      description: 'Lista de compradores exportada com sucesso.',
    });
  };

  const filteredOrders = orders.filter(order =>
    (order.customer_name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    order.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (order.order_number?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'paid':
        return 'bg-green-500';
      case 'pending':
        return 'bg-yellow-500';
      case 'cancelled':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const formatAddress = (address: any) => {
    if (!address) return 'N/A';
    return `${address.address1 || ''}, ${address.city || ''} - ${address.province || ''}, ${address.zip || ''}`.replace(/^,\s*/, '');
  };

  const webhookUrl = `https://lamhepmllhvllfltzxbv.supabase.co/functions/v1/shopify-webhook`;

  const copyWebhookUrl = () => {
    navigator.clipboard.writeText(webhookUrl);
    toast({
      title: 'URL copiada!',
      description: 'URL do webhook copiada para a área de transferência.',
    });
  };

  return (
    <div className="space-y-6">
      {/* Webhook Setup Instructions */}
      <Alert>
        <Settings className="h-4 w-4" />
        <AlertTitle>Configuração do Webhook Shopify</AlertTitle>
        <AlertDescription>
          <div className="space-y-2">
            <p>Para capturar automaticamente os dados dos compradores, configure este webhook no Shopify:</p>
            <div className="flex items-center gap-2">
              <code className="text-sm bg-muted px-2 py-1 rounded">{webhookUrl}</code>
              <Button variant="outline" size="sm" onClick={copyWebhookUrl}>
                <Copy className="h-3 w-3" />
              </Button>
            </div>
            <p className="text-sm">
              Configure para os eventos: <strong>Order creation</strong> e <strong>Order payment</strong>
            </p>
          </div>
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Compradores Capturados
            </CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={loadOrders}
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Atualizar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={exportToCSV}
                disabled={orders.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Exportar CSV
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Buscar por nome, email ou número do pedido..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-card p-4 rounded-lg border">
                <div className="text-2xl font-bold">{orders.length}</div>
                <div className="text-sm text-muted-foreground">Total de Pedidos</div>
              </div>
              <div className="bg-card p-4 rounded-lg border">
                <div className="text-2xl font-bold text-green-600">
                  {orders.filter(o => o.financial_status === 'paid').length}
                </div>
                <div className="text-sm text-muted-foreground">Pedidos Pagos</div>
              </div>
              <div className="bg-card p-4 rounded-lg border">
                <div className="text-2xl font-bold">
                  {formatPrice(orders.reduce((sum, o) => sum + (o.total_price || 0), 0), 'BRL')}
                </div>
                <div className="text-sm text-muted-foreground">Valor Total</div>
              </div>
            </div>

            {/* Orders Table */}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Pedido</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Contato</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        Carregando pedidos...
                      </TableCell>
                    </TableRow>
                  ) : filteredOrders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        {orders.length === 0 ? 'Nenhum pedido encontrado. Os pedidos aparecerão aqui automaticamente quando forem realizados no Shopify.' : 'Nenhum pedido encontrado com os filtros aplicados.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">
                          #{order.order_number}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{order.customer_name}</div>
                            <div className="text-sm text-muted-foreground">{order.email}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            {order.phone && (
                              <div className="flex items-center gap-1 text-sm">
                                <Phone className="h-3 w-3" />
                                {order.phone}
                              </div>
                            )}
                            <div className="flex items-center gap-1 text-sm">
                              <Mail className="h-3 w-3" />
                              {order.email}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {formatPrice(order.total_price, order.currency)}
                        </TableCell>
                        <TableCell>
                          <Badge className={`${getStatusColor(order.financial_status)} text-white`}>
                            {order.financial_status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(order.created_at).toLocaleDateString('pt-BR')}
                        </TableCell>
                        <TableCell className="text-right">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setSelectedOrder(order)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>Detalhes do Pedido #{order.order_number}</DialogTitle>
                                <DialogDescription>
                                  Informações completas do pedido e do cliente
                                </DialogDescription>
                              </DialogHeader>
                              {selectedOrder && (
                                <div className="space-y-6">
                                  {/* Customer Info */}
                                  <div>
                                    <h3 className="font-semibold mb-2">Informações do Cliente</h3>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                      <div>
                                        <strong>Nome:</strong> {selectedOrder.customer_name}
                                      </div>
                                      <div>
                                        <strong>Email:</strong> {selectedOrder.email}
                                      </div>
                                      {selectedOrder.phone && (
                                        <div>
                                          <strong>Telefone:</strong> {selectedOrder.phone}
                                        </div>
                                      )}
                                      <div>
                                        <strong>Status:</strong>{' '}
                                        <Badge className={`${getStatusColor(selectedOrder.financial_status)} text-white ml-1`}>
                                          {selectedOrder.financial_status}
                                        </Badge>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Addresses */}
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {selectedOrder.shipping_address && (
                                      <div>
                                        <h3 className="font-semibold mb-2 flex items-center gap-2">
                                          <MapPin className="h-4 w-4" />
                                          Endereço de Entrega
                                        </h3>
                                        <div className="text-sm bg-muted p-3 rounded">
                                          {formatAddress(selectedOrder.shipping_address)}
                                        </div>
                                      </div>
                                    )}
                                    {selectedOrder.billing_address && (
                                      <div>
                                        <h3 className="font-semibold mb-2 flex items-center gap-2">
                                          <MapPin className="h-4 w-4" />
                                          Endereço de Cobrança
                                        </h3>
                                        <div className="text-sm bg-muted p-3 rounded">
                                          {formatAddress(selectedOrder.billing_address)}
                                        </div>
                                      </div>
                                    )}
                                  </div>

                                  {/* Line Items */}
                                  {selectedOrder.line_items && selectedOrder.line_items.length > 0 && (
                                    <div>
                                      <h3 className="font-semibold mb-2">Itens do Pedido</h3>
                                      <div className="border rounded">
                                        <Table>
                                          <TableHeader>
                                            <TableRow>
                                              <TableHead>Produto</TableHead>
                                              <TableHead>Quantidade</TableHead>
                                              <TableHead>Preço</TableHead>
                                            </TableRow>
                                          </TableHeader>
                                          <TableBody>
                                            {selectedOrder.line_items.map((item: any, index: number) => (
                                              <TableRow key={index}>
                                                <TableCell>{item.title}</TableCell>
                                                <TableCell>{item.quantity}</TableCell>
                                                <TableCell>{formatPrice(item.price, selectedOrder.currency)}</TableCell>
                                              </TableRow>
                                            ))}
                                          </TableBody>
                                        </Table>
                                      </div>
                                      <div className="text-right font-semibold mt-2">
                                        Total: {formatPrice(selectedOrder.total_price, selectedOrder.currency)}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};