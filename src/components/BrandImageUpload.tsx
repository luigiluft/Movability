import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Upload, X, ExternalLink, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface BrandImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  logoUrl?: string; // Fallback logo from Shopify/existing
  brandName?: string;
  label?: string;
  placeholder?: string;
}

export const BrandImageUpload = ({ 
  value, 
  onChange, 
  logoUrl, 
  brandName = 'marca',
  label = 'Logo da Marca', 
  placeholder = 'URL do logo ou faça upload'
}: BrandImageUploadProps) => {
  const [uploading, setUploading] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Determine which image to display and its source
  const getDisplayImage = () => {
    if (value) return { url: value, source: 'upload' };
    if (logoUrl) return { url: logoUrl, source: 'shopify' };
    return null;
  };

  const displayImage = getDisplayImage();

  const uploadImage = async (file: File) => {
    setUploading(true);
    try {
      // Generate unique filename with brand reference
      const fileExt = file.name.split('.').pop();
      const sanitizedBrandName = brandName.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
      const fileName = `${sanitizedBrandName}-${Date.now()}.${fileExt}`;
      const filePath = `logos/${fileName}`;

      // Upload file to Supabase Storage
      const { data, error } = await supabase.storage
        .from('brand-logos')
        .upload(filePath, file);

      if (error) {
        throw error;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('brand-logos')
        .getPublicUrl(data.path);

      onChange(publicUrl);
      
      toast({
        title: 'Logo enviado!',
        description: 'O logo da marca foi enviado com sucesso.',
      });
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: 'Erro no upload',
        description: 'Não foi possível enviar o logo. Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: 'Arquivo inválido',
          description: 'Por favor, selecione apenas arquivos de imagem.',
          variant: 'destructive',
        });
        return;
      }

      // Validate file size (max 2MB for logos)
      if (file.size > 2 * 1024 * 1024) {
        toast({
          title: 'Arquivo muito grande',
          description: 'O logo deve ter no máximo 2MB.',
          variant: 'destructive',
        });
        return;
      }

      uploadImage(file);
    }
  };

  const clearImage = () => {
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <Label className="flex items-center gap-2">
        <ImageIcon className="h-4 w-4" />
        {label}
      </Label>
      
      {/* Current Image Preview */}
      {displayImage && (
        <div className="relative w-full">
          <div className="relative w-32 h-32 mx-auto bg-background border-2 border-dashed border-border rounded-lg overflow-hidden">
            <img 
              src={displayImage.url} 
              alt={`Logo ${brandName}`} 
              className="w-full h-full object-contain p-2"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            {value && (
              <Button
                variant="destructive"
                size="sm"
                className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 shadow-lg"
                onClick={clearImage}
              >
                <X className="h-3 w-3" />
              </Button>
            )}
          </div>
          
          <div className="flex justify-center mt-2">
            <Badge 
              variant={displayImage.source === 'upload' ? 'default' : 'secondary'}
              className="text-xs"
            >
              {displayImage.source === 'upload' ? '📤 Upload próprio' : '🔗 Logo externo'}
            </Badge>
          </div>
        </div>
      )}

      {/* Upload Options */}
      <div className="flex gap-2 flex-wrap justify-center">
        <Button
          type="button"
          variant={value ? "outline" : "default"}
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-2"
          size="sm"
        >
          <Upload className="h-4 w-4" />
          {uploading ? 'Enviando...' : (value ? 'Trocar Logo' : 'Upload Logo')}
        </Button>
        
        <Button
          type="button"
          variant="ghost"
          onClick={() => setShowUrlInput(!showUrlInput)}
          className="flex items-center gap-2"
          size="sm"
        >
          <ExternalLink className="h-4 w-4" />
          URL Externa
        </Button>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileSelect}
      />

      {/* URL Input */}
      {showUrlInput && (
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="mt-2 text-sm"
        />
      )}

      {/* Helper text */}
      <p className="text-xs text-muted-foreground text-center">
        Upload de logo (máx. 2MB) ou use URL externa. {logoUrl && !value && 'Logo atual do Shopify será mantido se nenhum for enviado.'}
      </p>
    </div>
  );
};