import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { MediaUpload } from '../MediaUpload';

import { 
  Sparkles, 
  Plus, 
  Trash2, 
  Save, 
  Eye, 
  EyeOff,
  Image as ImageIcon,
  Type,
  Link as LinkIcon
} from 'lucide-react';

interface HeroSlide {
  id?: string;
  image_url: string;
  title: string;
  subtitle: string;
  button_text: string;
  button_link: string;
  collection_id?: string;
  button_collection_text?: string;
  is_active: boolean;
  sort_order: number;
}

interface Collection {
  id: string;
  name: string;
}

interface HeroSlideEditorProps {
  onClose: () => void;
}

export const HeroSlideEditor = ({ onClose }: HeroSlideEditorProps) => {
  const { toast } = useToast();
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load hero slides
      const { data: slideData, error: slideError } = await supabase
        .from('hero_slides')
        .select('*')
        .order('sort_order', { ascending: true });

      if (slideError) throw slideError;

      // Load collections
      const { data: collectionsData, error: collectionsError } = await supabase
        .from('collections')
        .select('id, name')
        .order('name', { ascending: true });

      if (collectionsError) throw collectionsError;

      setSlides(slideData || []);
      setCollections(collectionsData || []);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os dados",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addSlide = () => {
    setSlides([...slides, {
      image_url: '',
      title: 'Novo Slide',
      subtitle: 'Descrição do slide',
      button_text: 'Ver Mais',
      button_link: '',
      collection_id: '',
      button_collection_text: '',
      is_active: true,
      sort_order: slides.length
    }]);
  };

  const updateSlide = (index: number, field: keyof HeroSlide, value: any) => {
    setSlides(prev => prev.map((slide, i) => 
      i === index ? { ...slide, [field]: value } : slide
    ));
  };

  const removeSlide = async (index: number) => {
    const slide = slides[index];
    try {
      if (slide.id) {
        await supabase.from('hero_slides').delete().eq('id', slide.id);
      }
      setSlides(prev => prev.filter((_, i) => i !== index));
      toast({
        title: "Slide removido",
        description: "Slide removido com sucesso",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível remover o slide",
        variant: "destructive",
      });
    }
  };

  const saveSlides = async () => {
    setSaving(true);
    try {
      for (const slide of slides) {
        if (slide.id) {
          await supabase
            .from('hero_slides')
            .update(slide)
            .eq('id', slide.id);
        } else {
          await supabase
            .from('hero_slides')
            .insert(slide);
        }
      }

      toast({
        title: "Sucesso",
        description: "Slides salvos com sucesso",
      });
      
      await loadData(); // Reload to get IDs
    } catch (error) {
      console.error('Error saving slides:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar os slides",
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
          <p className="mt-2 text-sm text-muted-foreground">Carregando slides...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Mensagem educativa sobre o preview */}
      <Card className="border-0 shadow-none bg-muted/30 mb-4">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <div className="text-2xl">💡</div>
            <div>
              <h4 className="font-medium text-primary mb-1">Preview em Tempo Real</h4>
              <p className="text-sm text-muted-foreground">
                Todas as alterações de slides aparecem automaticamente no preview da página à direita. 
                👉 Olhe para o lado direito da tela para ver como ficará no site oficial.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
      {/* Header */}
      <CardHeader className="pb-4 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">Slides da Seção Hero</CardTitle>
              <p className="text-sm text-muted-foreground">
                Configure os slides principais que aparecem no topo da homepage
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {slides.length} slide{slides.length !== 1 ? 's' : ''}
            </Badge>
            <Button onClick={saveSlides} disabled={saving} className="gap-2">
              <Save className="w-4 h-4" />
              {saving ? 'Salvando...' : 'Salvar Tudo'}
            </Button>
          </div>
        </div>
      </CardHeader>

      {/* Content */}
      <CardContent className="flex-1 p-6">
        {/* Editor Panel - Full Width */}
        <div className="space-y-4 max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Configuração dos Slides</h3>
              <Button onClick={addSlide} size="sm" className="gap-2">
                <Plus className="w-4 h-4" />
                Adicionar Slide
              </Button>
            </div>

            <ScrollArea className="h-[calc(100vh-350px)]">
              <div className="space-y-6 pr-4">
                {slides.length === 0 ? (
                  <div className="text-center py-12">
                    <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h4 className="text-lg font-medium mb-2">Nenhum slide configurado</h4>
                    <p className="text-muted-foreground mb-4">
                      Crie seu primeiro slide para a seção hero da homepage.
                    </p>
                    <Button onClick={addSlide} className="gap-2">
                      <Plus className="w-4 h-4" />
                      Criar Primeiro Slide
                    </Button>
                  </div>
                ) : (
                  slides.map((slide, index) => (
                    <div key={index} className="border rounded-lg p-6 space-y-4 bg-card">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">
                            Slide {index + 1}
                          </Badge>
                          <div className="flex items-center gap-1">
                            {slide.is_active ? (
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
                          onClick={() => removeSlide(index)}
                          className="text-destructive hover:text-destructive h-8 w-8 p-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="space-y-4">
                        {/* Media Upload */}
                        <div>
                          <Label className="text-sm font-medium flex items-center gap-2">
                            <ImageIcon className="w-3 h-3" />
                            Mídia do Slide
                          </Label>
                          <MediaUpload
                            value={slide.image_url}
                            onChange={(url) => updateSlide(index, 'image_url', url)}
                            placeholder="URL da imagem/vídeo ou faça upload"
                          />
                        </div>

                        {/* Title */}
                        <div>
                          <Label className="text-sm font-medium flex items-center gap-2">
                            <Type className="w-3 h-3" />
                            Título
                          </Label>
                          <Input
                            value={slide.title}
                            onChange={(e) => updateSlide(index, 'title', e.target.value)}
                            placeholder="Título principal do slide"
                            className="mt-1"
                          />
                        </div>

                        {/* Subtitle */}
                        <div>
                          <Label className="text-sm font-medium">Subtítulo</Label>
                          <Textarea
                            value={slide.subtitle}
                            onChange={(e) => updateSlide(index, 'subtitle', e.target.value)}
                            placeholder="Descrição ou subtítulo do slide"
                            rows={2}
                            className="mt-1"
                          />
                        </div>

                        {/* Collection and Button */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label className="text-sm font-medium">Coleção Vinculada</Label>
                            <Select
                              value={slide.collection_id || 'none'}
                              onValueChange={(value) => updateSlide(index, 'collection_id', value === 'none' ? null : value)}
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue placeholder="Selecione uma coleção" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">Nenhuma coleção</SelectItem>
                                {collections.map((collection) => (
                                  <SelectItem key={collection.id} value={collection.id}>
                                    {collection.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label className="text-sm font-medium">Texto do Botão</Label>
                            <Input
                              value={slide.button_collection_text || ''}
                              onChange={(e) => updateSlide(index, 'button_collection_text', e.target.value)}
                              placeholder="Ex: Ver Ofertas, Explorar..."
                              className="mt-1"
                            />
                          </div>
                        </div>

                        {/* Active Switch */}
                        <div className="flex items-center space-x-2 pt-2">
                          <Switch
                            checked={slide.is_active}
                            onCheckedChange={(checked) => updateSlide(index, 'is_active', checked)}
                          />
                          <Label className="text-sm">
                            Slide ativo (visível no site)
                          </Label>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>
      </CardContent>
    </div>
  );
};