import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { MapPin, Phone, Mail, Instagram, Facebook, Save, Info, Copyright } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface FooterData {
  // Company Information
  company_description: string;
  company_phone: string;
  company_email: string;
  company_address: string;
  company_hours_weekday: string;
  company_hours_weekend: string;

  // Social Media
  instagram_url: string;
  facebook_url: string;

  // Newsletter
  newsletter_title: string;
  newsletter_placeholder: string;
  newsletter_button_text: string;

  // Copyright and Legal
  copyright_text: string;
  privacy_policy_link: string;
  terms_link: string;
  returns_link: string;

  // Trust Indicators
  trust_shipping_text: string;
  trust_shipping_desc: string;
  trust_warranty_text: string;
  trust_warranty_desc: string;
  trust_payment_text: string;
  trust_payment_desc: string;
  trust_support_text: string;
  trust_support_desc: string;
}

interface FooterSectionEditorProps {
  section: any;
  onUpdate: () => void;
}

export const FooterSectionEditor = ({ section, onUpdate }: FooterSectionEditorProps) => {
  const [data, setData] = useState<FooterData>({
    // Company Information
    company_description: 'Especializada em bicicletas premium das melhores marcas mundiais. Oferecemos qualidade WorldTour para ciclistas que buscam performance e excelência.',
    company_phone: '(11) 99999-9999',
    company_email: 'contato@barcellos.com',
    company_address: 'São Paulo, SP',
    company_hours_weekday: 'Seg a Sex: 9h às 18h',
    company_hours_weekend: 'Sáb: 9h às 14h',

    // Social Media
    instagram_url: '',
    facebook_url: '',

    // Newsletter
    newsletter_title: 'Fique por dentro das novidades',
    newsletter_placeholder: 'Seu e-mail',
    newsletter_button_text: 'Inscrever',

    // Copyright and Legal
    copyright_text: '© 2024 Barcellos Bikes. Todos os direitos reservados.',
    privacy_policy_link: 'Política de Privacidade',
    terms_link: 'Termos de Uso',
    returns_link: 'Trocas e Devoluções',

    // Trust Indicators
    trust_shipping_text: 'Frete Grátis',
    trust_shipping_desc: 'Acima de R$ 2.500',
    trust_warranty_text: 'Garantia',
    trust_warranty_desc: 'Produtos originais',
    trust_payment_text: 'Parcelamento',
    trust_payment_desc: 'Até 12x sem juros',
    trust_support_text: 'Atendimento',
    trust_support_desc: 'Seg a Sex 9h-18h',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [pendingChanges, setPendingChanges] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadContent();
  }, []);

  const loadContent = async () => {
    try {
      const { data: footerContent, error } = await supabase
        .from('site_content')
        .select('key, value')
        .eq('section', 'footer')
        .eq('is_active', true);

      if (error) {
        console.error('Error loading footer content:', error);
        return;
      }

      if (footerContent && footerContent.length > 0) {
        const newData = { ...data };
        footerContent.forEach((item) => {
          if (item.key in newData) {
            (newData as any)[item.key] = item.value;
          }
        });
        setData(newData);
      }
    } catch (error) {
      console.error('Error loading footer content:', error);
    }
  };

  const handleFieldChange = (key: keyof FooterData, value: string) => {
    setData(prev => ({ ...prev, [key]: value }));
    setPendingChanges(prev => new Set([...prev, key]));
  };

  const handleFieldSave = async (key: keyof FooterData) => {
    try {
      const { error } = await supabase
        .from('site_content')
        .upsert({
          section: 'footer',
          key,
          value: data[key] || '',
          is_active: true
        }, { 
          onConflict: 'section,key' 
        });

      if (error) throw error;

      setPendingChanges(prev => {
        const updated = new Set(prev);
        updated.delete(key);
        return updated;
      });

      toast.success(`${key} salvo com sucesso!`);
      onUpdate();
    } catch (error) {
      console.error('Error saving field:', error);
      toast.error(`Erro ao salvar ${key}`);
    }
  };

  const saveAllChanges = async () => {
    try {
      setIsLoading(true);
      const updates = Array.from(pendingChanges).map(key => ({
        section: 'footer',
        key,
        value: data[key as keyof FooterData] || '',
        is_active: true
      }));

      const { error } = await supabase
        .from('site_content')
        .upsert(updates, { onConflict: 'section,key' });

      if (error) throw error;

      setPendingChanges(new Set());
      toast.success('Todas as alterações salvas!');
      onUpdate();
    } catch (error) {
      console.error('Error saving all changes:', error);
      toast.error('Erro ao salvar alterações');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Editor do Rodapé</CardTitle>
          {pendingChanges.size > 0 && (
            <Button 
              onClick={saveAllChanges} 
              disabled={isLoading}
              size="sm"
              className="bg-yellow-500 hover:bg-yellow-600"
            >
              <Save className="w-4 h-4 mr-2" />
              Salvar {pendingChanges.size} alterações
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Trust Indicators Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Indicadores de Confiança</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="trust_shipping_text">Frete - Título</Label>
              <Input
                id="trust_shipping_text"
                value={data.trust_shipping_text}
                onChange={(e) => handleFieldChange('trust_shipping_text', e.target.value)}
                onBlur={() => pendingChanges.has('trust_shipping_text') && handleFieldSave('trust_shipping_text')}
                className={pendingChanges.has('trust_shipping_text') ? 'border-yellow-500' : ''}
                placeholder="Frete Grátis"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="trust_shipping_desc">Frete - Descrição</Label>
              <Input
                id="trust_shipping_desc"
                value={data.trust_shipping_desc}
                onChange={(e) => handleFieldChange('trust_shipping_desc', e.target.value)}
                onBlur={() => pendingChanges.has('trust_shipping_desc') && handleFieldSave('trust_shipping_desc')}
                className={pendingChanges.has('trust_shipping_desc') ? 'border-yellow-500' : ''}
                placeholder="Acima de R$ 2.500"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="trust_warranty_text">Garantia - Título</Label>
              <Input
                id="trust_warranty_text"
                value={data.trust_warranty_text}
                onChange={(e) => handleFieldChange('trust_warranty_text', e.target.value)}
                onBlur={() => pendingChanges.has('trust_warranty_text') && handleFieldSave('trust_warranty_text')}
                className={pendingChanges.has('trust_warranty_text') ? 'border-yellow-500' : ''}
                placeholder="Garantia"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="trust_warranty_desc">Garantia - Descrição</Label>
              <Input
                id="trust_warranty_desc"
                value={data.trust_warranty_desc}
                onChange={(e) => handleFieldChange('trust_warranty_desc', e.target.value)}
                onBlur={() => pendingChanges.has('trust_warranty_desc') && handleFieldSave('trust_warranty_desc')}
                className={pendingChanges.has('trust_warranty_desc') ? 'border-yellow-500' : ''}
                placeholder="Produtos originais"
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Company Information Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Informações da Empresa</h3>
          
          <div className="space-y-2">
            <Label htmlFor="company_description">Descrição da Empresa</Label>
            <Textarea
              id="company_description"
              value={data.company_description}
              onChange={(e) => handleFieldChange('company_description', e.target.value)}
              onBlur={() => pendingChanges.has('company_description') && handleFieldSave('company_description')}
              className={pendingChanges.has('company_description') ? 'border-yellow-500' : ''}
              placeholder="Descrição da empresa"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="company_phone">
                <Phone className="w-4 h-4 mr-2 inline" />
                Telefone
              </Label>
              <Input
                id="company_phone"
                value={data.company_phone}
                onChange={(e) => handleFieldChange('company_phone', e.target.value)}
                onBlur={() => pendingChanges.has('company_phone') && handleFieldSave('company_phone')}
                className={pendingChanges.has('company_phone') ? 'border-yellow-500' : ''}
                placeholder="(11) 9999-9999"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="company_email">
                <Mail className="w-4 h-4 mr-2 inline" />
                E-mail
              </Label>
              <Input
                id="company_email"
                value={data.company_email}
                onChange={(e) => handleFieldChange('company_email', e.target.value)}
                onBlur={() => pendingChanges.has('company_email') && handleFieldSave('company_email')}
                className={pendingChanges.has('company_email') ? 'border-yellow-500' : ''}
                placeholder="contato@empresa.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="company_address">
              <MapPin className="w-4 h-4 mr-2 inline" />
              Endereço
            </Label>
            <Input
              id="company_address"
              value={data.company_address}
              onChange={(e) => handleFieldChange('company_address', e.target.value)}
              onBlur={() => pendingChanges.has('company_address') && handleFieldSave('company_address')}
              className={pendingChanges.has('company_address') ? 'border-yellow-500' : ''}
              placeholder="São Paulo, SP"
            />
          </div>
        </div>

        <Separator />

        {/* Social Media Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Redes Sociais</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="instagram_url">
                <Instagram className="w-4 h-4 mr-2 inline" />
                Instagram URL
              </Label>
              <Input
                id="instagram_url"
                value={data.instagram_url}
                onChange={(e) => handleFieldChange('instagram_url', e.target.value)}
                onBlur={() => pendingChanges.has('instagram_url') && handleFieldSave('instagram_url')}
                className={pendingChanges.has('instagram_url') ? 'border-yellow-500' : ''}
                placeholder="https://instagram.com/suaempresa"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="facebook_url">
                <Facebook className="w-4 h-4 mr-2 inline" />
                Facebook URL
              </Label>
              <Input
                id="facebook_url"
                value={data.facebook_url}
                onChange={(e) => handleFieldChange('facebook_url', e.target.value)}
                onBlur={() => pendingChanges.has('facebook_url') && handleFieldSave('facebook_url')}
                className={pendingChanges.has('facebook_url') ? 'border-yellow-500' : ''}
                placeholder="https://facebook.com/suaempresa"
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Newsletter Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Newsletter</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="newsletter_title">Título da Newsletter</Label>
              <Input
                id="newsletter_title"
                value={data.newsletter_title}
                onChange={(e) => handleFieldChange('newsletter_title', e.target.value)}
                onBlur={() => pendingChanges.has('newsletter_title') && handleFieldSave('newsletter_title')}
                className={pendingChanges.has('newsletter_title') ? 'border-yellow-500' : ''}
                placeholder="Fique por dentro das novidades"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="newsletter_button_text">Texto do Botão</Label>
              <Input
                id="newsletter_button_text"
                value={data.newsletter_button_text}
                onChange={(e) => handleFieldChange('newsletter_button_text', e.target.value)}
                onBlur={() => pendingChanges.has('newsletter_button_text') && handleFieldSave('newsletter_button_text')}
                className={pendingChanges.has('newsletter_button_text') ? 'border-yellow-500' : ''}
                placeholder="Inscrever"
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Copyright Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Copyright className="w-5 h-5" />
            Copyright e Links Legais
          </h3>

          <div className="space-y-2">
            <Label htmlFor="copyright_text">Texto de Copyright</Label>
            <Input
              id="copyright_text"
              value={data.copyright_text}
              onChange={(e) => handleFieldChange('copyright_text', e.target.value)}
              onBlur={() => pendingChanges.has('copyright_text') && handleFieldSave('copyright_text')}
              className={pendingChanges.has('copyright_text') ? 'border-yellow-500' : ''}
              placeholder="© 2024 Barcellos Bikes. Todos os direitos reservados."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="privacy_policy_link">Política de Privacidade</Label>
              <Input
                id="privacy_policy_link"
                value={data.privacy_policy_link}
                onChange={(e) => handleFieldChange('privacy_policy_link', e.target.value)}
                onBlur={() => pendingChanges.has('privacy_policy_link') && handleFieldSave('privacy_policy_link')}
                className={pendingChanges.has('privacy_policy_link') ? 'border-yellow-500' : ''}
                placeholder="Política de Privacidade"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="terms_link">Termos de Uso</Label>
              <Input
                id="terms_link"
                value={data.terms_link}
                onChange={(e) => handleFieldChange('terms_link', e.target.value)}
                onBlur={() => pendingChanges.has('terms_link') && handleFieldSave('terms_link')}
                className={pendingChanges.has('terms_link') ? 'border-yellow-500' : ''}
                placeholder="Termos de Uso"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="returns_link">Trocas e Devoluções</Label>
              <Input
                id="returns_link"
                value={data.returns_link}
                onChange={(e) => handleFieldChange('returns_link', e.target.value)}
                onBlur={() => pendingChanges.has('returns_link') && handleFieldSave('returns_link')}
                className={pendingChanges.has('returns_link') ? 'border-yellow-500' : ''}
                placeholder="Trocas e Devoluções"
              />
            </div>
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

        <Button onClick={saveAllChanges} disabled={isLoading} className="w-full">
          <Save className="w-4 h-4 mr-2" />
          {isLoading ? 'Salvando...' : 'Salvar Todas as Alterações'}
        </Button>
      </CardContent>
    </Card>
  );
};