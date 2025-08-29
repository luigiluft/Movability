import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Helmet } from 'react-helmet-async';
import { useLocation, useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { ProductsTable } from '@/components/admin/ProductsTable';
import { CategoriesTable } from '@/components/admin/CategoriesTable';
import { DebugConsole } from '@/components/DebugConsole';
import { FeaturedSectionsManagement } from '@/components/admin/FeaturedSectionsManagement';
import { ShopifyStatus } from '@/components/ShopifyStatus';
import { ConfigurationStatus } from '@/components/ConfigurationStatus';
import { AppearanceCustomization } from '@/components/AppearanceCustomization';
import { CustomersManagement } from '@/components/CustomersManagement';
import { SyncManagement } from '@/components/admin/SyncManagement';

const Admin = () => {
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [shopifyConfig, setShopifyConfig] = useState({
    store_url: '',
    storefront_access_token: '',
    store_name: '',
    currency: 'BRL',
    domain: '',
    logo_url: '',
    primary_color: '#000000',
    secondary_color: '#666666',
  });
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Get current tab from URL params
  const getCurrentTab = () => {
    const searchParams = new URLSearchParams(location.search);
    return searchParams.get('tab') || 'shopify';
  };

  const setCurrentTab = (tab: string) => {
    navigate(`/admin?tab=${tab}`, { replace: true });
  };

  useEffect(() => {
    checkAuth();
    loadShopifyConfig();
  }, []);

  const checkAuth = async () => {
    // Simple auth check - in production, implement proper admin authentication
    const adminToken = localStorage.getItem('admin-token');
    if (adminToken === 'admin-authenticated') {
      setAuthenticated(true);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Simple hardcoded auth - replace with proper authentication
      if (loginData.email === 'admin@exemplo.com' && loginData.password === 'admin123') {
        localStorage.setItem('admin-token', 'admin-authenticated');
        setAuthenticated(true);
        toast({
          title: 'Login realizado com sucesso!',
          description: 'Bem-vindo à área administrativa.',
        });
      } else {
        throw new Error('Credenciais inválidas');
      }
    } catch (error) {
      toast({
        title: 'Erro no login',
        description: 'Email ou senha incorretos.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const loadShopifyConfig = async () => {
    try {
      const { data } = await supabase
        .from('shopify_config')
        .select('*')
        .single();

      if (data) {
        setShopifyConfig(data);
        setLastSaved(new Date(data.updated_at));
      }
    } catch (error) {
      console.error('Error loading config:', error);
    }
  };

  const runIntegrationTest = async () => {
    try {
      console.log('🧪 Executando teste de integração...');
      
      // Check if configuration exists
      const { data } = await supabase
        .from('shopify_config')
        .select('*')
        .single();

      if (!data?.store_url || !data?.storefront_access_token) {
        return { success: false, message: 'Configuração incompleta' };
      }

      // Try to connect to Shopify
      const { createShopifyClient } = await import('@/lib/shopify');
      const testClient = createShopifyClient({
        domain: data.store_url,
        storefrontAccessToken: data.storefront_access_token,
      });

      // Test basic shop info
      const shop = await testClient.shop.fetchInfo();
      console.log('✅ Informações da loja:', shop.name);
      
      // Test product fetch
      const products = await testClient.product.fetchAll(5);
      console.log('✅ Produtos encontrados:', products.length);
      
      return { 
        success: true, 
        message: `Conectado à ${shop.name} com ${products.length} produtos` 
      };
      
    } catch (error) {
      console.error('❌ Erro no teste de integração:', error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Erro desconhecido' 
      };
    }
  };

  const saveShopifyConfig = async () => {
    console.log('💾 Iniciando salvamento da configuração Shopify...', {
      store_url: shopifyConfig.store_url,
      has_token: !!shopifyConfig.storefront_access_token,
      store_name: shopifyConfig.store_name
    });

    setLoading(true);
    try {
      // Validate required fields
      if (!shopifyConfig.store_url || !shopifyConfig.storefront_access_token) {
        throw new Error('URL da loja e token de acesso são obrigatórios');
      }

      console.log('✅ Validação passou, enviando para Supabase...');

      const { data, error } = await supabase
        .from('shopify_config')
        .upsert([shopifyConfig])
        .select();

      if (error) {
        console.error('❌ Erro do Supabase:', error);
        throw error;
      }

      console.log('✅ Configuração salva com sucesso:', data);

      // Update last saved timestamp
      setLastSaved(new Date());

      // Test integration automatically
      console.log('🔄 Iniciando teste de integração automático...');
      const integrationTest = await runIntegrationTest();
      
      if (integrationTest.success) {
        toast({
          title: 'Configuração salva e testada!',
          description: `✅ ${integrationTest.message}`,
        });
        
        // Reload Shopify context without page reload
        const shopify = (window as any).shopifyContext;
        if (shopify?.reloadConfig) {
          console.log('🔄 Atualizando contexto Shopify...');
          await shopify.reloadConfig();
        }
      } else {
        toast({
          title: 'Configuração salva com problemas',
          description: `⚠️ ${integrationTest.message}`,
          variant: 'destructive',
        });
      }

    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('❌ Falha ao salvar configuração:', errorMsg);
      
      toast({
        title: 'Erro ao salvar',
        description: errorMsg,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const syncProducts = async () => {
    setLoading(true);
    try {
      console.log('🚀 Iniciando sync de produtos e collections...');
      const response = await supabase.functions.invoke('sync-shopify-products');
      
      if (response.error) throw response.error;

      console.log('✅ Sync response:', response.data);

      toast({
        title: 'Sincronização concluída!',
        description: `Produtos e collections sincronizados com sucesso. ${response.data?.message || ''}`,
      });

      // Trigger a window event to notify components to reload
      window.dispatchEvent(new CustomEvent('categoriesUpdated'));
      window.dispatchEvent(new CustomEvent('productsUpdated'));

    } catch (error) {
      console.error('❌ Sync error:', error);
      toast({
        title: 'Erro na sincronização',
        description: error instanceof Error ? error.message : 'Não foi possível sincronizar os produtos.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin-token');
    setAuthenticated(false);
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 flex items-center justify-center p-4">
        <Helmet>
          <title>Admin Login - Loja de Bicicletas</title>
        </Helmet>
        <Card className="w-full max-w-md shadow-xl bg-card/50 backdrop-blur-sm border-border/40">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-semibold">Admin Panel</CardTitle>
            <p className="text-sm text-muted-foreground">Área administrativa da loja</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={loginData.email}
                  onChange={(e) => setLoginData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="admin@exemplo.com"
                  className="bg-background/50"
                  required
                />
              </div>
              <div>
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  value={loginData.password}
                  onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                  placeholder="admin123"
                  className="bg-background/50"
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Entrando...' : 'Entrar'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentTab = getCurrentTab();

  const renderTabContent = () => {
    switch (currentTab) {
      case 'shopify':
        return (
          <div className="space-y-6">
            <ConfigurationStatus 
              config={shopifyConfig}
              onTestComplete={(success) => {
                console.log('📊 Teste de integração concluído:', success ? 'Sucesso' : 'Falhou');
              }}
            />
            
            <ShopifyStatus config={shopifyConfig} />
            
            <Card className="bg-card/50 backdrop-blur-sm border-border/40">
              <CardHeader>
                <CardTitle>Configuração do Shopify</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="store_url">URL da Loja (sem https://)</Label>
                    <Input
                      id="store_url"
                      value={shopifyConfig.store_url}
                      onChange={(e) => setShopifyConfig(prev => ({ ...prev, store_url: e.target.value }))}
                      placeholder="minha-loja.myshopify.com"
                      className="bg-background/50"
                    />
                  </div>
                  <div>
                    <Label htmlFor="storefront_access_token">Storefront Access Token</Label>
                    <Input
                      id="storefront_access_token"
                      type="password"
                      value={shopifyConfig.storefront_access_token}
                      onChange={(e) => setShopifyConfig(prev => ({ ...prev, storefront_access_token: e.target.value }))}
                      placeholder="shpat_..."
                      className="bg-background/50"
                    />
                  </div>
                  <div>
                    <Label htmlFor="store_name">Nome da Loja</Label>
                    <Input
                      id="store_name"
                      value={shopifyConfig.store_name}
                      onChange={(e) => setShopifyConfig(prev => ({ ...prev, store_name: e.target.value }))}
                      placeholder="Minha Loja de Bicicletas"
                      className="bg-background/50"
                    />
                  </div>
                  <div>
                    <Label htmlFor="currency">Moeda</Label>
                    <Input
                      id="currency"
                      value={shopifyConfig.currency}
                      onChange={(e) => setShopifyConfig(prev => ({ ...prev, currency: e.target.value }))}
                      placeholder="BRL"
                      className="bg-background/50"
                    />
                  </div>
                  <div>
                    <Label htmlFor="domain">Domínio Personalizado</Label>
                    <Input
                      id="domain"
                      value={shopifyConfig.domain}
                      onChange={(e) => setShopifyConfig(prev => ({ ...prev, domain: e.target.value }))}
                      placeholder="www.minhaloja.com.br"
                      className="bg-background/50"
                    />
                  </div>
                  <div>
                    <Label htmlFor="logo_url">URL do Logo</Label>
                    <Input
                      id="logo_url"
                      value={shopifyConfig.logo_url}
                      onChange={(e) => setShopifyConfig(prev => ({ ...prev, logo_url: e.target.value }))}
                      placeholder="https://..."
                      className="bg-background/50"
                    />
                  </div>
                </div>
                <Button onClick={saveShopifyConfig} disabled={loading}>
                  {loading ? 'Salvando...' : 'Salvar Configurações'}
                </Button>
                
                {lastSaved && (
                  <div className="text-sm text-muted-foreground mt-2">
                    Última atualização: {lastSaved.toLocaleString('pt-BR')}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );

      case 'products':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <Tabs defaultValue="products" onValueChange={(value) => setCurrentTab(value === 'products' ? 'products' : 'categories')}>
                <TabsList className="bg-muted/50">
                  <TabsTrigger value="products">Produtos</TabsTrigger>
                  <TabsTrigger value="categories">Categorias</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            
            <ProductsTable shopifyConfig={shopifyConfig} />
          </div>
        );

      case 'categories':
        return <CategoriesTable shopifyConfig={shopifyConfig} />;

        case 'sections':
          return <FeaturedSectionsManagement />;
        case 'customers':
        return <CustomersManagement />;

      case 'appearance':
        return <AppearanceCustomization />;

      case 'sync':
        return <SyncManagement />;

      case 'debug':
        return <DebugConsole />;

      default:
        return null;
    }
  };

  return (
    <AdminLayout onLogout={handleLogout}>
      <Helmet>
        <title>Painel Administrativo - Loja de Bicicletas</title>
      </Helmet>
      
      <div>
        {renderTabContent()}
      </div>
    </AdminLayout>
  );
};

export default Admin;