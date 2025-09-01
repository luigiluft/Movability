import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Mail, Gift, Save } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface NewsletterData {
  title: string;
  subtitle: string;
  button_text: string;
}

interface NewsletterSectionEditorProps {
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

export const NewsletterSectionEditor = ({ section, onFieldUpdate }: NewsletterSectionEditorProps) => {
  const { toast } = useToast();
  const [data, setData] = useState<NewsletterData>({
    title: 'Junte-se ao Clube',
    subtitle: 'Ofertas exclusivas, novidades em primeira mão e conteúdo premium alimentando sua paixão.',
    button_text: 'Inscrever-se'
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
      console.error('Error loading newsletter content:', error);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const updates = Object.entries(data).map(([key, value]) => ({
        section_id: section.id,
        field_key: key,
        key,
        section: 'newsletter',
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
        title: "Newsletter atualizada",
        description: "As alterações foram salvas com sucesso.",
      });
    } catch (error) {
      console.error('Error saving newsletter:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar as alterações.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFieldChange = (field: keyof NewsletterData, value: string) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gift className="w-5 h-5" />
          Newsletter - Clube Exclusivo
        </CardTitle>
        <CardDescription>
          Configure o conteúdo da seção de newsletter do seu site
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div>
            <Label htmlFor="title">Título Principal</Label>
            <Input
              id="title"
              value={data.title}
              onChange={(e) => handleFieldChange('title', e.target.value)}
              placeholder="Ex: Junte-se ao Clube"
            />
          </div>

          <div>
            <Label htmlFor="subtitle">Subtítulo/Descrição</Label>
            <Textarea
              id="subtitle"
              value={data.subtitle}
              onChange={(e) => handleFieldChange('subtitle', e.target.value)}
              placeholder="Ex: Ofertas exclusivas, novidades em primeira mão..."
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="button_text">Texto do Botão</Label>
            <Input
              id="button_text"
              value={data.button_text}
              onChange={(e) => handleFieldChange('button_text', e.target.value)}
              placeholder="Ex: Inscrever-se"
            />
          </div>
        </div>

        {/* Preview */}
        <div className="border rounded-lg p-4 bg-muted/20">
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <Mail className="w-4 h-4" />
            Preview
          </h4>
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 bg-primary/10 rounded-full px-4 py-2">
              <Gift className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Clube Exclusivo de Ciclistas</span>
            </div>
            <h3 className="text-2xl font-bold">{data.title}</h3>
            <p className="text-muted-foreground">{data.subtitle}</p>
            <div className="flex gap-2 max-w-md mx-auto">
              <Input placeholder="Digite seu melhor email" className="flex-1" />
              <Button>{data.button_text}</Button>
            </div>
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