import { LogOut, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';

interface AdminHeaderProps {
  onLogout: () => void;
}

export const AdminHeader = ({ onLogout }: AdminHeaderProps) => {
  return (
    <header className="h-16 border-b border-border/40 bg-card/50 backdrop-blur-sm">
      <div className="flex items-center justify-between h-full px-6">
        <div className="flex items-center gap-4">
          <SidebarTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Menu className="h-4 w-4" />
            </Button>
          </SidebarTrigger>
          
          <div>
            <h1 className="font-semibold text-foreground">Painel Administrativo</h1>
            <p className="text-xs text-muted-foreground">Loja de Bicicletas</p>
          </div>
        </div>

        <Button 
          variant="outline"
          size="sm"
          onClick={onLogout}
          className="gap-2 bg-background/50 hover:bg-background"
        >
          <LogOut className="h-4 w-4" />
          Sair
        </Button>
      </div>
    </header>
  );
};