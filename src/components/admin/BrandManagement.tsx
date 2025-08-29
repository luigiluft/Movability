// Remove drag-and-drop imports and use simple buttons
import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, Upload, Save, MoveUp, MoveDown } from 'lucide-react';
import { MediaUpload } from '../MediaUpload';

interface Brand {
  id: string;
  brand_name: string;
  vendor_name: string | null;
  logo_url: string | null;
  custom_logo_url: string | null;
  is_active: boolean;
  sort_order: number;
}

interface BrandFormData {
  brand_name: string;
  vendor_name: string;
  logo_url: string;
  custom_logo_url: string;
  is_active: boolean;
}

export const BrandManagement = () => {
  const { toast } = useToast();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [availableVendors, setAvailableVendors] = useState<string[]>([]);
  const [formData, setFormData] = useState<BrandFormData>({
    brand_name: '',
    vendor_name: '',
    logo_url: '',
    custom_logo_url: '',
    is_active: true
  });

  useEffect(() => {
    loadBrands();
    loadAvailableVendors();
  }, []);

  const loadBrands = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('brand_management')
        .select('*')
        .order('sort_order');

      if (error) throw error;
      setBrands(data || []);
    } catch (error) {
      console.error('Error loading brands:', error);
      toast({
        title: 'Erro ao carregar marcas',
        description: 'Não foi possível carregar as marcas.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const loadAvailableVendors = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('vendor')
        .not('vendor', 'is', null);

      if (error) throw error;

      const uniqueVendors = [...new Set(data?.map(p => p.vendor).filter(Boolean))];
      setAvailableVendors(uniqueVendors);
    } catch (error) {
      console.error('Error loading vendors:', error);
    }
  };

  const handleReorder = (result: any) => {
    if (!result.destination) return;

    const items = Array.from(brands);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const updatedItems = items.map((item, index) => ({
      ...item,
      sort_order: index + 1
    }));

    setBrands(updatedItems);
    saveBrandOrder(updatedItems);
  };

  const saveBrandOrder = async (updatedBrands: Brand[]) => {
    try {
      // Update brands individually to avoid upsert issues
      await Promise.all(
        updatedBrands.map(brand =>
          supabase
            .from('brand_management')
            .update({ sort_order: brand.sort_order })
            .eq('id', brand.id)
        )
      );

      toast({
        title: 'Ordem atualizada!',
        description: 'A ordem das marcas foi salva com sucesso.',
      });
    } catch (error) {
      console.error('Error saving brand order:', error);
      toast({
        title: 'Erro ao salvar ordem',
        description: 'Não foi possível salvar a nova ordem das marcas.',
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (brand: Brand) => {
    setEditingBrand(brand);
    setFormData({
      brand_name: brand.brand_name,
      vendor_name: brand.vendor_name || '',
      logo_url: brand.logo_url || '',
      custom_logo_url: brand.custom_logo_url || '',
      is_active: brand.is_active
    });
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setEditingBrand(null);
    setFormData({
      brand_name: '',
      vendor_name: '',
      logo_url: '',
      custom_logo_url: '',
      is_active: true
    });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.brand_name.trim()) {
      toast({
        title: 'Erro de validação',
        description: 'Nome da marca é obrigatório.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const brandData = {
        brand_name: formData.brand_name.trim(),
        vendor_name: formData.vendor_name.trim() || null,
        logo_url: formData.logo_url.trim() || null,
        custom_logo_url: formData.custom_logo_url.trim() || null,
        is_active: formData.is_active,
        sort_order: editingBrand ? editingBrand.sort_order : (brands.length + 1)
      };

      let error;
      if (editingBrand) {
        ({ error } = await supabase
          .from('brand_management')
          .update(brandData)
          .eq('id', editingBrand.id));
      } else {
        ({ error } = await supabase
          .from('brand_management')
          .insert([brandData]));
      }

      if (error) throw error;

      toast({
        title: editingBrand ? 'Marca atualizada!' : 'Marca criada!',
        description: `${formData.brand_name} foi ${editingBrand ? 'atualizada' : 'criada'} com sucesso.`,
      });

      setIsDialogOpen(false);
      loadBrands();
    } catch (error) {
      console.error('Error saving brand:', error);
      toast({
        title: 'Erro ao salvar',
        description: 'Não foi possível salvar a marca.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (brand: Brand) => {
    if (!confirm(`Tem certeza que deseja excluir a marca "${brand.brand_name}"?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('brand_management')
        .delete()
        .eq('id', brand.id);

      if (error) throw error;

      toast({
        title: 'Marca excluída!',
        description: `${brand.brand_name} foi removida com sucesso.`,
      });

      loadBrands();
    } catch (error) {
      console.error('Error deleting brand:', error);
      toast({
        title: 'Erro ao excluir',
        description: 'Não foi possível excluir a marca.',
        variant: 'destructive',
      });
    }
  };

  const toggleBrandActive = async (brand: Brand) => {
    try {
      const { error } = await supabase
        .from('brand_management')
        .update({ is_active: !brand.is_active })
        .eq('id', brand.id);

      if (error) throw error;

      setBrands(prev => prev.map(b => 
        b.id === brand.id ? { ...b, is_active: !b.is_active } : b
      ));

      toast({
        title: brand.is_active ? 'Marca desativada!' : 'Marca ativada!',
        description: `${brand.brand_name} foi ${brand.is_active ? 'desativada' : 'ativada'}.`,
      });
    } catch (error) {
      console.error('Error toggling brand:', error);
      toast({
        title: 'Erro ao alterar marca',
        description: 'Não foi possível alterar o status da marca.',
        variant: 'destructive',
      });
    }
  };

  const getDisplayLogo = (brand: Brand) => {
    return brand.custom_logo_url || brand.logo_url;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Gerenciamento de Marcas</h3>
          <p className="text-sm text-muted-foreground">
            Configure as marcas que aparecem na seção "Top Marcas"
          </p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Adicionar Marca
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Marcas Configuradas</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">Ordem</TableHead>
                <TableHead>Logo</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>Vendor Shopify</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-32">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {brands.map((brand, index) => (
                <TableRow key={brand.id}>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Button
                        size="sm"
                        variant="ghost" 
                        className="h-6 w-6 p-0"
                        onClick={() => {
                          if (index === 0) return;
                          const newBrands = [...brands];
                          [newBrands[index - 1], newBrands[index]] = [newBrands[index], newBrands[index - 1]];
                          const updated = newBrands.map((b, i) => ({ ...b, sort_order: i + 1 }));
                          setBrands(updated);
                          saveBrandOrder(updated);
                        }}
                        disabled={index === 0}
                      >
                        <MoveUp className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0" 
                        onClick={() => {
                          if (index === brands.length - 1) return;
                          const newBrands = [...brands];
                          [newBrands[index], newBrands[index + 1]] = [newBrands[index + 1], newBrands[index]];
                          const updated = newBrands.map((b, i) => ({ ...b, sort_order: i + 1 }));
                          setBrands(updated);
                          saveBrandOrder(updated);
                        }}
                        disabled={index === brands.length - 1}
                      >
                        <MoveDown className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getDisplayLogo(brand) ? (
                      <img 
                        src={getDisplayLogo(brand)!} 
                        alt={brand.brand_name}
                        className="h-8 w-16 object-contain"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="h-8 w-16 bg-muted rounded flex items-center justify-center text-xs text-muted-foreground">
                        Logo
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{brand.brand_name}</TableCell>
                  <TableCell>
                    {brand.vendor_name ? (
                      <Badge variant="outline">{brand.vendor_name}</Badge>
                    ) : (
                      <span className="text-muted-foreground text-sm">Não vinculado</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={brand.is_active}
                      onCheckedChange={() => toggleBrandActive(brand)}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleEdit(brand)}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleDelete(brand)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {brands.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">Nenhuma marca configurada</p>
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Primeira Marca
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Brand Edit/Create Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingBrand ? 'Editar Marca' : 'Adicionar Nova Marca'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="brand_name">Nome da Marca *</Label>
                <Input
                  id="brand_name"
                  value={formData.brand_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, brand_name: e.target.value }))}
                  placeholder="Ex: BMC, Bianchi..."
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="vendor_name">Vendor no Shopify</Label>
                <Input
                  id="vendor_name"
                  value={formData.vendor_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, vendor_name: e.target.value }))}
                  placeholder="Nome exato do vendor no Shopify"
                  list="vendors"
                />
                <datalist id="vendors">
                  {availableVendors.map(vendor => (
                    <option key={vendor} value={vendor} />
                  ))}
                </datalist>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="logo_url">URL do Logo</Label>
                <Input
                  id="logo_url"
                  value={formData.logo_url}
                  onChange={(e) => setFormData(prev => ({ ...prev, logo_url: e.target.value }))}
                  placeholder="https://exemplo.com/logo.png"
                />
              </div>

              <div className="space-y-2">
                <Label>Upload de Logo Personalizado</Label>
                <div className="border-2 border-dashed border-muted rounded-lg p-4">
                  <MediaUpload
                    value={formData.custom_logo_url}
                    onChange={(url) => setFormData(prev => ({ ...prev, custom_logo_url: url }))}
                    label=""
                  />
                </div>
                {formData.custom_logo_url && (
                  <div className="mt-2">
                    <img 
                      src={formData.custom_logo_url} 
                      alt="Logo preview"
                      className="h-16 object-contain border rounded"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
              />
              <Label>Marca ativa na seção "Top Marcas"</Label>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSave} disabled={loading}>
                <Save className="h-4 w-4 mr-2" />
                {loading ? 'Salvando...' : editingBrand ? 'Atualizar' : 'Criar'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};