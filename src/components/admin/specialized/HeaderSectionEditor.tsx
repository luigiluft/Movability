import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { ImageUpload } from "@/components/ImageUpload";
import { Upload } from "lucide-react";

interface HeaderSectionEditorProps {
  section: {
    id: string;
    section_key: string;
    section_title: string;
    content_fields?: Array<{
      id: string;
      field_key: string;
      field_type: string;
      field_label: string;
      field_value: string;
      field_description?: string;
      sort_order: number;
    }>;
  };
  onFieldUpdate: (sectionKey: string, fieldKey: string, value: string) => void;
}

export const HeaderSectionEditor = ({ section, onFieldUpdate }: HeaderSectionEditorProps) => {
  const [searchValue, setSearchValue] = useState('');
  const [languageValue, setLanguageValue] = useState('');
  const [loginValue, setLoginValue] = useState('');

  const getFieldValue = (fieldKey: string) => {
    return section.content_fields?.find(f => f.field_key === fieldKey)?.field_value || '';
  };

  // Initialize local state when section changes
  useEffect(() => {
    setSearchValue(getFieldValue('search_placeholder'));
    setLanguageValue(getFieldValue('language_display'));
    setLoginValue(getFieldValue('login_button_text'));
  }, [section.id]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Configurações do Header</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Logo Settings */}
          <div>
            <Label htmlFor="logo_upload">Logo (Imagem)</Label>
            <p className="text-sm text-muted-foreground mb-2">
              Faça upload da imagem do logo da empresa
            </p>
            <ImageUpload
              value={getFieldValue('logo_url')}
              onChange={(url) => onFieldUpdate(section.section_key, 'logo_url', url)}
            />
          </div>

          <Separator />

          {/* Search Settings */}
          <div>
            <Label htmlFor="search_placeholder">Placeholder da Busca</Label>
            <Input
              id="search_placeholder"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onBlur={(e) => onFieldUpdate(section.section_key, 'search_placeholder', e.target.value)}
              placeholder="O que você está procurando?"
            />
          </div>

          <Separator />

          {/* Language Settings */}
          <div>
            <Label htmlFor="language_display">Exibição Idioma/País</Label>
            <Input
              id="language_display"
              value={languageValue}
              onChange={(e) => setLanguageValue(e.target.value)}
              onBlur={(e) => onFieldUpdate(section.section_key, 'language_display', e.target.value)}
              placeholder="PT | BR"
            />
          </div>

          {/* Login Button */}
          <div>
            <Label htmlFor="login_button_text">Texto do Botão de Login</Label>
            <Input
              id="login_button_text"
              value={loginValue}
              onChange={(e) => setLoginValue(e.target.value)}
              onBlur={(e) => onFieldUpdate(section.section_key, 'login_button_text', e.target.value)}
              placeholder="Entrar"
            />
          </div>

          <Separator />

          {/* Visibility Settings */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="show_admin_link">Mostrar Link Admin</Label>
                <p className="text-sm text-muted-foreground">Exibir ícone de administração no header</p>
              </div>
              <Switch
                id="show_admin_link"
                checked={getFieldValue('show_admin_link') === 'true'}
                onCheckedChange={(checked) => 
                  onFieldUpdate(section.section_key, 'show_admin_link', checked.toString())
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="show_language">Mostrar Seletor de Idioma</Label>
                <p className="text-sm text-muted-foreground">Exibir seletor de idioma/país no header</p>
              </div>
              <Switch
                id="show_language"
                checked={getFieldValue('show_language') === 'true'}
                onCheckedChange={(checked) => 
                  onFieldUpdate(section.section_key, 'show_language', checked.toString())
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              ✨ As alterações aparecerão automaticamente no preview global abaixo
            </p>
            <p className="text-xs text-muted-foreground">
              Salve as alterações para ver as mudanças aplicadas no header do site
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};