import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mail, Send } from 'lucide-react';

interface NewsletterSectionEditorProps {
  section: {
    id: string;
    section_key: string;
    section_title: string;
    content_fields?: Array<{
      field_key: string;
      field_value: string;
      field_label: string;
    }>;
  };
  onFieldUpdate: (sectionKey: string, fieldKey: string, value: string) => void;
}

export const NewsletterSectionEditor = ({ section, onFieldUpdate }: NewsletterSectionEditorProps) => {
  // Get field values from section content
  const getFieldValue = (fieldKey: string) => {
    return section.content_fields?.find(f => f.field_key === fieldKey)?.field_value || '';
  };

  return (
    <div className="space-y-6">
      {/* Newsletter Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Configurações da Newsletter
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="title">Título Principal</Label>
            <Input
              id="title"
              value={getFieldValue('title')}
              onChange={(e) => onFieldUpdate(section.section_key, 'title', e.target.value)}
              placeholder="Receba nossas novidades"
            />
          </div>
          
          <div>
            <Label htmlFor="subtitle">Subtítulo</Label>
            <Input
              id="subtitle"
              value={getFieldValue('subtitle')}
              onChange={(e) => onFieldUpdate(section.section_key, 'subtitle', e.target.value)}
              placeholder="Cadastre-se e receba ofertas exclusivas"
            />
          </div>
          
          <div>
            <Label htmlFor="placeholder">Placeholder do Campo E-mail</Label>
            <Input
              id="placeholder"
              value={getFieldValue('placeholder')}
              onChange={(e) => onFieldUpdate(section.section_key, 'placeholder', e.target.value)}
              placeholder="Seu melhor e-mail"
            />
          </div>
          
          <div>
            <Label htmlFor="button_text">Texto do Botão</Label>
            <Input
              id="button_text"
              value={getFieldValue('button_text')}
              onChange={(e) => onFieldUpdate(section.section_key, 'button_text', e.target.value)}
              placeholder="Cadastrar"
            />
          </div>
          
          <div>
            <Label htmlFor="privacy_text">Texto de Privacidade</Label>
            <Input
              id="privacy_text"
              value={getFieldValue('privacy_text')}
              onChange={(e) => onFieldUpdate(section.section_key, 'privacy_text', e.target.value)}
              placeholder="Seus dados estão seguros conosco"
            />
          </div>
        </CardContent>
      </Card>

      {/* Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Send className="h-5 w-5" />
            Preview da Newsletter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 p-6 rounded-lg text-center">
            <h3 className="text-xl font-bold mb-2">
              {getFieldValue('title') || 'Receba nossas novidades'}
            </h3>
            <p className="text-muted-foreground mb-4">
              {getFieldValue('subtitle') || 'Cadastre-se e receba ofertas exclusivas'}
            </p>
            
            <div className="flex max-w-md mx-auto gap-2 mb-2">
              <Input
                placeholder={getFieldValue('placeholder') || 'Seu melhor e-mail'}
                className="flex-1"
                readOnly
              />
              <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium">
                {getFieldValue('button_text') || 'Cadastrar'}
              </button>
            </div>
            
            <p className="text-xs text-muted-foreground">
              {getFieldValue('privacy_text') || 'Seus dados estão seguros conosco'}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};