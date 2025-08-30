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
    <div className="space-y-6">
      {/* Header with actions */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Hero Slides</h3>
          <p className="text-sm text-muted-foreground">
            {slides.length} slide{slides.length !== 1 ? 's' : ''} • {slides.filter(s => s.is_active).length} ativo{slides.filter(s => s.is_active).length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={addSlide} size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Adicionar Slide
          </Button>
          <Button 
            onClick={saveSlides} 
            disabled={saving}
            className="min-w-[100px]"
          >
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Salvando...' : 'Salvar Todos'}
          </Button>
        </div>
      </div>

      {/* Slides List */}
      <ScrollArea className="max-h-[400px]">
        <div className="space-y-4">
          {slides.map((slide, index) => (
            <Card key={index} className={`${!slide.is_active ? 'opacity-60' : ''}`}>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <GripVertical className="w-4 h-4 text-muted-foreground cursor-move" />
                    <div className="flex items-center gap-2">
                      <Badge variant={slide.is_active ? 'default' : 'secondary'}>
                        Slide {index + 1}
                      </Badge>
                      <div className="flex items-center gap-1">
                        <Switch
                          checked={slide.is_active}
                          onCheckedChange={(checked) => updateSlide(index, 'is_active', checked)}
                          className="scale-75"
                        />
                        {slide.is_active ? (
                          <Eye className="w-3 h-3 text-green-600" />
                        ) : (
                          <EyeOff className="w-3 h-3 text-muted-foreground" />
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => moveSlide(index, 'up')}
                      disabled={index === 0}
                    >
                      <ArrowUp className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => moveSlide(index, 'down')}
                      disabled={index === slides.length - 1}
                    >
                      <ArrowDown className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeSlide(index)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Media Upload */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Image className="w-4 h-4" />
                    Mídia (Imagem ou Vídeo)
                  </Label>
                  <MediaUpload
                    value={slide.image_url}
                    onChange={(url) => updateSlide(index, 'image_url', url)}
                    placeholder="URL da imagem ou vídeo"
                  />
                </div>

                {/* Title and Subtitle */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor={`title-${index}`}>Título</Label>
                    <Input
                      id={`title-${index}`}
                      value={slide.title}
                      onChange={(e) => updateSlide(index, 'title', e.target.value)}
                      placeholder="Título do slide"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`subtitle-${index}`}>Subtítulo</Label>
                    <Input
                      id={`subtitle-${index}`}
                      value={slide.subtitle || ''}
                      onChange={(e) => updateSlide(index, 'subtitle', e.target.value)}
                      placeholder="Subtítulo (opcional)"
                    />
                  </div>
                </div>

                {/* Button Configuration */}
                <div className="space-y-4 p-4 bg-muted/30 rounded-lg">
                  <Label className="flex items-center gap-2 text-sm font-medium">
                    <Link2 className="w-4 h-4" />
                    Configuração do Botão
                  </Label>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`button-text-${index}`}>Texto do Botão</Label>
                      <Input
                        id={`button-text-${index}`}
                        value={slide.button_text || ''}
                        onChange={(e) => updateSlide(index, 'button_text', e.target.value)}
                        placeholder="Ex: Ver Produtos"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`button-link-${index}`}>Link Direto</Label>
                      <Input
                        id={`button-link-${index}`}
                        value={slide.button_link || ''}
                        onChange={(e) => updateSlide(index, 'button_link', e.target.value)}
                        placeholder="/produtos ou https://..."
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`collection-${index}`}>Ou Selecionar Coleção</Label>
                      <Select
                        value={slide.collection_id || 'none'}
                        onValueChange={(value) => updateSlide(index, 'collection_id', value === 'none' ? '' : value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecionar coleção" />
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
                    <div className="space-y-2">
                      <Label htmlFor={`collection-text-${index}`}>Texto da Coleção</Label>
                      <Input
                        id={`collection-text-${index}`}
                        value={slide.button_collection_text || ''}
                        onChange={(e) => updateSlide(index, 'button_collection_text', e.target.value)}
                        placeholder="Ver toda coleção"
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