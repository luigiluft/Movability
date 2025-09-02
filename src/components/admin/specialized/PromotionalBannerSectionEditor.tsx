import { useState, useEffect, useRef, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge, Save, Palette } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { SaveStatusIndicator } from '@/components/SaveStatusIndicator';
import { useContentSync } from '@/hooks/useContentSync';

interface BannerData {
  title: string;
  background_color: string;
  text_color: string;
}

interface PromotionalBannerSectionEditorProps {
  section: {
    id: string;
    section_key: string;
    section_title: string;
    content_fields?: Array<{
      field_key: string;
      field_type: string;
      field_label: string;
      value?: string;
    }>;
  };
  onFieldUpdate: (fieldKey: string, value: string) => void;
}

export const PromotionalBannerSectionEditor = ({ section, onFieldUpdate }: PromotionalBannerSectionEditorProps) => {
  const { toast } = useToast();
  const { triggerSync } = useContentSync();
  const [data, setData] = useState<BannerData>({
    title: 'Frete Grátis nas compras acima de R$ 2.500',
    background_color: '#000000',
    text_color: '#ffffff'
  });
  const [saveStatus, setSaveStatus] = useState<'saving' | 'saved' | 'error' | 'idle'>('idle');
  const isSavingRef = useRef(false);
  const lastLoadedDataRef = useRef<string>('');

  useEffect(() => {
    loadContent();

    // Set up real-time listener for promotional_banners changes with throttling
    const channel = supabase
      .channel('promotional_banners_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'promotional_banners'
      }, () => {
        // Don't reload if we're currently saving
        if (!isSavingRef.current) {
          setTimeout(() => loadContent(), 200); // Add small delay to avoid rapid reloads
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [section.id]);

  const loadContent = useCallback(async () => {
    try {
      const { data: banners, error } = await supabase
        .from('promotional_banners')
        .select('*')
        .eq('is_active', true)
        .order('sort_order')
        .limit(1)
        .maybeSingle();

      if (error) throw error;

      if (banners) {
        const newDataStr = JSON.stringify(banners);
        
        // Only update if data actually changed
        if (newDataStr !== lastLoadedDataRef.current) {
          lastLoadedDataRef.current = newDataStr;
          setData({
            title: banners.title,
            background_color: banners.background_color,
            text_color: banners.text_color
          });
        }
      }
    } catch (error) {
      console.error('Error loading banner content:', error);
    }
  }, []);

  const handleSave = async () => {
    // Prevent concurrent saves
    if (isSavingRef.current || saveStatus === 'saving') return;
    
    isSavingRef.current = true;
    setSaveStatus('saving');
    
    try {
      // Get the current active banner or create a new one
      const { data: existingBanner } = await supabase
        .from('promotional_banners')
        .select('id')
        .eq('is_active', true)
        .order('sort_order')
        .limit(1)
        .maybeSingle();

      const bannerData = {
        title: data.title,
        background_color: data.background_color,
        text_color: data.text_color,
        is_active: true,
        sort_order: 0
      };

      let error;
      if (existingBanner) {
        ({ error } = await supabase
          .from('promotional_banners')
          .update(bannerData)
          .eq('id', existingBanner.id));
      } else {
        ({ error } = await supabase
          .from('promotional_banners')
          .insert([bannerData]));
      }

      if (error) throw error;

      // Update the reference to avoid unnecessary reloads
      lastLoadedDataRef.current = JSON.stringify(bannerData);
      
      // Trigger content sync with debouncing
      setTimeout(() => triggerSync(), 100);
      
      // Notify parent component
      onFieldUpdate('banner_updated', 'true');

      setSaveStatus('saved');
      toast({
        title: "Banner atualizado",
        description: "As alterações foram salvas com sucesso.",
      });
      
      // Reset status after 2 seconds
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (error) {
      console.error('Error saving banner:', error);
      setSaveStatus('error');
      toast({
        title: "Erro",
        description: "Não foi possível salvar as alterações.",
        variant: "destructive",
      });
      
      // Reset status after 3 seconds
      setTimeout(() => setSaveStatus('idle'), 3000);
    } finally {
      // Reset save flag after operation
      setTimeout(() => {
        isSavingRef.current = false;
      }, 500);
    }
  };

  const handleFieldChange = (field: keyof BannerData, value: string) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 justify-between">
          <div className="flex items-center gap-2">
            <Badge className="w-5 h-5" />
            Banner Promocional
          </div>
          <SaveStatusIndicator status={saveStatus} />
        </CardTitle>
        <CardDescription>
          Configure o banner promocional que aparece no topo do site
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label htmlFor="title">Texto do Banner</Label>
          <Input
            id="title"
            value={data.title}
            onChange={(e) => handleFieldChange('title', e.target.value)}
            placeholder="Frete Grátis nas compras acima de R$ 2.500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="background_color" className="flex items-center gap-2">
              <Palette className="w-4 h-4" />
              Cor de Fundo
            </Label>
            <div className="flex gap-2">
              <Input
                id="background_color"
                type="color"
                value={data.background_color}
                onChange={(e) => handleFieldChange('background_color', e.target.value)}
                className="w-16 h-10 p-1 cursor-pointer"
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
            <Label htmlFor="text_color" className="flex items-center gap-2">
              <Palette className="w-4 h-4" />
              Cor do Texto
            </Label>
            <div className="flex gap-2">
              <Input
                id="text_color"
                type="color"
                value={data.text_color}
                onChange={(e) => handleFieldChange('text_color', e.target.value)}
                className="w-16 h-10 p-1 cursor-pointer"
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

        {/* Preview */}
        <div className="border rounded-lg p-4">
          <p className="text-sm text-muted-foreground mb-2">Preview:</p>
          <div 
            className="p-3 text-center text-sm font-medium rounded"
            style={{ 
              backgroundColor: data.background_color, 
              color: data.text_color 
            }}
          >
            {data.title || 'Texto do banner aparecerá aqui'}
          </div>
        </div>

        {/* Info Card */}
        <div className="border rounded-lg p-4 bg-muted/20">
          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              💡 Alterações são salvas automaticamente e aparecem no preview em tempo real
            </p>
          </div>
        </div>

        <Button onClick={handleSave} disabled={saveStatus === 'saving'} className="w-full">
          <Save className="w-4 h-4 mr-2" />
          {saveStatus === 'saving' ? 'Salvando...' : 'Salvar Alterações'}
        </Button>
      </CardContent>
    </Card>
  );
};