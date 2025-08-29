import { useState, useEffect } from 'react';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { BannerPreview } from './BannerPreview';
import { 
  Megaphone, 
  Plus, 
  Trash2, 
  Save, 
  Eye, 
  EyeOff,
  Palette
} from 'lucide-react';

interface PromotionalBanner {
  id?: string;
  title: string;
  background_color: string;
  text_color: string;
  is_active: boolean;
  sort_order: number;
}

interface BannerEditorProps {
  onClose: () => void;
}

export const BannerEditor = ({ onClose }: BannerEditorProps) => {
  const { toast } = useToast();
  const [banners, setBanners] = useState<PromotionalBanner[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadBanners();
  }, []);

  const loadBanners = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('promotional_banners')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) throw error;
      setBanners(data || []);
    } catch (error) {
      console.error('Error loading banners:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os banners",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addBanner = () => {
    setBanners([...banners, {
      title: 'Novo Banner Promocional',
      background_color: '#000000',
      text_color: '#ffffff',
      is_active: true,
      sort_order: banners.length
    }]);
  };

  const updateBanner = (index: number, field: keyof PromotionalBanner, value: any) => {
    setBanners(prev => prev.map((banner, i) => 
      i === index ? { ...banner, [field]: value } : banner
    ));
  };

  const removeBanner = async (index: number) => {
    const banner = banners[index];
    try {
      if (banner.id) {
        await supabase.from('promotional_banners').delete().eq('id', banner.id);
      }
      setBanners(prev => prev.filter((_, i) => i !== index));
      toast({
        title: "Banner removido",
        description: "Banner removido com sucesso",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível remover o banner",
        variant: "destructive",
      });
    }
  };

  const saveBanners = async () => {
    setSaving(true);
    try {
      for (const banner of banners) {
        if (banner.id) {
          await supabase
            .from('promotional_banners')
            .update(banner)
            .eq('id', banner.id);
        } else {
          await supabase
            .from('promotional_banners')
            .insert(banner);
        }
      }

      toast({
        title: "Sucesso",
        description: "Banners salvos com sucesso",
      });
      
      await loadBanners(); // Reload to get IDs
    } catch (error) {
      console.error('Error saving banners:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar os banners",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-sm text-muted-foreground">Carregando banners...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <CardHeader className="pb-4 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Megaphone className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">Banners Promocionais</CardTitle>
              <p className="text-sm text-muted-foreground">
                Configure os banners que aparecem no topo do site
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {banners.length} banner{banners.length !== 1 ? 's' : ''}
            </Badge>
            <Button onClick={saveBanners} disabled={saving} className="gap-2">
              <Save className="w-4 h-4" />
              {saving ? 'Salvando...' : 'Salvar Tudo'}
            </Button>
          </div>
        </div>
      </CardHeader>

      {/* Content */}
      <CardContent className="flex-1 p-6">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 h-full">
          {/* Editor Panel */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Configuração dos Banners</h3>
              <Button onClick={addBanner} size="sm" className="gap-2">
                <Plus className="w-4 h-4" />
                Adicionar Banner
              </Button>
            </div>

            <ScrollArea className="h-[calc(100vh-350px)]">
              <div className="space-y-4 pr-4">
                {banners.length === 0 ? (
                  <div className="text-center py-12">
                    <Megaphone className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h4 className="text-lg font-medium mb-2">Nenhum banner configurado</h4>
                    <p className="text-muted-foreground mb-4">
                      Crie seu primeiro banner promocional para aparecer no topo do site.
                    </p>
                    <Button onClick={addBanner} className="gap-2">
                      <Plus className="w-4 h-4" />
                      Criar Primeiro Banner
                    </Button>
                  </div>
                ) : (
                  banners.map((banner, index) => (
                    <div key={index} className="border rounded-lg p-4 space-y-4 bg-card">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">
                            Banner {index + 1}
                          </Badge>
                          <div className="flex items-center gap-1">
                            {banner.is_active ? (
                              <>
                                <Eye className="w-3 h-3 text-green-600" />
                                <span className="text-xs text-green-600">Ativo</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3 h-3 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground">Inativo</span>
                              </>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeBanner(index)}
                          className="text-destructive hover:text-destructive h-8 w-8 p-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      
                      <div className="space-y-3">
                        <div>
                          <Label htmlFor={`banner-title-${index}`} className="text-sm font-medium">
                            Texto do Banner
                          </Label>
                          <Input
                            id={`banner-title-${index}`}
                            value={banner.title}
                            onChange={(e) => updateBanner(index, 'title', e.target.value)}
                            placeholder="Digite o texto promocional..."
                            className="mt-1"
                          />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label className="text-sm font-medium flex items-center gap-2">
                              <Palette className="w-3 h-3" />
                              Cor de Fundo
                            </Label>
                            <div className="flex items-center gap-2 mt-1">
                              <Input
                                type="color"
                                value={banner.background_color}
                                onChange={(e) => updateBanner(index, 'background_color', e.target.value)}
                                className="w-12 h-9 p-1 border rounded"
                              />
                              <Input
                                value={banner.background_color}
                                onChange={(e) => updateBanner(index, 'background_color', e.target.value)}
                                className="flex-1 text-xs font-mono"
                              />
                            </div>
                          </div>
                          <div>
                            <Label className="text-sm font-medium flex items-center gap-2">
                              <Palette className="w-3 h-3" />
                              Cor do Texto
                            </Label>
                            <div className="flex items-center gap-2 mt-1">
                              <Input
                                type="color"
                                value={banner.text_color}
                                onChange={(e) => updateBanner(index, 'text_color', e.target.value)}
                                className="w-12 h-9 p-1 border rounded"
                              />
                              <Input
                                value={banner.text_color}
                                onChange={(e) => updateBanner(index, 'text_color', e.target.value)}
                                className="flex-1 text-xs font-mono"
                              />
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Switch
                            id={`banner-active-${index}`}
                            checked={banner.is_active}
                            onCheckedChange={(checked) => updateBanner(index, 'is_active', checked)}
                          />
                          <Label htmlFor={`banner-active-${index}`} className="text-sm">
                            Banner ativo (visível no site)
                          </Label>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Preview Panel */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Preview em Tempo Real</h3>
            <BannerPreview banners={banners.filter(b => b.is_active)} />
          </div>
        </div>
      </CardContent>
    </div>
  );
};