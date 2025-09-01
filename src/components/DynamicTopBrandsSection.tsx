import BrandCard from "./BrandCard";
import { useCMSContent } from "@/hooks/useCMSContent";
import bmcLogo from "/lovable-uploads/c3986245-5ece-4984-9e5a-855201aee6a7.png";
import bianchiLogo from "/lovable-uploads/70730e19-f5f8-4f58-9013-a8c97e9ce744.png";
import wilierLogo from "/lovable-uploads/689b6f7b-b63c-4100-a0fe-6675e01e4f7f.png";
import pinarelloLogo from "/lovable-uploads/a744b9b8-68a6-422c-98ae-4ca2d4614dea.png";
import scottLogo from "/lovable-uploads/3f2253c3-a7e3-48cb-8dc4-66c098236084.png";
import giantLogo from "/lovable-uploads/f3db7fda-3226-4153-8f8a-c4d367ae6a4b.png";

const DynamicTopBrandsSection = () => {
  const { getContent, loading } = useCMSContent('top_brands');

  // Static brand data - in the future this could also come from CMS
  const topBrands = [
    { name: "BMC", logo: bmcLogo },
    { name: "Bianchi", logo: bianchiLogo },
    { name: "Wilier", logo: wilierLogo },
    { name: "Pinarello", logo: pinarelloLogo },
    { name: "Scott", logo: scottLogo },
    { name: "Giant", logo: giantLogo }
  ];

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
          {topBrands.map((brand, index) => (
            <BrandCard key={index} {...brand} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default DynamicTopBrandsSection;