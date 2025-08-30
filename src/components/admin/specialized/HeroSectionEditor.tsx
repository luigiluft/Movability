import { HeroSlidesEditor } from './HeroSlidesEditor';

interface SiteSection {
  id: string;
  section_key: string;
  section_title: string;
  section_type: string;
  is_active: boolean;
  sort_order: number;
}

interface HeroSectionEditorProps {
  section: SiteSection;
  onFieldUpdate: (sectionKey: string, fieldKey: string, value: string) => void;
}

export const HeroSectionEditor = ({ section, onFieldUpdate }: HeroSectionEditorProps) => {
  return <HeroSlidesEditor section={section} onFieldUpdate={onFieldUpdate} />;
};