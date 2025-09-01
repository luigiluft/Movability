import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, CheckCircle, AlertCircle, Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';

interface PendingChange {
  section_key: string;
  field_key: string;
  field_label: string;
  draft_value: string;
  published_value: string;
  has_changes: boolean;
}

interface SectionChanges {
  section_key: string;
  section_title: string;
  changes: PendingChange[];
  total_changes: number;
}

export const PublishManager = () => {
  const [sectionChanges, setSectionChanges] = useState<SectionChanges[]>([]);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState<string | null>(null);
  const [publishingAll, setPublishingAll] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadChanges();
  }, []);

  const loadChanges = async () => {
    try {
      setLoading(true);

      // Get all draft content
      const { data: draftData, error: draftError } = await supabase
        .from('site_content_new')
        .select('*')
        .order('section_key, sort_order');

      if (draftError) throw draftError;

      // Get all published content
      const { data: publishedData, error: publishedError } = await supabase
        .from('site_content')
        .select('*');

      if (publishedError) throw publishedError;

      // Create a map of published content for easy lookup
      const publishedMap: Record<string, string> = {};
      publishedData?.forEach(item => {
        const key = `${item.section || 'unknown'}_${item.field_key || item.key}`;
        publishedMap[key] = item.value;
      });

      // Group draft data by section and compare with published
      const sectionMap: Record<string, PendingChange[]> = {};
      
      draftData?.forEach(item => {
        if (!sectionMap[item.section_key]) {
          sectionMap[item.section_key] = [];
        }

        const publishedKey = `${item.section_key}_${item.field_key}`;
        const publishedValue = publishedMap[publishedKey] || '';
        const draftValue = item.field_value || '';

        sectionMap[item.section_key].push({
          section_key: item.section_key,
          field_key: item.field_key,
          field_label: item.field_label,
          draft_value: draftValue,
          published_value: publishedValue,
          has_changes: draftValue !== publishedValue
        });
      });

      // Convert to sections with changes
      const sections: SectionChanges[] = Object.entries(sectionMap).map(([sectionKey, changes]) => ({
        section_key: sectionKey,
        section_title: sectionKey.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
        changes,
        total_changes: changes.filter(c => c.has_changes).length
      }));

      setSectionChanges(sections);

    } catch (error) {
      console.error('Error loading changes:', error);
      toast({
        title: 'Erro ao carregar alterações',
        description: 'Não foi possível carregar as alterações pendentes.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const publishSection = async (sectionKey: string) => {
    try {
      setPublishing(sectionKey);

      // Get draft content for this section
      const { data: draftData, error: draftError } = await supabase
        .from('site_content_new')
        .select('*')
        .eq('section_key', sectionKey);

      if (draftError) throw draftError;

      // Delete existing published content for this section
      const { error: deleteError } = await supabase
        .from('site_content')
        .delete()
        .eq('section', sectionKey);

      if (deleteError) throw deleteError;

      // Insert new published content
      if (draftData && draftData.length > 0) {
        const publishedContent = draftData.map(item => ({
          key: `${sectionKey}_${item.field_key}`,
          field_key: item.field_key,
          section: sectionKey,
          value: item.field_value || '',
          field_type: item.field_type,
          description: item.field_description
        }));

        const { error: insertError } = await supabase
          .from('site_content')
          .insert(publishedContent);

        if (insertError) throw insertError;
      }

      // Handle special cases for promotional banners
      if (sectionKey === 'promotional_banner') {
        await publishPromotionalBanner(draftData);
      }

      toast({
        title: 'Seção publicada com sucesso',
        description: `A seção "${sectionKey}" foi publicada no site oficial.`,
      });

      // Reload changes
      await loadChanges();

    } catch (error) {
      console.error('Error publishing section:', error);
      toast({
        title: 'Erro ao publicar seção',
        description: 'Não foi possível publicar a seção.',
        variant: 'destructive'
      });
    } finally {
      setPublishing(null);
    }
  };

  const publishPromotionalBanner = async (draftData: any[]) => {
    try {
      const bannerContent: Record<string, string> = {};
      draftData.forEach(item => {
        bannerContent[item.field_key] = item.field_value || '';
      });

      // Delete existing banners
      await supabase.from('promotional_banners').delete().neq('id', '00000000-0000-0000-0000-000000000000');

      // Insert new banner if active
      if (bannerContent.is_active === 'true' && bannerContent.banner_text) {
        await supabase.from('promotional_banners').insert({
          title: bannerContent.banner_text,
          background_color: bannerContent.background_color || '#000000',
          text_color: bannerContent.text_color || '#ffffff',
          is_active: true,
          sort_order: 0
        });
      }
    } catch (error) {
      console.error('Error publishing promotional banner:', error);
    }
  };

  const publishAll = async () => {
    try {
      setPublishingAll(true);

      const sectionsWithChanges = sectionChanges.filter(s => s.total_changes > 0);

      for (const section of sectionsWithChanges) {
        await publishSection(section.section_key);
      }

      toast({
        title: 'Todas as alterações publicadas',
        description: 'Todas as seções foram publicadas no site oficial.',
      });

    } catch (error) {
      console.error('Error publishing all:', error);
      toast({
        title: 'Erro ao publicar todas as alterações',
        description: 'Ocorreu um erro ao publicar as alterações.',
        variant: 'destructive'
      });
    } finally {
      setPublishingAll(false);
    }
  };

  const totalChanges = sectionChanges.reduce((total, section) => total + section.total_changes, 0);

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          <span>Carregando alterações...</span>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Gerenciar Publicações
          </CardTitle>
          <CardDescription>
            Publique as alterações do modo de edição para o site oficial. 
            {totalChanges > 0 ? `${totalChanges} alterações pendentes.` : 'Nenhuma alteração pendente.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {totalChanges > 0 && (
            <div className="mb-4">
              <Button 
                onClick={publishAll}
                disabled={publishingAll}
                className="w-full sm:w-auto"
              >
                {publishingAll ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Publicando todas...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    Publicar Todas as Alterações
                  </>
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <ScrollArea className="h-[600px]">
        <div className="space-y-4">
          {sectionChanges.map((section) => (
            <Card key={section.section_key}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{section.section_title}</CardTitle>
                    <CardDescription>
                      Seção: {section.section_key}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    {section.total_changes > 0 ? (
                      <Badge variant="destructive">
                        {section.total_changes} alterações
                      </Badge>
                    ) : (
                      <Badge variant="secondary">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Publicado
                      </Badge>
                    )}
                    
                    <Button
                      size="sm"
                      onClick={() => publishSection(section.section_key)}
                      disabled={publishing === section.section_key || section.total_changes === 0}
                    >
                      {publishing === section.section_key ? (
                        <>
                          <Loader2 className="h-3 w-3 animate-spin mr-1" />
                          Publicando...
                        </>
                      ) : (
                        <>
                          <Upload className="h-3 w-3 mr-1" />
                          Publicar
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {section.changes
                    .filter(change => change.has_changes)
                    .map((change) => (
                    <div key={change.field_key} className="flex items-center justify-between p-2 bg-muted rounded-md">
                      <div className="flex-1">
                        <div className="font-medium text-sm">{change.field_label}</div>
                        <div className="text-xs text-muted-foreground">
                          <span className="font-medium">Rascunho:</span> {change.draft_value || '(vazio)'} 
                          <span className="mx-2">→</span>
                          <span className="font-medium">Publicado:</span> {change.published_value || '(vazio)'}
                        </div>
                      </div>
                      <AlertCircle className="h-4 w-4 text-orange-500" />
                    </div>
                  ))}
                  
                  {section.total_changes === 0 && (
                    <div className="text-sm text-muted-foreground text-center py-2">
                      Nenhuma alteração pendente para esta seção.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}

          {sectionChanges.length === 0 && (
            <Card>
              <CardContent className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Tudo está atualizado</h3>
                <p className="text-muted-foreground">
                  Não há alterações pendentes para publicar.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};