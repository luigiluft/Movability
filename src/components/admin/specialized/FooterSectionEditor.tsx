import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { MapPin, Phone, Clock, Instagram, Youtube, Linkedin, Save, Copyright, Mail, Info, Headphones, Zap } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface FooterData {
  // Company Information
  company_description: string;
  company_phone: string;
  company_address: string;
  company_hours: string;

  // Social Media
  instagram_url: string;
  youtube_url: string;
  linkedin_url: string;

  // Newsletter
  newsletter_title: string;
  newsletter_description: string;
  newsletter_button_text: string;
  newsletter_terms_text: string;

  // Copyright
  copyright_text: string;
  privacy_policy_text: string;
  terms_of_use_text: string;
  cookies_text: string;

  // Top Brands
  brand_1: string;
  brand_2: string;
  brand_3: string;
  brand_4: string;
  brand_5: string;
  brand_6: string;

  // Top Categories
  category_1: string;
  category_2: string;
  category_3: string;
  category_4: string;
  category_5: string;
  category_6: string;

  // Price Ranges
  price_range_1: string;
  price_range_2: string;
  price_range_3: string;
  price_range_4: string;

  // Buy Section Links
  buy_link_1_text: string;
  buy_link_1_url: string;
  buy_link_2_text: string;
  buy_link_2_url: string;
  buy_link_3_text: string;
  buy_link_3_url: string;
  buy_link_4_text: string;
  buy_link_4_url: string;
  buy_link_5_text: string;
  buy_link_5_url: string;

  // About Section Links
  about_link_1_text: string;
  about_link_1_url: string;
  about_link_2_text: string;
  about_link_2_url: string;
  about_link_3_text: string;
  about_link_3_url: string;
  about_link_4_text: string;
  about_link_4_url: string;

  // Support Section Links
  support_link_1_text: string;
  support_link_1_url: string;
  support_link_2_text: string;
  support_link_2_url: string;
  support_link_3_text: string;
  support_link_3_url: string;
  support_link_4_text: string;
  support_link_4_url: string;
  support_link_5_text: string;
  support_link_5_url: string;
  support_link_6_text: string;
  support_link_6_url: string;

  // Quick Links Section
  quick_link_1_text: string;
  quick_link_1_url: string;
  quick_link_2_text: string;
  quick_link_2_url: string;
  quick_link_3_text: string;
  quick_link_3_url: string;
  quick_link_4_text: string;
  quick_link_4_url: string;
}

interface FooterSectionEditorProps {
  section: any;
  onUpdate: () => void;
}

export const FooterSectionEditor = ({ section, onUpdate }: FooterSectionEditorProps) => {
  const [data, setData] = useState<FooterData>({
    // Company Information
    company_description: 'Há mais de 10 anos conectando pessoas ao mundo do ciclismo.',
    company_phone: '(11) 99999-9999',
    company_address: 'Rua das Bicicletas, 123 - Centro, São Paulo - SP',
    company_hours: 'Segunda a Sexta: 9h às 18h | Sábado: 9h às 17h | Domingo: 10h às 16h',

    // Social Media
    instagram_url: '',
    youtube_url: '',
    linkedin_url: '',

    // Newsletter
    newsletter_title: 'Newsletter',
    newsletter_description: 'Receba dicas exclusivas e novidades',
    newsletter_button_text: 'Inscrever-se',
    newsletter_terms_text: 'Aceito receber comunicações por email',

    // Copyright
    copyright_text: '© 2025 Bike Store. Todos os direitos reservados.',
    privacy_policy_text: 'Política de Privacidade',
    terms_of_use_text: 'Termos de Uso',
    cookies_text: 'Cookies',

    // Top Brands
    brand_1: 'BMC',
    brand_2: 'Bianchi',
    brand_3: 'Wilier',
    brand_4: 'Giant',
    brand_5: 'Scott',
    brand_6: 'Pinarello',

    // Top Categories
    category_1: 'Speed',
    category_2: 'MTB',
    category_3: 'Gravel',
    category_4: 'E-Bike',
    category_5: 'Componentes',
    category_6: 'Acessórios',

    // Price Ranges
    price_range_1: 'Econômicas',
    price_range_2: 'Intermediárias',
    price_range_3: 'Alto Padrão',
    price_range_4: 'Premium',

    // Buy Section Links
    buy_link_1_text: 'Como Comprar',
    buy_link_1_url: '/institucional#como-comprar',
    buy_link_2_text: 'Processo de Verificação',
    buy_link_2_url: '/institucional#como-comprar',
    buy_link_3_text: 'Políticas de Entrega',
    buy_link_3_url: '/institucional#politicas',
    buy_link_4_text: 'Serviços Especializados',
    buy_link_4_url: '/institucional#servicos',
    buy_link_5_text: 'Perguntas Frequentes',
    buy_link_5_url: '/suporte',

    // About Section Links
    about_link_1_text: 'Sobre Nós',
    about_link_1_url: '/institucional#sobre',
    about_link_2_text: 'Por que Escolher a Gente',
    about_link_2_url: '/institucional#sobre',
    about_link_3_text: 'Trabalhe Conosco',
    about_link_3_url: '/institucional#sobre',
    about_link_4_text: 'Revista e Blog',
    about_link_4_url: '/blog',

    // Support Section Links
    support_link_1_text: 'Termos de Serviço',
    support_link_1_url: '/institucional#politicas',
    support_link_2_text: 'Suporte',
    support_link_2_url: '/suporte',
    support_link_3_text: 'Contate-nos',
    support_link_3_url: '/contato',
    support_link_4_text: 'Central de Ajuda',
    support_link_4_url: '/suporte',
    support_link_5_text: 'Encontrar sua bike',
    support_link_5_url: '/busca',
    support_link_6_text: 'Guia de tamanhos',
    support_link_6_url: '/suporte#guia-de-tamanhos',

    // Quick Links Section
    quick_link_1_text: 'Ofertas do dia',
    quick_link_1_url: '/busca?filter=ofertas',
    quick_link_2_text: 'Lançamentos',
    quick_link_2_url: '/busca?filter=novos',
    quick_link_3_text: 'Mais vendidos',
    quick_link_3_url: '/busca?sort=populares',
    quick_link_4_text: 'Avaliações',
    quick_link_4_url: '/busca?filter=avaliados',
  });

  const [isLoading, setIsLoading] = useState(false);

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
  };

  const handleSave = async () => {
    try {
      setIsLoading(true);

      const updates = Object.entries(data).map(([key, value]) => ({
        section: 'footer',
        key,
        value: value || '',
        is_active: true
      }));

      const { error } = await supabase
        .from('site_content')
        .upsert(updates, { 
          onConflict: 'section,key',
          ignoreDuplicates: false 
        });

      if (error) throw error;

      toast.success('Configurações do rodapé salvas com sucesso!');
      onUpdate();
    } catch (error) {
      console.error('Error saving footer content:', error);
      toast.error('Erro ao salvar as configurações do rodapé');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Editor do Rodapé</CardTitle>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Company Information Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Info className="w-5 h-5" />
            Informações da Empresa
          </h3>
          
          <div className="space-y-2">
            <Label htmlFor="company_description">Descrição da Empresa</Label>
            <Textarea
              id="company_description"
              value={data.company_description}
              onChange={(e) => handleFieldChange('company_description', e.target.value)}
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
                placeholder="(11) 9999-9999"
              />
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
                placeholder="Endereço completo"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="company_hours">
              <Clock className="w-4 h-4 mr-2 inline" />
              Horário de Funcionamento
            </Label>
            <Input
              id="company_hours"
              value={data.company_hours}
              onChange={(e) => handleFieldChange('company_hours', e.target.value)}
              placeholder="Seg-Sex: 9h-18h"
            />
          </div>
        </div>

        <Separator />

        {/* Social Media Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Redes Sociais</h3>
          <p className="text-sm text-muted-foreground">
            Os ícones aparecerão apenas se os links estiverem preenchidos
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="instagram_url">
                <Instagram className="w-4 h-4 mr-2 inline" />
                Instagram URL
              </Label>
              <Input
                id="instagram_url"
                value={data.instagram_url}
                onChange={(e) => handleFieldChange('instagram_url', e.target.value)}
                placeholder="https://instagram.com/suaempresa"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="youtube_url">
                <Youtube className="w-4 h-4 mr-2 inline" />
                YouTube URL
              </Label>
              <Input
                id="youtube_url"
                value={data.youtube_url}
                onChange={(e) => handleFieldChange('youtube_url', e.target.value)}
                placeholder="https://youtube.com/@suaempresa"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="linkedin_url">
                <Linkedin className="w-4 h-4 mr-2 inline" />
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

        <Separator />

        {/* Newsletter Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Newsletter
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="newsletter_title">Título da Newsletter</Label>
              <Input
                id="newsletter_title"
                value={data.newsletter_title}
                onChange={(e) => handleFieldChange('newsletter_title', e.target.value)}
                placeholder="Newsletter"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="newsletter_button_text">Texto do Botão</Label>
              <Input
                id="newsletter_button_text"
                value={data.newsletter_button_text}
                onChange={(e) => handleFieldChange('newsletter_button_text', e.target.value)}
                placeholder="Inscrever-se"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="newsletter_description">Descrição</Label>
            <Input
              id="newsletter_description"
              value={data.newsletter_description}
              onChange={(e) => handleFieldChange('newsletter_description', e.target.value)}
              placeholder="Receba dicas exclusivas e novidades"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="newsletter_terms_text">Texto dos Termos</Label>
            <Input
              id="newsletter_terms_text"
              value={data.newsletter_terms_text}
              onChange={(e) => handleFieldChange('newsletter_terms_text', e.target.value)}
              placeholder="Aceito receber comunicações por email"
            />
          </div>
        </div>

        <Separator />

        {/* Top Brands Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Top Marcas</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((num) => (
              <div key={num} className="space-y-2">
                <Label htmlFor={`brand_${num}`}>Marca {num}</Label>
                <Input
                  id={`brand_${num}`}
                  value={data[`brand_${num}` as keyof FooterData] as string}
                  onChange={(e) => handleFieldChange(`brand_${num}` as keyof FooterData, e.target.value)}
                  placeholder={`Marca ${num}`}
                />
              </div>
            ))}
          </div>
        </div>

        <Separator />

        {/* Top Categories Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Top Categorias</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((num) => (
              <div key={num} className="space-y-2">
                <Label htmlFor={`category_${num}`}>Categoria {num}</Label>
                <Input
                  id={`category_${num}`}
                  value={data[`category_${num}` as keyof FooterData] as string}
                  onChange={(e) => handleFieldChange(`category_${num}` as keyof FooterData, e.target.value)}
                  placeholder={`Categoria ${num}`}
                />
              </div>
            ))}
          </div>
        </div>

        <Separator />

        {/* Price Ranges Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Faixas de Preço</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((num) => (
              <div key={num} className="space-y-2">
                <Label htmlFor={`price_range_${num}`}>Faixa {num}</Label>
                <Input
                  id={`price_range_${num}`}
                  value={data[`price_range_${num}` as keyof FooterData] as string}
                  onChange={(e) => handleFieldChange(`price_range_${num}` as keyof FooterData, e.target.value)}
                  placeholder={`Faixa ${num}`}
                />
              </div>
            ))}
          </div>
        </div>

        <Separator />

        {/* Navigation Links Sections */}
        <div className="space-y-6">
          <h3 className="text-lg font-semibold">Seções de Navegação</h3>

          {/* Buy Section Links */}
          <div className="space-y-4">
            <h4 className="font-medium flex items-center gap-2">
              <Info className="w-4 h-4" />
              Seção "Comprar" - Links Editáveis
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4, 5].map((num) => (
                <div key={num} className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label htmlFor={`buy_link_${num}_text`}>Texto {num}</Label>
                    <Input
                      id={`buy_link_${num}_text`}
                      value={data[`buy_link_${num}_text` as keyof FooterData] as string}
                      onChange={(e) => handleFieldChange(`buy_link_${num}_text` as keyof FooterData, e.target.value)}
                      placeholder={`Link ${num}`}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`buy_link_${num}_url`}>URL {num}</Label>
                    <Input
                      id={`buy_link_${num}_url`}
                      value={data[`buy_link_${num}_url` as keyof FooterData] as string}
                      onChange={(e) => handleFieldChange(`buy_link_${num}_url` as keyof FooterData, e.target.value)}
                      placeholder={`/url-${num}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* About Section Links */}
          <div className="space-y-4">
            <h4 className="font-medium flex items-center gap-2">
              <Info className="w-4 h-4" />
              Seção "Sobre Nós" - Links Editáveis
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((num) => (
                <div key={num} className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label htmlFor={`about_link_${num}_text`}>Texto {num}</Label>
                    <Input
                      id={`about_link_${num}_text`}
                      value={data[`about_link_${num}_text` as keyof FooterData] as string}
                      onChange={(e) => handleFieldChange(`about_link_${num}_text` as keyof FooterData, e.target.value)}
                      placeholder={`Link ${num}`}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`about_link_${num}_url`}>URL {num}</Label>
                    <Input
                      id={`about_link_${num}_url`}
                      value={data[`about_link_${num}_url` as keyof FooterData] as string}
                      onChange={(e) => handleFieldChange(`about_link_${num}_url` as keyof FooterData, e.target.value)}
                      placeholder={`/url-${num}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Support Section Links */}
          <div className="space-y-4">
            <h4 className="font-medium flex items-center gap-2">
              <Headphones className="w-4 h-4" />
              Seção "Suporte" - Links Editáveis
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <div key={num} className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label htmlFor={`support_link_${num}_text`}>Texto {num}</Label>
                    <Input
                      id={`support_link_${num}_text`}
                      value={data[`support_link_${num}_text` as keyof FooterData] as string}
                      onChange={(e) => handleFieldChange(`support_link_${num}_text` as keyof FooterData, e.target.value)}
                      placeholder={`Link ${num}`}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`support_link_${num}_url`}>URL {num}</Label>
                    <Input
                      id={`support_link_${num}_url`}
                      value={data[`support_link_${num}_url` as keyof FooterData] as string}
                      onChange={(e) => handleFieldChange(`support_link_${num}_url` as keyof FooterData, e.target.value)}
                      placeholder={`/url-${num}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links Section */}
          <div className="space-y-4">
            <h4 className="font-medium flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Seção "Links Rápidos" - Links Editáveis
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((num) => (
                <div key={num} className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label htmlFor={`quick_link_${num}_text`}>Texto {num}</Label>
                    <Input
                      id={`quick_link_${num}_text`}
                      value={data[`quick_link_${num}_text` as keyof FooterData] as string}
                      onChange={(e) => handleFieldChange(`quick_link_${num}_text` as keyof FooterData, e.target.value)}
                      placeholder={`Link ${num}`}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`quick_link_${num}_url`}>URL {num}</Label>
                    <Input
                      id={`quick_link_${num}_url`}
                      value={data[`quick_link_${num}_url` as keyof FooterData] as string}
                      onChange={(e) => handleFieldChange(`quick_link_${num}_url` as keyof FooterData, e.target.value)}
                      placeholder={`/url-${num}`}
                    />
                  </div>
                </div>
              ))}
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
              placeholder="© 2025 Bike Store. Todos os direitos reservados."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="privacy_policy_text">Política de Privacidade</Label>
              <Input
                id="privacy_policy_text"
                value={data.privacy_policy_text}
                onChange={(e) => handleFieldChange('privacy_policy_text', e.target.value)}
                placeholder="Política de Privacidade"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="terms_of_use_text">Termos de Uso</Label>
              <Input
                id="terms_of_use_text"
                value={data.terms_of_use_text}
                onChange={(e) => handleFieldChange('terms_of_use_text', e.target.value)}
                placeholder="Termos de Uso"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cookies_text">Cookies</Label>
              <Input
                id="cookies_text"
                value={data.cookies_text}
                onChange={(e) => handleFieldChange('cookies_text', e.target.value)}
                placeholder="Cookies"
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

        <Button onClick={handleSave} disabled={isLoading} className="w-full">
          <Save className="w-4 h-4 mr-2" />
          {isLoading ? 'Salvando...' : 'Salvar Todas as Alterações'}
        </Button>
      </CardContent>
    </Card>
  );
};