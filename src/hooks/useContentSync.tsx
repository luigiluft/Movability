import { useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface ContentSyncOptions {
  onContentChange?: () => void;
  enableRealTime?: boolean;
}

export const useContentSync = (options: ContentSyncOptions = {}) => {
  const { onContentChange, enableRealTime = true } = options;

  const triggerSync = useCallback(() => {
    if (onContentChange) {
      onContentChange();
    }
    
    // Trigger refresh across tabs/windows
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('cms-content-updated'));
    }
  }, [onContentChange]);

  useEffect(() => {
    if (!enableRealTime) return;

    // Listen for real-time changes to site_content
    const contentChannel = supabase
      .channel('site_content_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'site_content'
      }, () => {
        triggerSync();
      })
      .subscribe();

    // Listen for changes to site_sections
    const sectionsChannel = supabase
      .channel('site_sections_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'site_sections'
      }, () => {
        triggerSync();
      })
      .subscribe();

    // Listen for cross-tab/window updates
    const handleCrossTabUpdate = () => {
      triggerSync();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('cms-content-updated', handleCrossTabUpdate);
    }

    return () => {
      supabase.removeChannel(contentChannel);
      supabase.removeChannel(sectionsChannel);
      
      if (typeof window !== 'undefined') {
        window.removeEventListener('cms-content-updated', handleCrossTabUpdate);
      }
    };
  }, [enableRealTime, triggerSync]);

  return { triggerSync };
};