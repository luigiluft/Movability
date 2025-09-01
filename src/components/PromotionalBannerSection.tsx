import { useSyncedCMSContent } from '@/hooks/useSyncedCMSContent';

const PromotionalBannerSection = () => {
  const { banner, getSectionContent } = useSyncedCMSContent();

  // Get banner data with fallbacks
  const bannerData = banner || {
    title: getSectionContent('promotional_banner', 'title', 'Frete Grátis nas compras acima de R$ 2.500'),
    background_color: getSectionContent('promotional_banner', 'background_color', '#000000'),
    text_color: getSectionContent('promotional_banner', 'text_color', '#ffffff'),
    is_active: true
  };

  if (!bannerData.is_active) return null;

  return (
    <div 
      className="border-b"
      style={{ 
        backgroundColor: bannerData.background_color,
        color: bannerData.text_color 
      }}
    >
      <div className="container mx-auto px-4 sm:px-4 py-2 sm:py-2.5">
        <p className="text-xs sm:text-sm text-center font-medium line-clamp-2 leading-relaxed">
          {bannerData.title}
        </p>
      </div>
    </div>
  );
};

export default PromotionalBannerSection;