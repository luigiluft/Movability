import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Megaphone, Save } from 'lucide-react';

interface PromotionalBannerData {
  banner_text: string;
  background_color: string;
  text_color: string;
  is_active: string;
}

interface PromotionalBannerSectionEditorProps {
  section: {
    id: string;
    section_key: string;
    section_title: string;
    content_fields?: Array<{
      id: string;
      field_key: string;
      field_type: string;
      field_label: string;
      field_value: string;
      field_description?: string;
      sort_order: number;
    }>;
  };
  onFieldUpdate: (sectionKey: string, fieldKey: string, value: string) => void;
}

export const PromotionalBannerSectionEditor = ({ section, onFieldUpdate }: PromotionalBannerSectionEditorProps) => {
  const { toast } = useToast();
  const [data, setData] = useState<PromotionalBannerData>({
    banner_text: '',
    background_color: '#000000',
    text_color: '#ffffff',
    is_active: 'true'
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadContent();
  }, [section.id]);

  const loadContent = async () => {
    try {
      const { data: banners, error } = await supabase
        .from('promotional_banners')
        .select('*')
        .eq('is_active', true)
        .order('sort_order')
        .limit(1);

      if (error) throw error;

      if (banners && banners.length > 0) {
        const banner = banners[0];
        setData({
          banner_text: banner.title || 'Frete grátis para todo o Brasil em compras acima de R$ 500',
          background_color: banner.background_color || '#000000',
          text_color: banner.text_color || '#ffffff',
          is_active: banner.is_active ? 'true' : 'false'
        });
      } else {
        // Default values if no active banner exists
        setData({
          banner_text: 'Frete grátis para todo o Brasil em compras acima de R$ 500',
          background_color: '#000000',
          text_color: '#ffffff',
          is_active: 'true'
        });
      }
    } catch (error) {
      console.error('Error loading promotional banner content:', error);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // First check if there's an existing active banner
      const { data: existingBanners, error: fetchError } = await supabase
        .from('promotional_banners')
        .select('*')
        .eq('is_active', true)
        .order('sort_order')
        .limit(1);

      if (fetchError) throw fetchError;

      const bannerPayload = {
        title: data.banner_text,
        background_color: data.background_color,
        text_color: data.text_color,
        is_active: data.is_active === 'true',
        sort_order: 0
      };

      if (existingBanners && existingBanners.length > 0) {
        // Update existing banner
        const { error } = await supabase
          .from('promotional_banners')
          .update(bannerPayload)
          .eq('id', existingBanners[0].id);

        if (error) throw error;
      } else {
        // Create new banner
        const { error } = await supabase
          .from('promotional_banners')
          .insert(bannerPayload);

        if (error) throw error;
      }

      // Trigger the callback for real-time preview updates
      onFieldUpdate(section.section_key, 'promotional_banner', 'updated');

      toast({
        title: "✓ Publicado",
        description: "Banner ao vivo no site.",
      });
    } catch (error) {
      console.error('Error saving promotional banner:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar as alterações",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFieldChange = (field: keyof PromotionalBannerData, value: string) => {
    setData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Megaphone className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle>Banner Promocional</CardTitle>
              <p className="text-sm text-muted-foreground">
                Configure o banner que aparece no topo do site
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Banner Text */}
          <div>
            <Label htmlFor="banner_text">Texto do Banner</Label>
            <Input
              id="banner_text"
              value={data.banner_text}
              onChange={(e) => handleFieldChange('banner_text', e.target.value)}
              placeholder="Frete grátis para todo o Brasil..."
            />
          </div>

          {/* Colors */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="background_color">Cor de Fundo</Label>
              <div className="flex gap-2">
                <Input
                  id="background_color"
                  type="color"
                  value={data.background_color}
                  onChange={(e) => handleFieldChange('background_color', e.target.value)}
                  className="w-16 h-10 p-1 border"
                />
                <Input
                  value={data.background_color}
                  onChange={(e) => handleFieldChange('background_color', e.target.value)}
                  placeholder="#000000"
                  className="flex-1"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="text_color">Cor do Texto</Label>
              <div className="flex gap-2">
                <Input
                  id="text_color"
                  type="color"
                  value={data.text_color}
                  onChange={(e) => handleFieldChange('text_color', e.target.value)}
                  className="w-16 h-10 p-1 border"
                />
                <Input
                  value={data.text_color}
                  onChange={(e) => handleFieldChange('text_color', e.target.value)}
                  placeholder="#ffffff"
                  className="flex-1"
                />
              </div>
            </div>
          </div>

          {/* Active Switch */}
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="is_active">Banner Ativo</Label>
              <p className="text-sm text-muted-foreground">Exibir banner no site</p>
            </div>
            <Switch
              id="is_active"
              checked={data.is_active === 'true'}
              onCheckedChange={(checked) => 
                handleFieldChange('is_active', checked.toString())
              }
            />
          </div>

          {/* Save Button */}
          <Button onClick={handleSave} disabled={isLoading} className="w-full gap-2">
            <Save className="w-4 h-4" />
            {isLoading ? 'Salvando...' : 'Salvar Alterações'}
          </Button>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              ✨ As alterações aparecerão automaticamente no preview global abaixo
            </p>
            <p className="text-xs text-muted-foreground">
              Salve as alterações para aplicá-las ao site
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};