import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Edit, Trash2, GripVertical, Eye, ChevronUp, ChevronDown, Palette } from 'lucide-react';

interface FeaturedSection {
  id: string;
  section_name: string;
  title: string;
  collection_id: string | null;
  is_active: boolean;
  sort_order: number;
  visual_theme?: string;
  layout_style?: string;
  accent_color?: string;
  spacing?: string;
  show_prices?: boolean;
  show_discount?: boolean;
  collections?: {
    id: string;
    name: string;
  };
}

interface DragDropSectionTableProps {
  sections: FeaturedSection[];
  onReorder: (sections: FeaturedSection[]) => void;
  onEdit: (section: FeaturedSection) => void;
  onDelete: (id: string) => void;
  onMoveUp: (section: FeaturedSection) => void;
  onMoveDown: (section: FeaturedSection) => void;
}

interface SortableRowProps {
  section: FeaturedSection;
  index: number;
  onEdit: (section: FeaturedSection) => void;
  onDelete: (id: string) => void;
  onMoveUp: (section: FeaturedSection) => void;
  onMoveDown: (section: FeaturedSection) => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
}

const SortableRow = ({ 
  section, 
  index, 
  onEdit, 
  onDelete, 
  onMoveUp, 
  onMoveDown,
  canMoveUp,
  canMoveDown 
}: SortableRowProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const getThemeIcon = (theme?: string) => {
    switch (theme) {
      case 'dark': return '🌙';
      case 'colorful': return '🎨';
      default: return '☀️';
    }
  };

  const getLayoutName = (layout?: string) => {
    switch (layout) {
      case 'grid-2x2': return '2×2';
      case 'grid-3x3': return '3×3';
      case 'grid-4x4': return '4×4';
      case 'carousel': return 'Carrossel';
      case 'list': return 'Lista';
      default: return '3×3';
    }
  };

  const formatOrder = (order: number) => {
    const suffixes = ['º', 'º', 'º'];
    return `${order}${suffixes[0]}`;
  };

  return (
    <TableRow 
      ref={setNodeRef} 
      style={style} 
      className={`
        border-border transition-all duration-200
        ${isDragging ? 'opacity-50 bg-muted/20 shadow-lg' : 'hover:bg-muted/5'}
      `}
    >
      {/* Drag Handle */}
      <TableCell className="w-12 px-2">
        <div className="flex items-center gap-1">
          <button
            {...attributes}
            {...listeners}
            className="p-1 rounded hover:bg-muted transition-colors cursor-grab active:cursor-grabbing"
          >
            <GripVertical className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </TableCell>

      {/* Order */}
      <TableCell className="font-mono text-sm">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            {formatOrder(section.sort_order)}
          </Badge>
          <div className="flex flex-col gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onMoveUp(section)}
              disabled={!canMoveUp}
              className="h-5 w-5 p-0"
            >
              <ChevronUp className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onMoveDown(section)}
              disabled={!canMoveDown}
              className="h-5 w-5 p-0"
            >
              <ChevronDown className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </TableCell>

      {/* Section Info */}
      <TableCell>
        <div className="space-y-1">
          <div className="font-medium text-sm">{section.section_name}</div>
          <div className="text-xs text-muted-foreground">{section.title}</div>
        </div>
      </TableCell>

      {/* Collection */}
      <TableCell>
        <Badge variant="secondary" className="text-xs">
          {section.collections?.name || 'Nenhuma'}
        </Badge>
      </TableCell>

      {/* Visual Settings */}
      <TableCell>
        <div className="flex items-center gap-2">
          <span className="text-sm">{getThemeIcon(section.visual_theme)}</span>
          <Badge variant="outline" className="text-xs">
            {getLayoutName(section.layout_style)}
          </Badge>
          {section.accent_color && (
            <div 
              className="w-3 h-3 rounded-full border border-gray-200"
              style={{ backgroundColor: section.accent_color }}
            />
          )}
        </div>
      </TableCell>

      {/* Status */}
      <TableCell>
            <Badge 
              variant={section.is_active ? "active" : "inactive"}
              className="text-xs"
            >
          <Eye className="w-3 h-3 mr-1" />
          {section.is_active ? 'Ativa' : 'Inativa'}
        </Badge>
      </TableCell>

      {/* Actions */}
      <TableCell>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(section)}
            className="h-8 w-8 p-0 hover:bg-primary/10"
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(section.id)}
            className="h-8 w-8 p-0 hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
};

export const DragDropSectionTable = ({ 
  sections, 
  onReorder, 
  onEdit, 
  onDelete, 
  onMoveUp, 
  onMoveDown 
}: DragDropSectionTableProps) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = sections.findIndex((section) => section.id === active.id);
      const newIndex = sections.findIndex((section) => section.id === over?.id);
      
      const reorderedSections = arrayMove(sections, oldIndex, newIndex);
      
      // Update sort_order for all sections
      const updatedSections = reorderedSections.map((section, index) => ({
        ...section,
        sort_order: index + 1
      }));
      
      onReorder(updatedSections);
    }
  };

  return (
    <Card className="border-0 shadow-card bg-gradient-subtle">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Palette className="w-5 h-5 text-primary" />
          Seções Configuradas
        </CardTitle>
      </CardHeader>
      <CardContent>
        <DndContext 
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext 
            items={sections.map(s => s.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="w-12"></TableHead>
                    <TableHead className="w-20">Ordem</TableHead>
                    <TableHead>Seção</TableHead>
                    <TableHead>Coleção</TableHead>
                    <TableHead>Visual</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-20">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sections.map((section, index) => (
                    <SortableRow
                      key={section.id}
                      section={section}
                      index={index}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onMoveUp={onMoveUp}
                      onMoveDown={onMoveDown}
                      canMoveUp={index > 0}
                      canMoveDown={index < sections.length - 1}
                    />
                  ))}
                </TableBody>
              </Table>
            </div>
          </SortableContext>
        </DndContext>
        
        {sections.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Palette className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-sm">Nenhuma seção configurada ainda.</p>
            <p className="text-xs">Clique em "Nova Seção" para começar.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};