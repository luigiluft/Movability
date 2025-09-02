import BrandCard from "./BrandCard";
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
            <div className="h-8 bg-muted rounded w-48 mb-8"></div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-20 bg-muted rounded"></div>
              ))}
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
        <h2 id="top-brands-heading" className="text-3xl font-bold mb-8">
          {title}
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {brands.map((brand) => (
            <BrandCard 
              key={brand.id} 
              name={brand.brand_name}
              logo={brand.custom_logo_url || brand.logo_url || ''}
              vendorName={brand.vendor_name || brand.brand_name}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default DynamicTopBrandsSection;