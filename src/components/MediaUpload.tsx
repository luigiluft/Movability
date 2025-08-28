import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, X, ExternalLink, Play } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface MediaUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  placeholder?: string;
}

export const MediaUpload = ({ value, onChange, label = 'Mídia', placeholder = 'URL da mídia ou faça upload' }: MediaUploadProps) => {
  const [uploading, setUploading] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const getFileType = (url: string): 'video' | 'image' => {
    const extension = url.split('.').pop()?.toLowerCase();
    return extension === 'mp4' ? 'video' : 'image';
  };

  const uploadMedia = async (file: File) => {
    setUploading(true);
    try {
      // Generate unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `hero/${fileName}`;

      // Upload file to Supabase Storage
      const { data, error } = await supabase.storage
        .from('hero-images')
        .upload(filePath, file);

      if (error) {
        throw error;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('hero-images')
        .getPublicUrl(data.path);

      onChange(publicUrl);
      
      toast({
        title: 'Mídia enviada!',
        description: 'O arquivo foi enviado com sucesso.',
      });
    } catch (error) {
      console.error('Error uploading media:', error);
      toast({
        title: 'Erro no upload',
        description: 'Não foi possível enviar o arquivo. Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
    }
  };

  const validateVideoDuration = (file: File): Promise<boolean> => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      
      const timeout = setTimeout(() => {
        console.log('Video validation timeout');
        window.URL.revokeObjectURL(video.src);
        resolve(true); // Allow upload if validation fails due to timeout
      }, 5000); // 5 second timeout
      
      video.onloadedmetadata = () => {
        clearTimeout(timeout);
        console.log('Video duration:', video.duration, 'seconds');
        window.URL.revokeObjectURL(video.src);
        resolve(video.duration <= 30); // 30 seconds max
      };
      
      video.onerror = (error) => {
        clearTimeout(timeout);
        console.error('Error loading video metadata:', error);
        window.URL.revokeObjectURL(video.src);
        resolve(true); // Allow upload if validation fails due to error
      };
      
      video.src = URL.createObjectURL(file);
    });
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      console.log('File selected:', { name: file.name, type: file.type, size: file.size });
      
      // Validate file type - more comprehensive validation
      const validImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/jpg'];
      const validVideoTypes = ['video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo'];
      
      // Check by MIME type first
      const isValidImage = validImageTypes.includes(file.type);
      const isValidVideo = validVideoTypes.includes(file.type);
      
      // Fallback: check by file extension if MIME type validation fails
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      const validImageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
      const validVideoExtensions = ['mp4', 'mov', 'avi'];
      
      const isValidImageExt = validImageExtensions.includes(fileExtension || '');
      const isValidVideoExt = validVideoExtensions.includes(fileExtension || '');
      
      const finalIsValidImage = isValidImage || isValidImageExt;
      const finalIsValidVideo = isValidVideo || isValidVideoExt;

      if (!finalIsValidImage && !finalIsValidVideo) {
        console.log('File validation failed:', { type: file.type, extension: fileExtension });
        toast({
          title: 'Arquivo inválido',
          description: 'Aceitamos apenas imagens (JPEG, PNG, GIF, WebP) ou vídeos MP4.',
          variant: 'destructive',
        });
        return;
      }

      // Validate file size
      const maxImageSize = 5 * 1024 * 1024; // 5MB for images
      const maxVideoSize = 50 * 1024 * 1024; // 50MB for videos
      const maxSize = finalIsValidVideo ? maxVideoSize : maxImageSize;

      console.log('File size validation:', { size: file.size, maxSize, isVideo: finalIsValidVideo });

      if (file.size > maxSize) {
        const sizeText = finalIsValidVideo ? '50MB' : '5MB';
        console.log('File too large:', { size: file.size, maxSize });
        toast({
          title: 'Arquivo muito grande',
          description: `O arquivo deve ter no máximo ${sizeText}.`,
          variant: 'destructive',
        });
        return;
      }

      // Validate video duration
      if (finalIsValidVideo) {
        console.log('Starting video duration validation...');
        try {
          const isValidDuration = await validateVideoDuration(file);
          console.log('Video duration validation result:', isValidDuration);
          if (!isValidDuration) {
            toast({
              title: 'Vídeo muito longo',
              description: 'O vídeo deve ter no máximo 30 segundos.',
              variant: 'destructive',
            });
            return;
          }
        } catch (error) {
          console.error('Error validating video duration:', error);
          toast({
            title: 'Erro na validação',
            description: 'Não foi possível validar a duração do vídeo. Prosseguindo com o upload.',
          });
        }
      }

      uploadMedia(file);
    }
  };

  const clearMedia = () => {
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const mediaType = value ? getFileType(value) : null;

  return (
    <div className="space-y-3">
      <Label>{label}</Label>
      
      {/* Media Preview */}
      {value && (
        <div className="relative inline-block">
          {mediaType === 'video' ? (
            <div className="relative">
              <video 
                src={value} 
                className="w-full max-w-sm h-32 object-cover rounded-lg border"
                controls
                muted
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-lg">
                <Play className="h-8 w-8 text-white" />
              </div>
            </div>
          ) : (
            <img 
              src={value} 
              alt="Preview" 
              className="w-full max-w-sm h-32 object-cover rounded-lg border"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          )}
          <Button
            variant="destructive"
            size="sm"
            className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
            onClick={clearMedia}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      )}

      {/* Upload Options */}
      <div className="flex gap-2 flex-wrap">
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-2"
        >
          <Upload className="h-4 w-4" />
          {uploading ? 'Enviando...' : 'Upload Mídia'}
        </Button>
        
        <Button
          type="button"
          variant="ghost"
          onClick={() => setShowUrlInput(!showUrlInput)}
          className="flex items-center gap-2"
        >
          <ExternalLink className="h-4 w-4" />
          URL Externa
        </Button>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/mp4,video/mpeg,video/quicktime,.mp4,.mov,.avi"
        className="hidden"
        onChange={handleFileSelect}
      />

      {/* URL Input */}
      {showUrlInput && (
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="mt-2"
        />
      )}

      {/* Helper text */}
      <p className="text-xs text-muted-foreground">
        Faça upload de imagem (máx. 5MB), GIF (máx. 5MB) ou vídeo MP4 (máx. 50MB, 30s) ou cole uma URL externa.
      </p>
    </div>
  );
};