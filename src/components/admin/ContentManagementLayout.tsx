import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { ContentSidebar } from './ContentSidebar';
import { BannerEditor } from './BannerEditor';
import { HeroSlideEditor } from './HeroSlideEditor';
import { ContentEditor } from './ContentEditor';
import { Globe, ArrowLeft, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ContentManagementLayoutProps {
  sections: any[];
  fields: any[];
  contentData: any[];
  onSaveContent: (sectionId: string, fieldKey: string, data: any) => Promise<void>;
  loading: boolean;
}

export const ContentManagementLayout = ({ 
  sections, 
  fields, 
  contentData, 
  onSaveContent, 
  loading 
}: ContentManagementLayoutProps) => {
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [editMode, setEditMode] = useState<'content' | 'banner' | 'hero' | null>(null);

  const handleSectionSelect = (sectionKey: string, mode: 'content' | 'banner' | 'hero') => {
    setSelectedSection(sectionKey);
    setEditMode(mode);
  };

  const handleBack = () => {
    setSelectedSection(null);
    setEditMode(null);
  };

  const renderEditor = () => {
    if (!selectedSection || !editMode) return null;

    const section = sections.find(s => s.section_key === selectedSection);
    if (!section) return null;

    switch (editMode) {
      case 'banner':
        return <BannerEditor onClose={handleBack} />;
      case 'hero':
        return <HeroSlideEditor onClose={handleBack} />;
      case 'content':
        const sectionFields = fields.filter(f => f.section_id === section.id);
        return (
          <ContentEditor
            section={section}
            fields={sectionFields}
            contentData={contentData}
            onSave={onSaveContent}
            onClose={handleBack}
          />
        );
      default:
        return null;
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      {/* Header */}
      <div className="border-b border-border/40 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Globe className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Gerenciamento de Conteúdo</h1>
                <p className="text-sm text-muted-foreground">
                  Edite todas as seções e conteúdos do seu site de forma hierárquica
                </p>
              </div>
            </div>
            {selectedSection && (
              <Button variant="outline" onClick={handleBack} className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Voltar
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="container max-w-7xl mx-auto p-6 space-y-6">
        {/* Top Section: Sidebar + Editor */}
        <div className="grid grid-cols-12 gap-6">
          {/* Sidebar */}
          <div className="col-span-12 lg:col-span-4 xl:col-span-3">
            <Card className="overflow-hidden bg-card/50 backdrop-blur-sm border-border/40">
              <ContentSidebar
                sections={sections}
                selectedSection={selectedSection}
                onSectionSelect={handleSectionSelect}
                loading={loading}
              />
            </Card>
          </div>

          {/* Editor Area */}
          <div className="col-span-12 lg:col-span-8 xl:col-span-9">
            <Card className="bg-card/50 backdrop-blur-sm border-border/40">
              {selectedSection ? (
                <div className="space-y-6">
                  {/* Info Card */}
                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 m-6 mb-0">
                    <div className="flex items-center gap-2 text-primary">
                      <Info className="w-4 h-4" />
                      <span className="text-sm font-medium">💡 Preview em Tempo Real</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      Todas as alterações aparecem automaticamente no preview da página. 
                      Olhe para o lado direito da tela para ver as mudanças em tempo real.
                    </p>
                  </div>
                  <div className="p-6 pt-0">
                    {renderEditor()}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center p-8">
                  <div className="text-center max-w-md">
                    <div className="p-4 rounded-full bg-muted/50 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                      <Globe className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-medium mb-2">Selecione uma seção para editar</h3>
                    <p className="text-muted-foreground">
                      Use a navegação à esquerda para escolher qual seção do seu site você deseja personalizar.
                      Organize seu conteúdo de forma hierárquica: Header → Homepage → Footer
                    </p>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};