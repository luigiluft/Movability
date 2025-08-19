import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Eye } from "lucide-react";

interface ProductCardProps {
  image: string;
  title: string;
  description: string;
  price: string;
  originalPrice?: string;
  discount?: string;
  isNew?: boolean;
  isHotDeal?: boolean;
  category: string;
}

const ProductCard = ({ 
  image, 
  title, 
  description, 
  price, 
  originalPrice, 
  discount, 
  isNew, 
  isHotDeal,
  category 
}: ProductCardProps) => {
  return (
    <div className="group relative bg-card rounded-lg overflow-hidden shadow-card hover:shadow-hover transition-all duration-300 hover:-translate-y-1">
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
        {isNew && <Badge className="bg-bike-blue text-white">New</Badge>}
        {isHotDeal && <Badge className="bg-bike-red text-white">Hot Deal 🔥</Badge>}
      </div>

      {/* Quick actions */}
      <div className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="flex flex-col gap-2">
          <Button size="icon" variant="secondary" className="h-8 w-8">
            <Heart className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="secondary" className="h-8 w-8">
            <Eye className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Image */}
      <div className="aspect-[4/3] overflow-hidden bg-secondary/50">
        <img 
          src={image} 
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="outline" className="text-xs">
            {category}
          </Badge>
        </div>
        
        <h3 className="font-semibold text-lg mb-2 line-clamp-2 group-hover:text-primary transition-colors">
          {title}
        </h3>
        
        <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
          {description}
        </p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg">{price}</span>
            {originalPrice && (
              <span className="text-muted-foreground line-through text-sm">
                {originalPrice}
              </span>
            )}
          </div>
          {discount && (
            <span className="text-bike-red font-medium text-sm">
              Save {discount}
            </span>
          )}
        </div>
        
        <Button className="w-full mt-4 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
          Add to Cart
        </Button>
      </div>
    </div>
  );
};

export default ProductCard;