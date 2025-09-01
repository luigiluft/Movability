import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Quote, Star } from 'lucide-react';

interface TestimonialSectionEditorProps {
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

export const TestimonialSectionEditor = ({ section, onFieldUpdate }: TestimonialSectionEditorProps) => {
  // Get field values from section content
  const getFieldValue = (fieldKey: string) => {
    return section.content_fields?.find(f => f.field_key === fieldKey)?.field_value || '';
  };

  return (
    <div className="space-y-6">
      {/* Section Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Quote className="h-5 w-5" />
            Configurações da Seção
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="title">Título da Seção</Label>
            <Input
              id="title"
              value={getFieldValue('title')}
              onChange={(e) => onFieldUpdate(section.section_key, 'title', e.target.value)}
              placeholder="Depoimentos"
            />
          </div>
          
          <div>
            <Label htmlFor="subtitle">Subtítulo</Label>
            <Input
              id="subtitle"
              value={getFieldValue('subtitle')}
              onChange={(e) => onFieldUpdate(section.section_key, 'subtitle', e.target.value)}
              placeholder="O que nossos clientes dizem"
            />
          </div>
        </CardContent>
      </Card>

      {/* Testimonial 1 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Depoimento 1</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="testimonial_1_name">Nome do Cliente</Label>
            <Input
              id="testimonial_1_name"
              value={getFieldValue('testimonial_1_name')}
              onChange={(e) => onFieldUpdate(section.section_key, 'testimonial_1_name', e.target.value)}
              placeholder="João Silva"
            />
          </div>
          
          <div>
            <Label htmlFor="testimonial_1_text">Texto do Depoimento</Label>
            <Textarea
              id="testimonial_1_text"
              value={getFieldValue('testimonial_1_text')}
              onChange={(e) => onFieldUpdate(section.section_key, 'testimonial_1_text', e.target.value)}
              placeholder="Excelente atendimento e produtos de qualidade!"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Testimonial 2 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Depoimento 2</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="testimonial_2_name">Nome do Cliente</Label>
            <Input
              id="testimonial_2_name"
              value={getFieldValue('testimonial_2_name')}
              onChange={(e) => onFieldUpdate(section.section_key, 'testimonial_2_name', e.target.value)}
              placeholder="Maria Santos"
            />
          </div>
          
          <div>
            <Label htmlFor="testimonial_2_text">Texto do Depoimento</Label>
            <Textarea
              id="testimonial_2_text"
              value={getFieldValue('testimonial_2_text')}
              onChange={(e) => onFieldUpdate(section.section_key, 'testimonial_2_text', e.target.value)}
              placeholder="Recomendo para todos os ciclistas!"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5" />
            Preview dos Depoimentos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-xl font-bold mb-2">
                {getFieldValue('title') || 'Depoimentos'}
              </h3>
              <p className="text-muted-foreground">
                {getFieldValue('subtitle') || 'O que nossos clientes dizem'}
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              {/* Testimonial 1 Preview */}
              <div className="bg-muted/30 p-4 rounded-lg">
                <div className="flex mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <blockquote className="text-sm mb-3 italic">
                  "{getFieldValue('testimonial_1_text') || 'Excelente atendimento e produtos de qualidade!'}"
                </blockquote>
                <cite className="text-xs font-medium text-muted-foreground not-italic">
                  — {getFieldValue('testimonial_1_name') || 'João Silva'}
                </cite>
              </div>
              
              {/* Testimonial 2 Preview */}
              <div className="bg-muted/30 p-4 rounded-lg">
                <div className="flex mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <blockquote className="text-sm mb-3 italic">
                  "{getFieldValue('testimonial_2_text') || 'Recomendo para todos os ciclistas!'}"
                </blockquote>
                <cite className="text-xs font-medium text-muted-foreground not-italic">
                  — {getFieldValue('testimonial_2_name') || 'Maria Santos'}
                </cite>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};