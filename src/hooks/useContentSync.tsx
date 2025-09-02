import { useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface ContentSyncOptions {
  onContentChange?: () => void;
  enableRealTime?: boolean;
}

export const useContentSync = (options: ContentSyncOptions = {}) => {
  const { onContentChange, enableRealTime = true } = options;
  const isUpdatingRef = useRef(false);
  const lastSyncRef = useRef(0);
  const debounceTimeoutRef = useRef<NodeJS.Timeout>();

  const triggerSync = useCallback(() => {
    // Prevent concurrent syncs
    if (isUpdatingRef.current) return;
    
    // Debounce - prevent rapid successive calls
    const now = Date.now();
    if (now - lastSyncRef.current < 300) {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
      debounceTimeoutRef.current = setTimeout(() => triggerSync(), 300);
      return;
    }

    isUpdatingRef.current = true;
    lastSyncRef.current = now;

    try {
      if (onContentChange) {
        onContentChange();
      }
      
      // Trigger refresh across tabs/windows with throttling
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('cms-content-updated', { 
          detail: { timestamp: now } 
        }));
      }
    } finally {
      // Reset flag after a short delay
      setTimeout(() => {
        isUpdatingRef.current = false;
      }, 100);
    }
  }, []); // Remove onContentChange from dependencies to break circular dependency

  useEffect(() => {
    if (!enableRealTime) return;

    let lastEventTime = 0;
    
    // Throttled sync function
    const throttledSync = () => {
      const now = Date.now();
      if (now - lastEventTime < 500) return; // 500ms cooldown
      lastEventTime = now;
      
      // Call onContentChange directly to avoid circular dependency
      if (onContentChange) {
        setTimeout(() => onContentChange(), 100); // Small delay to batch changes
      }
    };

    // Listen for real-time changes to site_content
    const contentChannel = supabase
      .channel('site_content_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'site_content'
      }, throttledSync)
      .subscribe();

    // Listen for changes to site_sections
    const sectionsChannel = supabase
      .channel('site_sections_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'site_sections'
      }, throttledSync)
      .subscribe();

    // Listen for cross-tab/window updates with throttling
    const handleCrossTabUpdate = (event: CustomEvent) => {
      const eventTime = event.detail?.timestamp || 0;
      if (eventTime && Math.abs(Date.now() - eventTime) > 1000) return; // Ignore old events
      
      throttledSync();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('cms-content-updated', handleCrossTabUpdate as EventListener);
    }

    // Cleanup
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
      
      supabase.removeChannel(contentChannel);
      supabase.removeChannel(sectionsChannel);
      
      if (typeof window !== 'undefined') {
        window.removeEventListener('cms-content-updated', handleCrossTabUpdate as EventListener);
      }
    };
  }, [enableRealTime, onContentChange]); // Keep onContentChange as dependency here since it's used directly

  return { triggerSync };
};