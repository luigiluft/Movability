import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Mail, Gift, Save, Settings, Eye, Palette, BarChart3 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface NewsletterData {
  title: string;
  subtitle: string;
  button_text: string;
  badge_text: string;
  email_placeholder: string;
  privacy_policy_text: string;
  confirmation_text: string;
  show_badge: boolean;
  show_trust_badges: boolean;
  show_privacy_policy: boolean;
  trust_badge_1_value: string;
  trust_badge_1_label: string;
  trust_badge_2_value: string;
  trust_badge_2_label: string;
  trust_badge_3_value: string;
  trust_badge_3_label: string;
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
    button_text: 'Inscrever-se',
    badge_text: 'Clube Exclusivo de Ciclistas',
    email_placeholder: 'Digite seu melhor email',
    privacy_policy_text: 'Política de Privacidade',
    confirmation_text: 'Sem spam, apenas BIKES!',
    show_badge: true,
    show_trust_badges: true,
    show_privacy_policy: true,
    trust_badge_1_value: '50k+',
    trust_badge_1_label: 'Inscritos',
    trust_badge_2_value: '98%',
    trust_badge_2_label: 'Satisfação',
    trust_badge_3_value: '0',
    trust_badge_3_label: 'Spam'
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
            if (typeof (newData as any)[item.field_key] === 'boolean') {
              (newData as any)[item.field_key] = item.value === 'true';
            } else {
              (newData as any)[item.field_key] = item.value;
            }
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
        value: String(value),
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

  const handleFieldChange = (field: keyof NewsletterData, value: string | boolean) => {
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
          Configure todos os aspectos da seção de newsletter com controle total
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Tabs defaultValue="content" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="content" className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              Conteúdo
            </TabsTrigger>
            <TabsTrigger value="elements" className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Elementos
            </TabsTrigger>
            <TabsTrigger value="trust" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Trust Badges
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Configurações
            </TabsTrigger>
          </TabsList>

          <TabsContent value="content" className="space-y-4">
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

              <div>
                <Label htmlFor="confirmation_text">Texto de Confirmação</Label>
                <Input
                  id="confirmation_text"
                  value={data.confirmation_text}
                  onChange={(e) => handleFieldChange('confirmation_text', e.target.value)}
                  placeholder="Ex: Sem spam, apenas BIKES!"
                />
              </div>

              <div>
                <Label htmlFor="email_placeholder">Placeholder do Email</Label>
                <Input
                  id="email_placeholder"
                  value={data.email_placeholder}
                  onChange={(e) => handleFieldChange('email_placeholder', e.target.value)}
                  placeholder="Ex: Digite seu melhor email"
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="elements" className="space-y-4">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label>Mostrar Badge do Clube</Label>
                  <p className="text-sm text-muted-foreground">
                    Exibe o distintivo "Clube Exclusivo de Ciclistas"
                  </p>
                </div>
                <Switch
                  checked={data.show_badge}
                  onCheckedChange={(checked) => handleFieldChange('show_badge', checked)}
                />
              </div>

              {data.show_badge && (
                <div>
                  <Label htmlFor="badge_text">Texto do Badge</Label>
                  <Input
                    id="badge_text"
                    value={data.badge_text}
                    onChange={(e) => handleFieldChange('badge_text', e.target.value)}
                    placeholder="Ex: Clube Exclusivo de Ciclistas"
                  />
                </div>
              )}

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label>Mostrar Política de Privacidade</Label>
                  <p className="text-sm text-muted-foreground">
                    Exibe o checkbox e texto da política
                  </p>
                </div>
                <Switch
                  checked={data.show_privacy_policy}
                  onCheckedChange={(checked) => handleFieldChange('show_privacy_policy', checked)}
                />
              </div>

              {data.show_privacy_policy && (
                <div>
                  <Label htmlFor="privacy_policy_text">Título da Política</Label>
                  <Input
                    id="privacy_policy_text"
                    value={data.privacy_policy_text}
                    onChange={(e) => handleFieldChange('privacy_policy_text', e.target.value)}
                    placeholder="Ex: Política de Privacidade"
                  />
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="trust" className="space-y-4">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label>Mostrar Trust Badges</Label>
                  <p className="text-sm text-muted-foreground">
                    Exibe estatísticas de confiança abaixo do formulário
                  </p>
                </div>
                <Switch
                  checked={data.show_trust_badges}
                  onCheckedChange={(checked) => handleFieldChange('show_trust_badges', checked)}
                />
              </div>

              {data.show_trust_badges && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="trust_badge_1_value">Badge 1 - Valor</Label>
                      <Input
                        id="trust_badge_1_value"
                        value={data.trust_badge_1_value}
                        onChange={(e) => handleFieldChange('trust_badge_1_value', e.target.value)}
                        placeholder="50k+"
                      />
                    </div>
                    <div>
                      <Label htmlFor="trust_badge_1_label">Badge 1 - Label</Label>
                      <Input
                        id="trust_badge_1_label"
                        value={data.trust_badge_1_label}
                        onChange={(e) => handleFieldChange('trust_badge_1_label', e.target.value)}
                        placeholder="Inscritos"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="trust_badge_2_value">Badge 2 - Valor</Label>
                      <Input
                        id="trust_badge_2_value"
                        value={data.trust_badge_2_value}
                        onChange={(e) => handleFieldChange('trust_badge_2_value', e.target.value)}
                        placeholder="98%"
                      />
                    </div>
                    <div>
                      <Label htmlFor="trust_badge_2_label">Badge 2 - Label</Label>
                      <Input
                        id="trust_badge_2_label"
                        value={data.trust_badge_2_label}
                        onChange={(e) => handleFieldChange('trust_badge_2_label', e.target.value)}
                        placeholder="Satisfação"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="trust_badge_3_value">Badge 3 - Valor</Label>
                      <Input
                        id="trust_badge_3_value"
                        value={data.trust_badge_3_value}
                        onChange={(e) => handleFieldChange('trust_badge_3_value', e.target.value)}
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <Label htmlFor="trust_badge_3_label">Badge 3 - Label</Label>
                      <Input
                        id="trust_badge_3_label"
                        value={data.trust_badge_3_label}
                        onChange={(e) => handleFieldChange('trust_badge_3_label', e.target.value)}
                        placeholder="Spam"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <div className="border rounded-lg p-4 bg-muted/20">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Palette className="w-5 h-5 text-primary" />
                  <h4 className="font-medium">Personalização Visual</h4>
                </div>
                <p className="text-sm text-muted-foreground">
                  A seção utiliza as cores do sistema de design configurado no arquivo index.css. 
                  Para alterar cores, edite as variáveis CSS do tema.
                </p>
              </div>
            </div>

            <div className="border rounded-lg p-4 bg-muted/20">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Eye className="w-5 h-5 text-primary" />
                  <h4 className="font-medium">Preview em Tempo Real</h4>
                </div>
                <p className="text-sm text-muted-foreground">
                  ✨ Todas as alterações são sincronizadas automaticamente com o preview do site
                </p>
                <p className="text-xs text-muted-foreground">
                  Configure todos os elementos da newsletter com controle total
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <Button onClick={handleSave} disabled={isLoading} className="w-full">
          <Save className="w-4 h-4 mr-2" />
          {isLoading ? 'Salvando...' : 'Salvar Todas as Alterações'}
        </Button>
      </CardContent>
    </Card>
  );
};