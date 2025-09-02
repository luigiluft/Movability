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
import { FeaturedSectionsManagement } from '@/components/admin/FeaturedSectionsManagement';
import { ContentManagement } from '@/components/admin/ContentManagement';
import { AppearanceCustomization } from '@/components/AppearanceCustomization';
import { CustomersManagement } from '@/components/CustomersManagement';
import { ShopifyManagement } from '@/components/admin/ShopifyManagement';
import { SecurityStatus } from '@/components/admin/SecurityStatus';
import { SecurityAuditLogs } from '@/components/admin/SecurityAuditLogs';
import { SecurityMonitoringProvider } from '@/contexts/SecurityMonitoringContext';
import { CustomerSupportManagement } from '@/components/admin/CustomerSupportManagement';

const Admin = () => {
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [authTimeout, setAuthTimeout] = useState<NodeJS.Timeout | null>(null);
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

  // Separate function to check user role with error handling and timeout
  const checkUserRole = async (userId: string): Promise<boolean> => {
    try {
      console.log('🔐 Verificando role do usuário:', userId);
      
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('user_id', userId)
        .single();
      
      if (error) {
        console.error('❌ Erro ao verificar profile:', error);
        return false;
      }
      
      const isAdmin = profile?.role === 'admin';
      console.log('✅ Role verificado:', isAdmin ? 'admin' : 'não admin');
      return isAdmin;
    } catch (error) {
      console.error('❌ Erro na verificação de role:', error);
      return false;
    }
  };

  useEffect(() => {
    let isCheckingInitialAuth = true;
    
    // Set timeout to prevent eternal loading
    const timeout = setTimeout(() => {
      if (isCheckingAuth) {
        console.log('⏰ Timeout de autenticação atingido');
        setIsCheckingAuth(false);
        setAuthenticated(false);
      }
    }, 10000); // 10 second timeout
    
    setAuthTimeout(timeout);
    
    // Initial auth check
    const performInitialAuthCheck = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user && isCheckingInitialAuth) {
          const isAdmin = await checkUserRole(session.user.id);
          setAuthenticated(isAdmin);
          
          if (!isAdmin) {
            console.log('🚫 Usuário não é admin, fazendo logout');
            await supabase.auth.signOut();
          }
        } else {
          setAuthenticated(false);
        }
      } catch (error) {
        console.error('❌ Erro na verificação inicial de auth:', error);
        setAuthenticated(false);
      } finally {
        if (isCheckingInitialAuth) {
          setIsCheckingAuth(false);
          clearTimeout(timeout);
        }
      }
    };
    
    // Set up auth state listener (NO ASYNC QUERIES INSIDE!)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('🔄 Auth state changed:', event, !!session?.user);
        
        // Only handle synchronous state updates here
        if (event === 'SIGNED_OUT') {
          setAuthenticated(false);
          setIsCheckingAuth(false);
        } else if (event === 'SIGNED_IN' && session?.user) {
          // Defer async operations with setTimeout to prevent loops
          setTimeout(async () => {
            try {
              setIsCheckingAuth(true);
              const isAdmin = await checkUserRole(session.user.id);
              setAuthenticated(isAdmin);
              
              if (!isAdmin) {
                console.log('🚫 Usuário logado não é admin, fazendo logout');
                await supabase.auth.signOut();
              }
            } catch (error) {
              console.error('❌ Erro ao verificar admin após login:', error);
              setAuthenticated(false);
            } finally {
              setIsCheckingAuth(false);
            }
          }, 0);
        }
      }
    );

    // Perform initial check
    performInitialAuthCheck();
    loadShopifyConfig();

    return () => {
      isCheckingInitialAuth = false;
      subscription.unsubscribe();
      if (authTimeout) {
        clearTimeout(authTimeout);
      }
    };
  }, []);


  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setIsCheckingAuth(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginData.email,
        password: loginData.password,
      });

      if (error) {
        throw error;
      }

      // Auth state change will handle the admin check automatically
      console.log('✅ Login successful, aguardando verificação de admin...');
      
    } catch (error) {
      console.error('❌ Erro no login:', error);
      toast({
        title: 'Erro no login',
        description: error instanceof Error ? error.message : 'Email ou senha incorretos.',
        variant: 'destructive',
      });
      setIsCheckingAuth(false);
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

      // Log admin action
      await supabase.rpc('log_admin_action', {
        action_type: 'shopify_config_save',
        target_table: 'shopify_config',
        target_id: data?.[0]?.id
      });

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

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setAuthenticated(false);
    toast({
      title: 'Logout realizado com sucesso!',
      description: 'Você foi desconectado do painel administrativo.',
    });
  };

  if (!authenticated || isCheckingAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 flex items-center justify-center p-4">
        <Helmet>
          <title>Admin Login - Loja de Bicicletas</title>
        </Helmet>
        <Card className="w-full max-w-md shadow-xl bg-card/50 backdrop-blur-sm border-border/40">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-semibold">Admin Panel</CardTitle>
            <p className="text-sm text-muted-foreground">
              {isCheckingAuth ? 'Verificando acesso administrativo...' : 'Área administrativa da loja'}
            </p>
          </CardHeader>
          <CardContent>
            {isCheckingAuth ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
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
                    autoComplete="email"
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
                    autoComplete="current-password"
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Entrando...' : 'Entrar'}
                </Button>
              </form>
            )}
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
          <ShopifyManagement
            config={shopifyConfig}
            onConfigChange={setShopifyConfig}
            onSave={saveShopifyConfig}
            loading={loading}
            lastSaved={lastSaved}
          />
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

      case 'support':
        return <CustomerSupportManagement />;

      case 'appearance':
        return <AppearanceCustomization />;

      case 'security':
        return (
          <SecurityMonitoringProvider>
            <div className="space-y-6">
              <SecurityStatus />
              <SecurityAuditLogs />
            </div>
          </SecurityMonitoringProvider>
        );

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
