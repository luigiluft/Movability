import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ArrowUpDown, Hash } from 'lucide-react';

interface OrderingFieldProps {
  value: number;
  onChange: (value: number) => void;
  existingOrders: number[];
  isEditing?: boolean;
}

export const OrderingField = ({ 
  value, 
  onChange, 
  existingOrders, 
  isEditing = false 
}: OrderingFieldProps) => {
  const maxOrder = Math.max(...existingOrders, 0);
  const suggestedOrder = maxOrder + 1;
  
  // Filter out current value when editing
  const occupiedPositions = isEditing 
    ? existingOrders.filter(order => order !== value)
    : existingOrders;
    
  const sortedPositions = [...occupiedPositions].sort((a, b) => a - b);

  const handleSuggestionClick = () => {
    onChange(suggestedOrder);
  };

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium flex items-center gap-2">
        <Hash className="w-4 h-4" />
        Ordem de Exibição
      </Label>
      
      <div className="space-y-3">
        <div className="relative">
          <Input
            type="number"
            min="1"
            value={value || ''}
            onChange={(e) => onChange(Number(e.target.value) || 0)}
            placeholder={`Sugerido: ${suggestedOrder}`}
            className="pr-12"
          />
          <button
            type="button"
            onClick={handleSuggestionClick}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-muted transition-colors"
            title="Usar ordem sugerida"
          >
            <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
        
        {sortedPositions.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs text-muted-foreground">
              Posições ocupadas:
            </div>
            <div className="flex flex-wrap gap-1">
              {sortedPositions.map((position, index) => (
                <Badge 
                  key={position}
                  variant="outline" 
                  className="text-xs h-6"
                >
                  {position}º
                </Badge>
              ))}
            </div>
          </div>
        )}
        
        <div className="text-xs text-muted-foreground bg-muted/20 p-2 rounded-md">
          💡 <strong>Próxima posição sugerida:</strong> {suggestedOrder}º
        </div>
      </div>
    </div>
  );
};