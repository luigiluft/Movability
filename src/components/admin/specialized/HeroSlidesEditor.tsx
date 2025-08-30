import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MediaUpload } from '@/components/MediaUpload';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  Plus, 
  Trash2, 
  GripVertical, 
  Save, 
  Eye, 
  EyeOff,
  Image,
  Play,
  Link2,
  ArrowUp,
  ArrowDown
} from 'lucide-react';

interface HeroSlide {
  id?: string;
  image_url: string;
  title: string;
  subtitle?: string;
  button_text?: string;
  button_link?: string;
  button_collection_text?: string;
  collection_id?: string;
  is_active: boolean;
  sort_order: number;
}

interface Collection {
  id: string;
  name: string;
}

interface SiteSection {
  id: string;
  section_key: string;
  section_title: string;
  section_type: string;
  is_active: boolean;
  sort_order: number;
}

interface HeroSlidesEditorProps {
  section: SiteSection;
  onFieldUpdate: (sectionKey: string, fieldKey: string, value: string) => void;
}

export const HeroSlidesEditor = ({ section, onFieldUpdate }: HeroSlidesEditorProps) => {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load slides
      const { data: slidesData, error: slidesError } = await supabase
        .from('hero_slides')
        .select('*')
        .order('sort_order');

      if (slidesError) throw slidesError;

      // Load collections
      const { data: collectionsData, error: collectionsError } = await supabase
        .from('collections')
        .select('id, name')
        .order('name');

      if (collectionsError) throw collectionsError;

      setSlides(slidesData || []);
      setCollections(collectionsData || []);
    } catch (error) {
      console.error('Error loading hero data:', error);
      toast({
        title: "Erro ao carregar",
        description: "Erro ao carregar dados dos slides do hero.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addSlide = () => {
    const newSlide: HeroSlide = {
      image_url: '',
      title: 'Novo Slide',
      subtitle: '',
      button_text: '',
      button_link: '',
      button_collection_text: '',
      collection_id: '',
      is_active: true,
      sort_order: slides.length
    };
    
    setSlides([...slides, newSlide]);
  };

  const updateSlide = (index: number, field: keyof HeroSlide, value: string | boolean | number) => {
    const updatedSlides = [...slides];
    updatedSlides[index] = { ...updatedSlides[index], [field]: value };
    setSlides(updatedSlides);
  };

  const removeSlide = async (index: number) => {
    const slide = slides[index];
    
    // If slide has ID, delete from database
    if (slide.id) {
      try {
        const { error } = await supabase
          .from('hero_slides')
          .delete()
          .eq('id', slide.id);

        if (error) throw error;
        
        toast({
          title: "Slide removido",
          description: "Slide foi removido com sucesso.",
        });
      } catch (error) {
        console.error('Error deleting slide:', error);
        toast({
          title: "Erro ao remover",
          description: "Erro ao remover slide do banco de dados.",
          variant: "destructive",
        });
        return;
      }
    }
    
    // Remove from local state
    const updatedSlides = slides.filter((_, i) => i !== index);
    setSlides(updatedSlides);
  };

  const moveSlide = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= slides.length) return;

    const updatedSlides = [...slides];
    [updatedSlides[index], updatedSlides[newIndex]] = [updatedSlides[newIndex], updatedSlides[index]];
    
    // Update sort_order
    updatedSlides.forEach((slide, i) => {
      slide.sort_order = i;
    });
    
    setSlides(updatedSlides);
  };

  const saveSlides = async () => {
    try {
      setSaving(true);
      
      // Prepare slides for database
      const slidesToSave = slides.map((slide, index) => ({
        ...slide,
        sort_order: index,
        // Remove id if it's undefined to let Supabase generate it
        ...(slide.id ? { id: slide.id } : {})
      }));

      // Upsert all slides
      const { error } = await supabase
        .from('hero_slides')
        .upsert(slidesToSave, { onConflict: 'id' });

      if (error) throw error;

      // Reload data to get IDs for new slides
      await loadData();
      
      toast({
        title: "Slides salvos",
        description: "Todos os slides foram salvos com sucesso.",
      });

      // Trigger preview refresh
      onFieldUpdate(section.section_key, 'slides_updated', Date.now().toString());
    } catch (error) {
      console.error('Error saving slides:', error);
      toast({
        title: "Erro ao salvar",
        description: "Erro ao salvar os slides. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-sm text-muted-foreground">Carregando slides...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Compact Header */}
      <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
            <Play className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold">Hero Slides</h3>
            <p className="text-xs text-muted-foreground">
              {slides.length} total • {slides.filter(s => s.is_active).length} ativos
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={addSlide} size="sm" variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            Adicionar
          </Button>
          <Button 
            onClick={saveSlides} 
            disabled={saving}
            size="sm"
          >
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Salvando...' : 'Salvar'}
          </Button>
        </div>
      </div>

      {/* Enhanced Slides List */}
      <ScrollArea className="max-h-[600px] pr-4">
        <div className="space-y-3">
          {slides.map((slide, index) => (
            <Card 
              key={index} 
              className={`transition-all duration-200 ${
                !slide.is_active ? 'opacity-50 border-dashed' : 'border-solid'
              } hover:shadow-md`}
            >
              {/* Compact Header */}
              <div className="flex items-center justify-between p-3 border-b">
                <div className="flex items-center gap-2">
                  <GripVertical className="w-3 h-3 text-muted-foreground cursor-grab" />
                  <Badge 
                    variant={slide.is_active ? 'default' : 'outline'}
                    className="text-xs"
                  >
                    {index + 1}
                  </Badge>
                  <div className="flex items-center gap-1">
                    <Switch
                      checked={slide.is_active}
                      onCheckedChange={(checked) => updateSlide(index, 'is_active', checked)}
                    />
                    {slide.is_active ? (
                      <Eye className="w-3 h-3 text-green-500" />
                    ) : (
                      <EyeOff className="w-3 h-3 text-muted-foreground" />
                    )}
                  </div>
                  <span className="text-sm font-medium truncate max-w-[120px]">
                    {slide.title || 'Sem título'}
                  </span>
                </div>
                
                <div className="flex items-center">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => moveSlide(index, 'up')}
                    disabled={index === 0}
                    className="p-1 h-7 w-7"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => moveSlide(index, 'down')}
                    disabled={index === slides.length - 1}
                    className="p-1 h-7 w-7"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeSlide(index)}
                    className="p-1 h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
              
              <CardContent className="p-4 space-y-4">
                {/* Media Upload - Compact */}
                <div className="space-y-2">
                  <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                    <Image className="w-3 h-3" />
                    Mídia
                  </Label>
                  <MediaUpload
                    value={slide.image_url}
                    onChange={(url) => updateSlide(index, 'image_url', url)}
                    placeholder="URL da imagem ou vídeo"
                  />
                </div>

                {/* Title and Subtitle - Compact Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor={`title-${index}`} className="text-xs font-medium text-muted-foreground">
                      Título
                    </Label>
                    <Input
                      id={`title-${index}`}
                      value={slide.title}
                      onChange={(e) => updateSlide(index, 'title', e.target.value)}
                      placeholder="Título do slide"
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor={`subtitle-${index}`} className="text-xs font-medium text-muted-foreground">
                      Subtítulo
                    </Label>
                    <Input
                      id={`subtitle-${index}`}
                      value={slide.subtitle || ''}
                      onChange={(e) => updateSlide(index, 'subtitle', e.target.value)}
                      placeholder="Subtítulo (opcional)"
                      className="h-8 text-sm"
                    />
                  </div>
                </div>

                {/* Button Configuration - Compact */}
                <div className="space-y-3 p-3 bg-muted/20 rounded border">
                  <Label className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                    <Link2 className="w-3 h-3" />
                    Botão de Ação
                  </Label>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor={`button-text-${index}`} className="text-xs">Texto</Label>
                      <Input
                        id={`button-text-${index}`}
                        value={slide.button_text || ''}
                        onChange={(e) => updateSlide(index, 'button_text', e.target.value)}
                        placeholder="Ex: Ver Produtos"
                        className="h-8 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor={`button-link-${index}`} className="text-xs">Link</Label>
                      <Input
                        id={`button-link-${index}`}
                        value={slide.button_link || ''}
                        onChange={(e) => updateSlide(index, 'button_link', e.target.value)}
                        placeholder="/produtos"
                        className="h-8 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor={`collection-${index}`} className="text-xs">Coleção</Label>
                      <Select
                        value={slide.collection_id || 'none'}
                        onValueChange={(value) => updateSlide(index, 'collection_id', value === 'none' ? '' : value)}
                      >
                        <SelectTrigger className="h-8 text-sm">
                          <SelectValue placeholder="Selecionar" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Nenhuma</SelectItem>
                          {collections.map((collection) => (
                            <SelectItem key={collection.id} value={collection.id}>
                              {collection.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor={`collection-text-${index}`} className="text-xs">Texto Coleção</Label>
                      <Input
                        id={`collection-text-${index}`}
                        value={slide.button_collection_text || ''}
                        onChange={(e) => updateSlide(index, 'button_collection_text', e.target.value)}
                        placeholder="Ver toda coleção"
                        className="h-8 text-sm"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>

      {slides.length === 0 && (
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Play className="w-6 h-6 text-muted-foreground" />
          </div>
          <h3 className="font-semibold mb-2">Nenhum slide criado</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Crie seu primeiro slide para começar a personalizar o hero.
          </p>
          <Button onClick={addSlide}>
            <Plus className="w-4 h-4 mr-2" />
            Criar Primeiro Slide
          </Button>
        </div>
      )}
    </div>
  );
};