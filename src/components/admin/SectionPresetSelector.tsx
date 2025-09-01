import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Plus, Package, Mail, Navigation, Building2, MessageSquare, Image, Type, RefreshCw } from 'lucide-react';

interface SectionPreset {
  id: string;
  preset_name: string;
  preset_type: string;
  section_title: string;
  section_key: string;
  fields: any;
  is_active: boolean;
}

interface SectionPresetSelectorProps {
  onPresetSelect: (preset: SectionPreset) => void;
  disabled?: boolean;
}

export const SectionPresetSelector = ({ onPresetSelect, disabled = false }: SectionPresetSelectorProps) => {
  const { toast } = useToast();
  const [presets, setPresets] = useState<SectionPreset[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) {
      loadPresets();
    }
  }, [open]);

  const loadPresets = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('section_presets')
        .select('*')
        .eq('is_active', true)
        .order('preset_name');

      if (error) throw error;
      setPresets((data || []).map(preset => ({
        ...preset,
        fields: Array.isArray(preset.fields) ? preset.fields : JSON.parse(preset.fields as string)
      })));
    } catch (error) {
      console.error('Error loading presets:', error);
      toast({
        title: "Erro ao carregar presets",
        description: "Não foi possível carregar os presets disponíveis.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePresetSelect = (preset: SectionPreset) => {
    onPresetSelect(preset);
    setOpen(false);
    toast({
      title: "✓ Preset selecionado",
      description: `Seção "${preset.preset_name}" será criada.`,
    });
  };

  const getPresetIcon = (presetType: string) => {
    switch (presetType) {
      case 'products': return Package;
      case 'newsletter': return Mail;
      case 'navigation': return Navigation;
      case 'brands': return Building2;
      case 'testimonial': return MessageSquare;
      case 'hero': return Image;
      default: return Type;
    }
  };

  const getPresetColor = (presetType: string) => {
    switch (presetType) {
      case 'products': return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'newsletter': return 'bg-green-50 border-green-200 text-green-800';
      case 'navigation': return 'bg-purple-50 border-purple-200 text-purple-800';
      case 'brands': return 'bg-orange-50 border-orange-200 text-orange-800';
      case 'testimonial': return 'bg-pink-50 border-pink-200 text-pink-800';
      case 'hero': return 'bg-indigo-50 border-indigo-200 text-indigo-800';
      default: return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button disabled={disabled} className="w-full">
          <Plus className="w-4 h-4 mr-2" />
          Adicionar Nova Seção
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Selecionar Tipo de Seção</DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center p-8">
            <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
            <span className="ml-2 text-muted-foreground">Carregando presets...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {presets.map((preset) => {
              const Icon = getPresetIcon(preset.preset_type);
              
              return (
                <Card
                  key={preset.id}
                  className="cursor-pointer transition-all hover:shadow-md hover:border-primary/50"
                  onClick={() => handlePresetSelect(preset)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${getPresetColor(preset.preset_type)}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-sm">{preset.preset_name}</CardTitle>
                        <Badge variant="outline" className="mt-1 text-xs">
                          {preset.preset_type}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                    <p className="text-xs text-muted-foreground mb-3">
                      {preset.section_title}
                    </p>
                    
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">
                        Campos inclusos:
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {preset.fields.slice(0, 3).map((field: any, index: number) => (
                          <Badge key={index} variant="secondary" className="text-xs px-2 py-0">
                            {field.field_label}
                          </Badge>
                        ))}
                        {preset.fields.length > 3 && (
                          <Badge variant="secondary" className="text-xs px-2 py-0">
                            +{preset.fields.length - 3} mais
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <div className="pt-4 border-t">
          <p className="text-xs text-muted-foreground text-center">
            💡 Cada preset inclui campos pré-configurados que você pode personalizar após a criação
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};