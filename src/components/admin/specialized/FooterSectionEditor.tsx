import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { MapPin, Phone, Clock, Instagram, Youtube, Linkedin, Save, Copyright, Mail } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface FooterData {
  company_description: string;
  phone: string;
  address: string;
  hours: string;
  instagram_url: string;
  youtube_url: string;
  linkedin_url: string;
  copyright_text: string;
  newsletter_title: string;
  newsletter_description: string;
}

interface FooterSectionEditorProps {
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

export const FooterSectionEditor = ({ section, onFieldUpdate }: FooterSectionEditorProps) => {
  const { toast } = useToast();
  const [data, setData] = useState<FooterData>({
    company_description: 'Sua próxima bike, a um clique de distância. Especialistas em ciclismo com mais de 10 anos de experiência.',
    phone: '(11) 3456-7890',
    address: 'São Paulo, SP - Brasil',
    hours: 'Seg-Sex: 8h às 18h',
    instagram_url: '',
    youtube_url: '',
    linkedin_url: '',
    copyright_text: '© 2024 BikeStore. Todos os direitos reservados.',
    newsletter_title: 'Fique por dentro das melhores ofertas',
    newsletter_description: 'Receba primeiro as promoções exclusivas, lançamentos e dicas dos melhores ciclistas'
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
            (newData as any)[item.field_key] = item.value || '';
          }
        });
        setData(newData);
      }
    } catch (error) {
      console.error('Error loading footer content:', error);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const updates = Object.entries(data).map(([key, value]) => ({
        section_id: section.id,
        field_key: key,
        key: `footer_${key}`,
        section: 'footer',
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
        title: "Footer atualizado",
        description: "As alterações foram salvas com sucesso.",
      });
    } catch (error) {
      console.error('Error saving footer:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar as alterações.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFieldChange = (field: keyof FooterData, value: string) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          Footer - Configuração Completa
        </CardTitle>
        <CardDescription>
          Configure todas as informações do rodapé: contato, redes sociais, newsletter e copyright
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Company Information */}
        <div className="space-y-4">
          <h4 className="font-medium text-lg">Informações da Empresa</h4>
          
          <div>
            <Label htmlFor="company_description">Descrição da Empresa</Label>
            <Textarea
              id="company_description"
              value={data.company_description}
              onChange={(e) => handleFieldChange('company_description', e.target.value)}
              placeholder="Descrição breve da empresa"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="phone" className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                Telefone
              </Label>
              <Input
                id="phone"
                value={data.phone}
                onChange={(e) => handleFieldChange('phone', e.target.value)}
                placeholder="(11) 3456-7890"
              />
            </div>

            <div>
              <Label htmlFor="address" className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Endereço
              </Label>
              <Input
                id="address"
                value={data.address}
                onChange={(e) => handleFieldChange('address', e.target.value)}
                placeholder="São Paulo, SP - Brasil"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="hours" className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Horário de Funcionamento
            </Label>
            <Input
              id="hours"
              value={data.hours}
              onChange={(e) => handleFieldChange('hours', e.target.value)}
              placeholder="Seg-Sex: 8h às 18h"
            />
          </div>
        </div>

        {/* Social Media */}
        <div className="space-y-4">
          <h4 className="font-medium text-lg">Redes Sociais</h4>
          
          <div className="grid grid-cols-1 gap-4">
            <div>
              <Label htmlFor="instagram_url" className="flex items-center gap-2">
                <Instagram className="w-4 h-4" />
                Instagram URL
              </Label>
              <Input
                id="instagram_url"
                value={data.instagram_url}
                onChange={(e) => handleFieldChange('instagram_url', e.target.value)}
                placeholder="https://instagram.com/seuperfil"
              />
            </div>

            <div>
              <Label htmlFor="youtube_url" className="flex items-center gap-2">
                <Youtube className="w-4 h-4" />
                YouTube URL
              </Label>
              <Input
                id="youtube_url"
                value={data.youtube_url}
                onChange={(e) => handleFieldChange('youtube_url', e.target.value)}
                placeholder="https://youtube.com/seucanal"
              />
            </div>

            <div>
              <Label htmlFor="linkedin_url" className="flex items-center gap-2">
                <Linkedin className="w-4 h-4" />
                LinkedIn URL
              </Label>
              <Input
                id="linkedin_url"
                value={data.linkedin_url}
                onChange={(e) => handleFieldChange('linkedin_url', e.target.value)}
                placeholder="https://linkedin.com/company/suaempresa"
              />
            </div>
          </div>
        </div>

        {/* Newsletter Section */}
        <div className="space-y-4">
          <h4 className="font-medium text-lg flex items-center gap-2">
            <Mail className="w-4 h-4" />
            Newsletter
          </h4>
          
          <div>
            <Label htmlFor="newsletter_title">Título da Newsletter</Label>
            <Input
              id="newsletter_title"
              value={data.newsletter_title}
              onChange={(e) => handleFieldChange('newsletter_title', e.target.value)}
              placeholder="Fique por dentro das melhores ofertas"
            />
          </div>

          <div>
            <Label htmlFor="newsletter_description">Descrição da Newsletter</Label>
            <Textarea
              id="newsletter_description"
              value={data.newsletter_description}
              onChange={(e) => handleFieldChange('newsletter_description', e.target.value)}
              placeholder="Receba primeiro as promoções exclusivas..."
              rows={2}
            />
          </div>
        </div>

        {/* Copyright */}
        <div className="space-y-4">
          <h4 className="font-medium text-lg flex items-center gap-2">
            <Copyright className="w-4 h-4" />
            Copyright
          </h4>
          
          <div>
            <Label htmlFor="copyright_text">Texto de Copyright</Label>
            <Input
              id="copyright_text"
              value={data.copyright_text}
              onChange={(e) => handleFieldChange('copyright_text', e.target.value)}
              placeholder="© 2024 BikeStore. Todos os direitos reservados."
            />
          </div>
        </div>

        {/* Info Card */}
        <div className="border rounded-lg p-4 bg-muted/20">
          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              ✨ As alterações aparecerão automaticamente no preview e no site
            </p>
            <p className="text-xs text-muted-foreground">
              Configure todos os aspectos do rodapé em um local centralizado
            </p>
          </div>
        </div>

        <Button onClick={handleSave} disabled={isLoading} className="w-full">
          <Save className="w-4 h-4 mr-2" />
          {isLoading ? 'Salvando...' : 'Salvar Todas as Alterações'}
        </Button>
      </CardContent>
    </Card>
  );
};