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
  // Navigation Links - Comprar
  nav_buy_title: string;
  nav_buy_link_1: string;
  nav_buy_link_2: string;
  nav_buy_link_3: string;
  nav_buy_link_4: string;
  // Navigation Links - Sobre nós
  nav_about_title: string;
  nav_about_link_1: string;
  nav_about_link_2: string;
  nav_about_link_3: string;
  nav_about_link_4: string;
  // Navigation Links - Suporte
  nav_support_title: string;
  nav_support_link_1: string;
  nav_support_link_2: string;
  nav_support_link_3: string;
  nav_support_link_4: string;
  // Navigation Links - Links Rápidos
  nav_quick_title: string;
  nav_quick_link_1: string;
  nav_quick_link_2: string;
  nav_quick_link_3: string;
  nav_quick_link_4: string;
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
    newsletter_description: 'Receba primeiro as promoções exclusivas, lançamentos e dicas dos melhores ciclistas',
    // Top Brands defaults
    brand_1: 'BMC',
    brand_2: 'Bianchi',
    brand_3: 'Wilier',
    brand_4: 'Giant',
    brand_5: 'Scott',
    brand_6: 'Pinarello',
    // Top Categories defaults
    category_1: 'Speed',
    category_2: 'MTB',
    category_3: 'Gravel',
    category_4: 'E-Bike',
    category_5: 'Componentes',
    category_6: 'Acessórios',
    // Price Ranges defaults
    price_range_1: 'Econômicas',
    price_range_2: 'Intermediárias',
    price_range_3: 'Alto Padrão',
    price_range_4: 'Premium',
    // Navigation defaults
    nav_buy_title: 'Comprar',
    nav_buy_link_1: 'Processo de verificação',
    nav_buy_link_2: 'Como enviamos',
    nav_buy_link_3: 'Serviços especializados',
    nav_buy_link_4: 'Perguntas frequentes',
    nav_about_title: 'Sobre nós',
    nav_about_link_1: 'Por que escolher a gente',
    nav_about_link_2: 'Trabalhe conosco',
    nav_about_link_3: 'Revista e Blog',
    nav_about_link_4: 'Termos de Serviço',
    nav_support_title: 'Suporte',
    nav_support_link_1: 'Contate-nos',
    nav_support_link_2: 'Central de ajuda',
    nav_support_link_3: 'Encontrar sua bike',
    nav_support_link_4: 'Guia de tamanhos',
    nav_quick_title: 'Links Rápidos',
    nav_quick_link_1: 'Ofertas do dia',
    nav_quick_link_2: 'Lançamentos',
    nav_quick_link_3: 'Mais vendidos',
    nav_quick_link_4: 'Avaliações'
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

        {/* Top Brands Section */}
        <div className="space-y-4">
          <h4 className="font-medium text-lg">Top Marcas</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="brand_1">Marca 1</Label>
              <Input
                id="brand_1"
                value={data.brand_1}
                onChange={(e) => handleFieldChange('brand_1', e.target.value)}
                placeholder="BMC"
              />
            </div>
            <div>
              <Label htmlFor="brand_2">Marca 2</Label>
              <Input
                id="brand_2"
                value={data.brand_2}
                onChange={(e) => handleFieldChange('brand_2', e.target.value)}
                placeholder="Bianchi"
              />
            </div>
            <div>
              <Label htmlFor="brand_3">Marca 3</Label>
              <Input
                id="brand_3"
                value={data.brand_3}
                onChange={(e) => handleFieldChange('brand_3', e.target.value)}
                placeholder="Wilier"
              />
            </div>
            <div>
              <Label htmlFor="brand_4">Marca 4</Label>
              <Input
                id="brand_4"
                value={data.brand_4}
                onChange={(e) => handleFieldChange('brand_4', e.target.value)}
                placeholder="Giant"
              />
            </div>
            <div>
              <Label htmlFor="brand_5">Marca 5</Label>
              <Input
                id="brand_5"
                value={data.brand_5}
                onChange={(e) => handleFieldChange('brand_5', e.target.value)}
                placeholder="Scott"
              />
            </div>
            <div>
              <Label htmlFor="brand_6">Marca 6</Label>
              <Input
                id="brand_6"
                value={data.brand_6}
                onChange={(e) => handleFieldChange('brand_6', e.target.value)}
                placeholder="Pinarello"
              />
            </div>
          </div>
        </div>

        {/* Top Categories Section */}
        <div className="space-y-4">
          <h4 className="font-medium text-lg">Top Categorias</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="category_1">Categoria 1</Label>
              <Input
                id="category_1"
                value={data.category_1}
                onChange={(e) => handleFieldChange('category_1', e.target.value)}
                placeholder="Speed"
              />
            </div>
            <div>
              <Label htmlFor="category_2">Categoria 2</Label>
              <Input
                id="category_2"
                value={data.category_2}
                onChange={(e) => handleFieldChange('category_2', e.target.value)}
                placeholder="MTB"
              />
            </div>
            <div>
              <Label htmlFor="category_3">Categoria 3</Label>
              <Input
                id="category_3"
                value={data.category_3}
                onChange={(e) => handleFieldChange('category_3', e.target.value)}
                placeholder="Gravel"
              />
            </div>
            <div>
              <Label htmlFor="category_4">Categoria 4</Label>
              <Input
                id="category_4"
                value={data.category_4}
                onChange={(e) => handleFieldChange('category_4', e.target.value)}
                placeholder="E-Bike"
              />
            </div>
            <div>
              <Label htmlFor="category_5">Categoria 5</Label>
              <Input
                id="category_5"
                value={data.category_5}
                onChange={(e) => handleFieldChange('category_5', e.target.value)}
                placeholder="Componentes"
              />
            </div>
            <div>
              <Label htmlFor="category_6">Categoria 6</Label>
              <Input
                id="category_6"
                value={data.category_6}
                onChange={(e) => handleFieldChange('category_6', e.target.value)}
                placeholder="Acessórios"
              />
            </div>
          </div>
        </div>

        {/* Price Ranges Section */}
        <div className="space-y-4">
          <h4 className="font-medium text-lg">Faixas de Preço</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="price_range_1">Faixa 1</Label>
              <Input
                id="price_range_1"
                value={data.price_range_1}
                onChange={(e) => handleFieldChange('price_range_1', e.target.value)}
                placeholder="Econômicas"
              />
            </div>
            <div>
              <Label htmlFor="price_range_2">Faixa 2</Label>
              <Input
                id="price_range_2"
                value={data.price_range_2}
                onChange={(e) => handleFieldChange('price_range_2', e.target.value)}
                placeholder="Intermediárias"
              />
            </div>
            <div>
              <Label htmlFor="price_range_3">Faixa 3</Label>
              <Input
                id="price_range_3"
                value={data.price_range_3}
                onChange={(e) => handleFieldChange('price_range_3', e.target.value)}
                placeholder="Alto Padrão"
              />
            </div>
            <div>
              <Label htmlFor="price_range_4">Faixa 4</Label>
              <Input
                id="price_range_4"
                value={data.price_range_4}
                onChange={(e) => handleFieldChange('price_range_4', e.target.value)}
                placeholder="Premium"
              />
            </div>
          </div>
        </div>

        {/* Navigation Sections */}
        <div className="space-y-6">
          <h4 className="font-medium text-lg">Seções de Navegação</h4>
          
          {/* Comprar Section */}
          <div className="space-y-3 p-4 border rounded-lg">
            <div>
              <Label htmlFor="nav_buy_title">Título da Seção "Comprar"</Label>
              <Input
                id="nav_buy_title"
                value={data.nav_buy_title}
                onChange={(e) => handleFieldChange('nav_buy_title', e.target.value)}
                placeholder="Comprar"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label htmlFor="nav_buy_link_1">Link 1</Label>
                <Input
                  id="nav_buy_link_1"
                  value={data.nav_buy_link_1}
                  onChange={(e) => handleFieldChange('nav_buy_link_1', e.target.value)}
                  placeholder="Processo de verificação"
                />
              </div>
              <div>
                <Label htmlFor="nav_buy_link_2">Link 2</Label>
                <Input
                  id="nav_buy_link_2"
                  value={data.nav_buy_link_2}
                  onChange={(e) => handleFieldChange('nav_buy_link_2', e.target.value)}
                  placeholder="Como enviamos"
                />
              </div>
              <div>
                <Label htmlFor="nav_buy_link_3">Link 3</Label>
                <Input
                  id="nav_buy_link_3"
                  value={data.nav_buy_link_3}
                  onChange={(e) => handleFieldChange('nav_buy_link_3', e.target.value)}
                  placeholder="Serviços especializados"
                />
              </div>
              <div>
                <Label htmlFor="nav_buy_link_4">Link 4</Label>
                <Input
                  id="nav_buy_link_4"
                  value={data.nav_buy_link_4}
                  onChange={(e) => handleFieldChange('nav_buy_link_4', e.target.value)}
                  placeholder="Perguntas frequentes"
                />
              </div>
            </div>
          </div>

          {/* Sobre nós Section */}
          <div className="space-y-3 p-4 border rounded-lg">
            <div>
              <Label htmlFor="nav_about_title">Título da Seção "Sobre nós"</Label>
              <Input
                id="nav_about_title"
                value={data.nav_about_title}
                onChange={(e) => handleFieldChange('nav_about_title', e.target.value)}
                placeholder="Sobre nós"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label htmlFor="nav_about_link_1">Link 1</Label>
                <Input
                  id="nav_about_link_1"
                  value={data.nav_about_link_1}
                  onChange={(e) => handleFieldChange('nav_about_link_1', e.target.value)}
                  placeholder="Por que escolher a gente"
                />
              </div>
              <div>
                <Label htmlFor="nav_about_link_2">Link 2</Label>
                <Input
                  id="nav_about_link_2"
                  value={data.nav_about_link_2}
                  onChange={(e) => handleFieldChange('nav_about_link_2', e.target.value)}
                  placeholder="Trabalhe conosco"
                />
              </div>
              <div>
                <Label htmlFor="nav_about_link_3">Link 3</Label>
                <Input
                  id="nav_about_link_3"
                  value={data.nav_about_link_3}
                  onChange={(e) => handleFieldChange('nav_about_link_3', e.target.value)}
                  placeholder="Revista e Blog"
                />
              </div>
              <div>
                <Label htmlFor="nav_about_link_4">Link 4</Label>
                <Input
                  id="nav_about_link_4"
                  value={data.nav_about_link_4}
                  onChange={(e) => handleFieldChange('nav_about_link_4', e.target.value)}
                  placeholder="Termos de Serviço"
                />
              </div>
            </div>
          </div>

          {/* Suporte Section */}
          <div className="space-y-3 p-4 border rounded-lg">
            <div>
              <Label htmlFor="nav_support_title">Título da Seção "Suporte"</Label>
              <Input
                id="nav_support_title"
                value={data.nav_support_title}
                onChange={(e) => handleFieldChange('nav_support_title', e.target.value)}
                placeholder="Suporte"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label htmlFor="nav_support_link_1">Link 1</Label>
                <Input
                  id="nav_support_link_1"
                  value={data.nav_support_link_1}
                  onChange={(e) => handleFieldChange('nav_support_link_1', e.target.value)}
                  placeholder="Contate-nos"
                />
              </div>
              <div>
                <Label htmlFor="nav_support_link_2">Link 2</Label>
                <Input
                  id="nav_support_link_2"
                  value={data.nav_support_link_2}
                  onChange={(e) => handleFieldChange('nav_support_link_2', e.target.value)}
                  placeholder="Central de ajuda"
                />
              </div>
              <div>
                <Label htmlFor="nav_support_link_3">Link 3</Label>
                <Input
                  id="nav_support_link_3"
                  value={data.nav_support_link_3}
                  onChange={(e) => handleFieldChange('nav_support_link_3', e.target.value)}
                  placeholder="Encontrar sua bike"
                />
              </div>
              <div>
                <Label htmlFor="nav_support_link_4">Link 4</Label>
                <Input
                  id="nav_support_link_4"
                  value={data.nav_support_link_4}
                  onChange={(e) => handleFieldChange('nav_support_link_4', e.target.value)}
                  placeholder="Guia de tamanhos"
                />
              </div>
            </div>
          </div>

          {/* Links Rápidos Section */}
          <div className="space-y-3 p-4 border rounded-lg">
            <div>
              <Label htmlFor="nav_quick_title">Título da Seção "Links Rápidos"</Label>
              <Input
                id="nav_quick_title"
                value={data.nav_quick_title}
                onChange={(e) => handleFieldChange('nav_quick_title', e.target.value)}
                placeholder="Links Rápidos"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label htmlFor="nav_quick_link_1">Link 1</Label>
                <Input
                  id="nav_quick_link_1"
                  value={data.nav_quick_link_1}
                  onChange={(e) => handleFieldChange('nav_quick_link_1', e.target.value)}
                  placeholder="Ofertas do dia"
                />
              </div>
              <div>
                <Label htmlFor="nav_quick_link_2">Link 2</Label>
                <Input
                  id="nav_quick_link_2"
                  value={data.nav_quick_link_2}
                  onChange={(e) => handleFieldChange('nav_quick_link_2', e.target.value)}
                  placeholder="Lançamentos"
                />
              </div>
              <div>
                <Label htmlFor="nav_quick_link_3">Link 3</Label>
                <Input
                  id="nav_quick_link_3"
                  value={data.nav_quick_link_3}
                  onChange={(e) => handleFieldChange('nav_quick_link_3', e.target.value)}
                  placeholder="Mais vendidos"
                />
              </div>
              <div>
                <Label htmlFor="nav_quick_link_4">Link 4</Label>
                <Input
                  id="nav_quick_link_4"
                  value={data.nav_quick_link_4}
                  onChange={(e) => handleFieldChange('nav_quick_link_4', e.target.value)}
                  placeholder="Avaliações"
                />
              </div>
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