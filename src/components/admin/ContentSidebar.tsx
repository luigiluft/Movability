import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Menu, 
  Home, 
  FileText, 
  Megaphone, 
  Sparkles, 
  Type, 
  Image as ImageIcon,
  Settings,
  Eye,
  EyeOff,
  ChevronRight
} from 'lucide-react';

interface ContentSidebarProps {
  sections: any[];
  selectedSection: string | null;
  onSectionSelect: (sectionKey: string, mode: 'content' | 'banner' | 'hero') => void;
  loading: boolean;
}

export const ContentSidebar = ({ 
  sections, 
  selectedSection, 
  onSectionSelect, 
  loading 
}: ContentSidebarProps) => {
  
  const getSectionIcon = (sectionType: string) => {
    switch (sectionType) {
      case 'header': return Menu;
      case 'hero': return Sparkles;
      case 'footer': return FileText;
      case 'content': return Home;
      default: return Settings;
    }
  };

  const getSectionContent = (sectionKey: string) => {
    const items = [];
    
    if (sectionKey === 'header') {
      items.push({
        key: 'banner',
        label: 'Banner Promocional',
        icon: Megaphone,
        mode: 'banner' as const,
        description: 'Editar banners promocionais'
      });
      items.push({
        key: 'content',
        label: 'Navegação & Logo',
        icon: Type,
        mode: 'content' as const,
        description: 'Configurações do header'
      });
    } else if (sectionKey === 'hero') {
      items.push({
        key: 'hero',
        label: 'Slides Hero',
        icon: ImageIcon,
        mode: 'hero' as const,
        description: 'Editar slides principais'
      });
      items.push({
        key: 'content',
        label: 'Configurações',
        icon: Settings,
        mode: 'content' as const,
        description: 'Configurações da seção'
      });
    } else {
      items.push({
        key: 'content',
        label: 'Conteúdo',
        icon: Type,
        mode: 'content' as const,
        description: 'Editar textos e conteúdo'
      });
    }
    
    return items;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-xs text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  const groupSectionsByParent = () => {
    const grouped: { [key: string]: any[] } = {};
    const parents: any[] = [];

    sections.forEach(section => {
      if (!section.parent_section) {
        parents.push(section);
        grouped[section.section_key] = sections.filter(s => s.parent_section === section.section_key);
      }
    });

    return { parents, grouped };
  };

  const { parents } = groupSectionsByParent();

  return (
    <>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Estrutura do Site</CardTitle>
        <p className="text-sm text-muted-foreground">
          Navegue pelas seções do seu site
        </p>
      </CardHeader>
      
      <CardContent className="p-0">
        <ScrollArea className="h-[calc(100vh-300px)]">
          <div className="px-6 pb-6 space-y-3">
            {parents.map((parentSection, index) => {
              const SectionIcon = getSectionIcon(parentSection.section_type);
              const sectionItems = getSectionContent(parentSection.section_key);
              
              return (
                <div key={parentSection.id} className="space-y-2">
                  {/* Parent Section Header */}
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                    <div className="p-1.5 rounded-md bg-primary/10">
                      <SectionIcon className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{parentSection.section_title}</h4>
                      <p className="text-xs text-muted-foreground">
                        {sectionItems.length} item{sectionItems.length !== 1 ? 's' : ''} editável{sectionItems.length !== 1 ? 'eis' : ''}
                      </p>
                    </div>
                    <Badge 
                      variant={parentSection.is_active ? 'default' : 'secondary'} 
                      className="text-xs"
                    >
                      {parentSection.is_active ? (
                        <>
                          <Eye className="w-3 h-3 mr-1" />
                          Ativo
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3 h-3 mr-1" />
                          Inativo
                        </>
                      )}
                    </Badge>
                  </div>

                  {/* Section Items */}
                  <div className="ml-4 space-y-1">
                    {sectionItems.map((item) => {
                      const isSelected = selectedSection === parentSection.section_key;
                      const ItemIcon = item.icon;
                      
                      return (
                        <Button
                          key={item.key}
                          variant={isSelected ? "default" : "ghost"}
                          size="sm"
                          onClick={() => onSectionSelect(parentSection.section_key, item.mode)}
                          className={`
                            w-full justify-start gap-3 h-auto py-3 px-3
                            ${isSelected 
                              ? 'bg-primary text-primary-foreground shadow-sm' 
                              : 'hover:bg-muted/60 text-muted-foreground hover:text-foreground'
                            }
                          `}
                        >
                          <div className="flex items-center gap-3 flex-1">
                            <ItemIcon className="w-4 h-4 shrink-0" />
                            <div className="text-left">
                              <div className="text-sm font-medium">{item.label}</div>
                              <div className="text-xs opacity-80">{item.description}</div>
                            </div>
                          </div>
                          <ChevronRight className="w-3 h-3 shrink-0" />
                        </Button>
                      );
                    })}
                  </div>

                  {index < parents.length - 1 && (
                    <Separator className="my-4" />
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </>
  );
};