import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Palette, Layout, Move, DollarSign, Percent } from 'lucide-react';

interface SectionCustomizationProps {
  formData: {
    visual_theme: string;
    layout_style: string;
    accent_color: string;
    spacing: string;
    show_prices: boolean;
    show_discount: boolean;
  };
  onUpdate: (field: string, value: any) => void;
}

export const SectionCustomization = ({ formData, onUpdate }: SectionCustomizationProps) => {
  const colorOptions = [
    { value: '#6BA14A', label: 'Verde Padrão', color: '#6BA14A' },
    { value: '#E74C3C', label: 'Vermelho', color: '#E74C3C' },
    { value: '#3498DB', label: 'Azul', color: '#3498DB' },
    { value: '#F39C12', label: 'Laranja', color: '#F39C12' },
    { value: '#9B59B6', label: 'Roxo', color: '#9B59B6' },
    { value: '#1ABC9C', label: 'Turquesa', color: '#1ABC9C' },
  ];

  return (
    <Card className="border-0 shadow-card bg-gradient-subtle">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Palette className="w-5 h-5 text-primary" />
          Personalização Visual
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Theme Selection */}
        <div className="space-y-3">
          <Label className="text-sm font-medium flex items-center gap-2">
            <Layout className="w-4 h-4" />
            Tema da Seção
          </Label>
          <Select
            value={formData.visual_theme}
            onValueChange={(value) => onUpdate('visual_theme', value)}
          >
            <SelectTrigger className="border-border bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="light">Claro</SelectItem>
              <SelectItem value="dark">Escuro</SelectItem>
              <SelectItem value="colorful">Colorido</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Layout Style */}
        <div className="space-y-3">
          <Label className="text-sm font-medium flex items-center gap-2">
            <Layout className="w-4 h-4" />
            Estilo do Layout
          </Label>
          <Select
            value={formData.layout_style}
            onValueChange={(value) => onUpdate('layout_style', value)}
          >
            <SelectTrigger className="border-border bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="grid-2x2">Grade 2x2</SelectItem>
              <SelectItem value="grid-3x3">Grade 3x3</SelectItem>
              <SelectItem value="grid-4x4">Grade 4x4</SelectItem>
              <SelectItem value="carousel">Carrossel</SelectItem>
              <SelectItem value="list">Lista</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Accent Color */}
        <div className="space-y-3">
          <Label className="text-sm font-medium flex items-center gap-2">
            <Palette className="w-4 h-4" />
            Cor de Destaque
          </Label>
          <div className="grid grid-cols-3 gap-2">
            {colorOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => onUpdate('accent_color', option.value)}
                className={`
                  flex items-center gap-2 p-3 rounded-lg border transition-all
                  ${formData.accent_color === option.value 
                    ? 'border-primary bg-primary/5 ring-2 ring-primary/20' 
                    : 'border-border hover:border-primary/50 bg-background'
                  }
                `}
              >
                <div 
                  className="w-4 h-4 rounded-full border border-gray-200"
                  style={{ backgroundColor: option.color }}
                />
                <span className="text-xs font-medium truncate">{option.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Spacing */}
        <div className="space-y-3">
          <Label className="text-sm font-medium flex items-center gap-2">
            <Move className="w-4 h-4" />
            Espaçamento
          </Label>
          <Select
            value={formData.spacing}
            onValueChange={(value) => onUpdate('spacing', value)}
          >
            <SelectTrigger className="border-border bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="compact">Compacto</SelectItem>
              <SelectItem value="normal">Normal</SelectItem>
              <SelectItem value="spacious">Espaçoso</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Display Options */}
        <div className="space-y-4 pt-2 border-t border-border">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Mostrar Preços
            </Label>
            <Switch
              checked={formData.show_prices}
              onCheckedChange={(checked) => onUpdate('show_prices', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Percent className="w-4 h-4" />
              Mostrar Desconto
            </Label>
            <Switch
              checked={formData.show_discount}
              onCheckedChange={(checked) => onUpdate('show_discount', checked)}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};