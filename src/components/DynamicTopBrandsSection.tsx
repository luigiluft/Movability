import BrandCarousel from "./BrandCarousel";
import { useCMSContent } from "@/hooks/useCMSContent";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Brand {
  id: string;
  brand_name: string;
  vendor_name: string | null;
  logo_url: string | null;
  custom_logo_url: string | null;
  is_active: boolean;
  sort_order: number;
}

const DynamicTopBrandsSection = () => {
  // Dynamic brand carousel implementation
  const { getContent, loading: cmsLoading } = useCMSContent('top_brands');
  const [brands, setBrands] = useState<Brand[]>([]);
  const [brandsLoading, setBrandsLoading] = useState(true);

  const loading = cmsLoading || brandsLoading;

  useEffect(() => {
    const loadBrands = async () => {
      try {
        const { data, error } = await supabase
          .from('brand_management')
          .select('*')
          .eq('is_active', true)
          .order('sort_order');

        if (error) throw error;
        setBrands(data || []);
      } catch (error) {
        console.error('Error loading brands:', error);
      } finally {
        setBrandsLoading(false);
      }
    };

    loadBrands();
  }, []);

  if (loading) {
    return (
      <section className="py-16 bg-secondary/30" aria-labelledby="top-brands-heading">
        <div className="container mx-auto px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-muted rounded w-48 mb-8 mx-auto"></div>
            <div className="flex items-center justify-center space-x-4 md:space-x-8 h-32 md:h-40">
              <div className="w-20 h-20 md:w-24 md:h-24 bg-muted rounded-xl"></div>
              <div className="w-24 h-24 md:w-28 md:h-28 bg-muted rounded-xl"></div>
              <div className="w-28 h-28 md:w-36 md:h-36 bg-muted rounded-xl"></div>
              <div className="w-24 h-24 md:w-28 md:h-28 bg-muted rounded-xl"></div>
              <div className="w-20 h-20 md:w-24 md:h-24 bg-muted rounded-xl"></div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const title = getContent('title', 'Top Marcas');

  return (
    <section className="py-16 bg-secondary/30" aria-labelledby="top-brands-heading">
      <div className="container mx-auto px-4">
        <h2 id="top-brands-heading" className="text-3xl font-bold mb-8 text-center">
          {title}
        </h2>
        
        <BrandCarousel brands={brands} />
      </div>
    </section>
  );
};

export default DynamicTopBrandsSection;