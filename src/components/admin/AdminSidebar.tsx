import { Settings, Package, Users, Palette, Bug, Home, RefreshCw, Layout } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

const adminItems = [
  { title: 'Configuração Shopify', value: 'shopify', icon: Settings },
  { title: 'Produtos', value: 'products', icon: Package },
  { title: 'Seções Dinâmicas', value: 'sections', icon: Layout },
  { title: 'Sincronização', value: 'sync', icon: RefreshCw },
  { title: 'Compradores', value: 'customers', icon: Users },
  { title: 'Aparência', value: 'appearance', icon: Palette },
  { title: 'Debug', value: 'debug', icon: Bug },
];

export function AdminSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  
  const getCurrentTab = () => {
    const searchParams = new URLSearchParams(location.search);
    return searchParams.get('tab') || 'shopify';
  };
  
  const currentTab = getCurrentTab();
  const collapsed = state === 'collapsed';
  
  const isActive = (value: string) => currentTab === value;

  return (
    <Sidebar className="border-r border-border/40" collapsible="icon" variant="sidebar">
      <SidebarContent className="bg-card">
        <div className="p-4">
          {!collapsed && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-foreground">Admin Panel</h2>
              <p className="text-sm text-muted-foreground">Gerenciar loja</p>
            </div>
          )}
          
          <Button
            asChild
            variant="outline"
            size={collapsed ? 'icon' : 'sm'}
            className="w-full mb-4 bg-background/50 hover:bg-background"
          >
            <a href="/" className="flex items-center gap-2">
              <span className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                {!collapsed && <span>Voltar ao Site</span>}
              </span>
            </a>
          </Button>
          
          <Separator className="mb-4" />
        </div>

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1 px-2">
              {adminItems.map((item) => (
                <SidebarMenuItem key={item.value}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={`/admin?tab=${item.value}`} 
                      className={`
                        flex items-center gap-3 px-3 py-2.5 w-full justify-start rounded-lg transition-all duration-200
                        ${isActive(item.value) 
                          ? 'bg-primary text-primary-foreground shadow-sm' 
                          : 'hover:bg-muted/60 text-muted-foreground hover:text-foreground'
                        }
                      `}
                    >
                      <span className="flex items-center gap-3">
                        <item.icon className="h-4 w-4 shrink-0" />
                        {!collapsed && (
                          <span className="font-medium text-sm">{item.title}</span>
                        )}
                      </span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}