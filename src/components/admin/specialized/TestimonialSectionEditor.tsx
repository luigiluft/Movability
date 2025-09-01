import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Quote, Newspaper, Save } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface TestimonialData {
  section_label: string;
  quote: string;
  source: string;
}

interface TestimonialSectionEditorProps {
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

export const TestimonialSectionEditor = ({ section, onFieldUpdate }: TestimonialSectionEditorProps) => {
  const { toast } = useToast();
  const [data, setData] = useState<TestimonialData>({
    section_label: 'NA IMPRENSA',
    quote: 'Para dar confiança aos compradores, a Barcellos também inspeciona, testa e autentica cada bike que passa por aqui. No "Programa de Certificação" do site, um mecânico do WorldTour examina cada bicicleta.',
    source: 'Bikerumor.com'
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadContent();
  }, [section.id]);

  const loadContent = async () => {
    try {
      const { data: content, error } = await supabase
        .from('site_content')
        .select('field_key, value')
        .eq('section_id', section.id);

      if (error) throw error;

      if (content) {
        const newData = { ...data };
        content.forEach(item => {
          if (item.field_key in newData) {
            (newData as any)[item.field_key] = item.value;
          }
        });
        setData(newData);
      }
    } catch (error) {
      console.error('Error loading testimonial content:', error);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const updates = Object.entries(data).map(([key, value]) => ({
        section_id: section.id,
        field_key: key,
        key,
        section: 'testimonial_press',
        value,
        is_active: true
      }));

      for (const update of updates) {
        const { error } = await supabase
          .from('site_content')
          .upsert(update, { onConflict: 'section_id,field_key' });
        
        if (error) throw error;
        onFieldUpdate(update.field_key, update.value);
      }

      toast({
        title: "Depoimento atualizado",
        description: "As alterações foram salvas com sucesso.",
      });
    } catch (error) {
      console.error('Error saving testimonial:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar as alterações.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFieldChange = (field: keyof TestimonialData, value: string) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Newspaper className="w-5 h-5" />
          Depoimentos & Imprensa
        </CardTitle>
        <CardDescription>
          Configure o conteúdo da seção de depoimentos ou citações da imprensa
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div>
            <Label htmlFor="section_label">Label da Seção</Label>
            <Input
              id="section_label"
              value={data.section_label}
              onChange={(e) => handleFieldChange('section_label', e.target.value)}
              placeholder="Ex: NA IMPRENSA, DEPOIMENTOS, TESTEMUNHOS"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Pequeno texto que aparece acima da citação
            </p>
          </div>

          <div>
            <Label htmlFor="quote">Citação Principal</Label>
            <Textarea
              id="quote"
              value={data.quote}
              onChange={(e) => handleFieldChange('quote', e.target.value)}
              placeholder="Digite a citação, depoimento ou texto principal..."
              rows={4}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Este será o texto principal em destaque na seção
            </p>
          </div>

          <div>
            <Label htmlFor="source">Fonte/Autor</Label>
            <Input
              id="source"
              value={data.source}
              onChange={(e) => handleFieldChange('source', e.target.value)}
              placeholder="Ex: Bikerumor.com, João Silva, Cliente Satisfeito"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Nome da fonte, autor ou veículo da citação
            </p>
          </div>
        </div>

        {/* Preview */}
        <div className="border rounded-lg p-6 bg-muted/20">
          <h4 className="font-medium mb-4 flex items-center gap-2">
            <Quote className="w-4 h-4" />
            Preview
          </h4>
          <div className="text-center space-y-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              {data.section_label}
            </p>
            <blockquote className="text-lg md:text-xl font-medium leading-relaxed">
              "{data.quote}"
            </blockquote>
            <cite className="text-muted-foreground">
              — {data.source}
            </cite>
          </div>
        </div>

        <Button onClick={handleSave} disabled={isLoading} className="w-full">
          <Save className="w-4 h-4 mr-2" />
          {isLoading ? 'Salvando...' : 'Salvar Alterações'}
        </Button>
      </CardContent>
    </Card>
  );
};