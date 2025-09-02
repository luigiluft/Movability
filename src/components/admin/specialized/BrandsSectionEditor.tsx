import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Building2, Plus, Trash2, GripVertical } from 'lucide-react';
import { BrandImageUpload } from '@/components/BrandImageUpload';

interface Brand {
  id: string;
  brand_name: string;
  vendor_name?: string;
  logo_url?: string;
  custom_logo_url?: string;
  is_active: boolean;
  sort_order: number;
}

interface BrandsSectionEditorProps {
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
  onFieldUpdate: (fieldKey: string, value: string) => void;
}

export const BrandsSectionEditor = ({ section, onFieldUpdate }: BrandsSectionEditorProps) => {
  const { toast } = useToast();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Get field values from section content
  const getFieldValue = (fieldKey: string) => {
    return section.content_fields?.find(f => f.field_key === fieldKey)?.field_value || '';
  };

  useEffect(() => {
    loadBrands();
  }, []);

  const loadBrands = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('brand_management')
        .select('*')
        .order('sort_order');

      if (error) throw error;
      setBrands(data || []);
    } catch (error) {
      console.error('Error loading brands:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar as marcas",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addBrand = () => {
    const newBrand: Omit<Brand, 'id'> = {
      brand_name: 'Nova Marca',
      vendor_name: '',
      logo_url: '',
      custom_logo_url: '',
      is_active: true,
      sort_order: brands.length
    };

    setBrands([...brands, { ...newBrand, id: `temp_${Date.now()}` }]);
  };

  const updateBrand = (index: number, field: keyof Brand, value: any) => {
    const updatedBrands = [...brands];
    updatedBrands[index] = { ...updatedBrands[index], [field]: value };
    setBrands(updatedBrands);
  };

  const removeBrand = async (index: number) => {
    const brand = brands[index];
    
    try {
      if (!brand.id.startsWith('temp_')) {
        const { error } = await supabase
          .from('brand_management')
          .delete()
          .eq('id', brand.id);

        if (error) throw error;
      }

      const updatedBrands = brands.filter((_, i) => i !== index);
      setBrands(updatedBrands);
      
      toast({
        title: "Sucesso",
        description: "Marca removida com sucesso",
      });
    } catch (error) {
      console.error('Error removing brand:', error);
      toast({
        title: "Erro",
        description: "Não foi possível remover a marca",
        variant: "destructive",
      });
    }
  };

  const saveBrands = async () => {
    try {
      setSaving(true);
      
      for (const brand of brands) {
        if (brand.id.startsWith('temp_')) {
          // Insert new brand
          const { error } = await supabase
            .from('brand_management')
            .insert({
              brand_name: brand.brand_name,
              vendor_name: brand.vendor_name,
              logo_url: brand.logo_url,
              custom_logo_url: brand.custom_logo_url,
              is_active: brand.is_active,
              sort_order: brand.sort_order
            });

          if (error) throw error;
        } else {
          // Update existing brand
          const { error } = await supabase
            .from('brand_management')
            .update({
              brand_name: brand.brand_name,
              vendor_name: brand.vendor_name,
              logo_url: brand.logo_url,
              custom_logo_url: brand.custom_logo_url,
              is_active: brand.is_active,
              sort_order: brand.sort_order
            })
            .eq('id', brand.id);

          if (error) throw error;
        }
      }

      toast({
        title: "Sucesso",
        description: "Marcas salvas com sucesso",
      });
      
      // Reload brands to get fresh IDs
      await loadBrands();
    } catch (error) {
      console.error('Error saving brands:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar as marcas",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Carregando...
          </CardTitle>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Section Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Configurações da Seção</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="title">Título da Seção</Label>
            <Input
              id="title"
              value={getFieldValue('title')}
              onChange={(e) => onFieldUpdate('title', e.target.value)}
              placeholder="Principais Marcas"
            />
          </div>
          
          <div>
            <Label htmlFor="subtitle">Subtítulo</Label>
            <Input
              id="subtitle"
              value={getFieldValue('subtitle')}
              onChange={(e) => onFieldUpdate('subtitle', e.target.value)}
              placeholder="Trabalhamos com as melhores marcas do mercado"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <Switch
              id="show_logos"
              checked={getFieldValue('show_logos') === 'true'}
              onCheckedChange={(checked) => onFieldUpdate('show_logos', checked.toString())}
            />
            <Label htmlFor="show_logos">Mostrar Logos das Marcas</Label>
          </div>
        </CardContent>
      </Card>

      {/* Brands Management */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Gerenciar Marcas ({brands.length})
          </CardTitle>
          <Button onClick={addBrand} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Marca
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {brands.map((brand, index) => (
              <div key={brand.id} className="p-4 border rounded-lg">
                <div className="grid grid-cols-1 gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Nome da Marca</Label>
                      <Input
                        value={brand.brand_name}
                        onChange={(e) => updateBrand(index, 'brand_name', e.target.value)}
                        placeholder="Nome da marca"
                      />
                    </div>
                    
                    <div>
                      <Label>Vendor Name (Shopify)</Label>
                      <Input
                        value={brand.vendor_name || ''}
                        onChange={(e) => updateBrand(index, 'vendor_name', e.target.value)}
                        placeholder="Nome do vendor no Shopify"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <BrandImageUpload
                      value={brand.custom_logo_url || ''}
                      onChange={(url) => updateBrand(index, 'custom_logo_url', url)}
                      logoUrl={brand.logo_url}
                      brandName={brand.brand_name}
                      label="Logo da Marca"
                      placeholder="URL do logo personalizado"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between pt-2 border-t">
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={brand.is_active}
                        onCheckedChange={(checked) => updateBrand(index, 'is_active', checked)}
                      />
                      <Label>Marca Ativa</Label>
                    </div>
                    
                    <Button
                      onClick={() => removeBrand(index)}
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            
            {brands.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                Nenhuma marca cadastrada. Clique em "Adicionar Marca" para começar.
              </div>
            )}
          </div>
          
          {brands.length > 0 && (
            <div className="mt-6 flex justify-end">
              <Button onClick={saveBrands} disabled={saving}>
                {saving ? 'Salvando...' : 'Salvar Marcas'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};