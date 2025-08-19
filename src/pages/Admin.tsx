import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Helmet } from 'react-helmet-async';
import { DebugConsole } from '@/components/DebugConsole';
import { ShopifyStatus } from '@/components/ShopifyStatus';
import { ConfigurationStatus } from '@/components/ConfigurationStatus';

const Admin = () => {
  const { toast } = useToast();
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
      const response = await supabase.functions.invoke('sync-shopify-products');
      
      if (response.error) throw response.error;

      toast({
        title: 'Sincronização iniciada!',
        description: 'Os produtos estão sendo sincronizados com o Shopify.',
      });
    } catch (error) {
      toast({
        title: 'Erro na sincronização',
        description: 'Não foi possível sincronizar os produtos.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Helmet>
          <title>Admin Login - Loja de Bicicletas</title>
        </Helmet>
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Login Administrativo</CardTitle>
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

  return (
    <div className="min-h-screen bg-background p-4">
      <Helmet>
        <title>Painel Administrativo - Loja de Bicicletas</title>
      </Helmet>
      
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Painel Administrativo</h1>
          <Button 
            variant="outline" 
            onClick={() => {
              localStorage.removeItem('admin-token');
              setAuthenticated(false);
            }}
          >
            Sair
          </Button>
        </div>

        <Tabs defaultValue="shopify" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="shopify">Configuração Shopify</TabsTrigger>
            <TabsTrigger value="products">Produtos</TabsTrigger>
            <TabsTrigger value="appearance">Aparência</TabsTrigger>
            <TabsTrigger value="debug">Debug</TabsTrigger>
          </TabsList>

          <TabsContent value="shopify" className="space-y-6">
            <ConfigurationStatus 
              config={shopifyConfig}
              onTestComplete={(success) => {
                console.log('📊 Teste de integração concluído:', success ? 'Sucesso' : 'Falhou');
              }}
            />
            
            <ShopifyStatus config={shopifyConfig} />
            
            <Card>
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
                    />
                  </div>
                  <div>
                    <Label htmlFor="store_name">Nome da Loja</Label>
                    <Input
                      id="store_name"
                      value={shopifyConfig.store_name}
                      onChange={(e) => setShopifyConfig(prev => ({ ...prev, store_name: e.target.value }))}
                      placeholder="Minha Loja de Bicicletas"
                    />
                  </div>
                  <div>
                    <Label htmlFor="currency">Moeda</Label>
                    <Input
                      id="currency"
                      value={shopifyConfig.currency}
                      onChange={(e) => setShopifyConfig(prev => ({ ...prev, currency: e.target.value }))}
                      placeholder="BRL"
                    />
                  </div>
                  <div>
                    <Label htmlFor="domain">Domínio Personalizado</Label>
                    <Input
                      id="domain"
                      value={shopifyConfig.domain}
                      onChange={(e) => setShopifyConfig(prev => ({ ...prev, domain: e.target.value }))}
                      placeholder="www.minhaloja.com.br"
                    />
                  </div>
                  <div>
                    <Label htmlFor="logo_url">URL do Logo</Label>
                    <Input
                      id="logo_url"
                      value={shopifyConfig.logo_url}
                      onChange={(e) => setShopifyConfig(prev => ({ ...prev, logo_url: e.target.value }))}
                      placeholder="https://..."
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
          </TabsContent>

          <TabsContent value="products" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Gerenciamento de Produtos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  Sincronize os produtos da sua loja Shopify para que apareçam no site.
                </p>
                <Button onClick={syncProducts} disabled={loading}>
                  {loading ? 'Sincronizando...' : 'Sincronizar Produtos'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="appearance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Personalização da Aparência</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="primary_color">Cor Primária</Label>
                    <Input
                      id="primary_color"
                      type="color"
                      value={shopifyConfig.primary_color}
                      onChange={(e) => setShopifyConfig(prev => ({ ...prev, primary_color: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="secondary_color">Cor Secundária</Label>
                    <Input
                      id="secondary_color"
                      type="color"
                      value={shopifyConfig.secondary_color}
                      onChange={(e) => setShopifyConfig(prev => ({ ...prev, secondary_color: e.target.value }))}
                    />
                  </div>
                </div>
                <Button onClick={saveShopifyConfig} disabled={loading}>
                  {loading ? 'Salvando...' : 'Salvar Aparência'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="debug" className="space-y-6">
            <DebugConsole />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Admin;