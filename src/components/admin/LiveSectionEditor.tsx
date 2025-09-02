import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { HeroSectionEditor } from './specialized/HeroSectionEditor';
import { SimplifiedProductsSectionEditor } from './specialized/SimplifiedProductsSectionEditor';
import { SeminovasSectionEditor } from './specialized/SeminovasSectionEditor';
import { ContentSectionEditor } from './specialized/ContentSectionEditor';
import { BrandsSectionEditor } from './specialized/BrandsSectionEditor';
import { NewsletterSectionEditor } from './specialized/NewsletterSectionEditor';
import { TestimonialSectionEditor } from './specialized/TestimonialSectionEditor';
import { FooterSectionEditor } from './specialized/FooterSectionEditor';
import { PromotionalBannerSectionEditor } from './specialized/PromotionalBannerSectionEditor';
import { HeaderSectionEditor } from './specialized/HeaderSectionEditor';
import { NavigationMenuSectionEditor } from './specialized/NavigationMenuSectionEditor';
import { MostRequestedSectionEditor } from './specialized/MostRequestedSectionEditor';
import { AffiliatesSectionEditor } from './specialized/AffiliatesSectionEditor';
import { StandardizedProductsSectionEditor } from './specialized/StandardizedProductsSectionEditor';
import { StandardizedNavigationMenuEditor } from './specialized/StandardizedNavigationMenuEditor';
import { 
  Type, 
  Image, 
  Palette, 
  Globe, 
  Hash,
  ToggleLeft,
  Save,
  Eye
} from 'lucide-react';

interface SiteSection {
  id: string;
  section_key: string;
  section_title: string;
  section_type: string;
  is_active: boolean;
  sort_order: number;
  content_fields?: ContentField[];
}

interface ContentField {
  id: string;
  field_key: string;
  field_type: string;
  field_label: string;
  field_value: string;
  field_description?: string;
  is_required: boolean;
  sort_order: number;
}

interface LiveSectionEditorProps {
  section: SiteSection;
  onFieldUpdate: (sectionKey: string, fieldKey: string, value: string) => void;
}

export const LiveSectionEditor = ({ section, onFieldUpdate }: LiveSectionEditorProps) => {
  // Standardized wrapper function to ensure consistent signature
  const handleFieldUpdate = (fieldKey: string, value: string) => {
    try {
      onFieldUpdate(section.section_key, fieldKey, value);
    } catch (error) {
      console.error(`Error updating field ${fieldKey} in section ${section.section_key}:`, error);
    }
  };

    // Route to specific editors based on section key
    switch (section.section_key) {
      case 'promotional_banner':
        return <PromotionalBannerSectionEditor section={section} onFieldUpdate={handleFieldUpdate} />;
      
      case 'header':
        return <HeaderSectionEditor section={section} onFieldUpdate={handleFieldUpdate} />;
      
      case 'navigation_menu':
        return <StandardizedNavigationMenuEditor section={section} onFieldUpdate={handleFieldUpdate} />;
      
      case 'hero':
        return <HeroSectionEditor section={section} onFieldUpdate={handleFieldUpdate} />;
      
      case 'most_requested':
      case 'seminovas':
        return <StandardizedProductsSectionEditor section={section} onFieldUpdate={handleFieldUpdate} />;
        
      case 'top_brands':
        return <BrandsSectionEditor section={section} onFieldUpdate={handleFieldUpdate} />;
        
      case 'testimonial':
      case 'testimonial_press':
        return <TestimonialSectionEditor section={section} onFieldUpdate={handleFieldUpdate} />;
      
      case 'affiliates':
        return <AffiliatesSectionEditor section={section} onFieldUpdate={handleFieldUpdate} />;
        
      case 'newsletter':
        return <NewsletterSectionEditor section={section} onFieldUpdate={handleFieldUpdate} />;
        
      case 'footer':
        return <FooterSectionEditor section={section} onUpdate={() => onFieldUpdate(section.section_key, 'updated', new Date().toISOString())} />;
        
      default:
        // Check if it's a products section by type or key pattern
        if (section.section_type === 'products' || 
            section.section_key.includes('produtos') || 
            section.section_key.includes('products') ||
            section.section_key.includes('mais_solicitados') ||
            section.section_key.includes('seminovas') ||
            section.section_key.includes('products_section')) {
          return <StandardizedProductsSectionEditor section={section} onFieldUpdate={handleFieldUpdate} />;
        }
        
        // Navigation sections
        if (section.section_type === 'navigation') {
          return <StandardizedNavigationMenuEditor section={section} onFieldUpdate={handleFieldUpdate} />;
        }
        
        // Banner sections
        if (section.section_type === 'banner') {
          return <PromotionalBannerSectionEditor section={section} onFieldUpdate={handleFieldUpdate} />;
        }
        
        return <ContentSectionEditor section={section} onFieldUpdate={handleFieldUpdate} />;
    }
};