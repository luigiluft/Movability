
import { useNavigate } from 'react-router-dom';

interface BrandCardProps {
  name: string;
  logo: string;
  vendorName?: string;
}

const BrandCard = ({ name, logo, vendorName }: BrandCardProps) => {
  const navigate = useNavigate();

  const handleClick = () => {
    const vendor = vendorName || name;
    navigate(`/busca?vendor=${encodeURIComponent(vendor)}`);
  };
  return (
    <div 
      onClick={handleClick}
      className="relative aspect-[4/3] rounded-2xl overflow-hidden cursor-pointer group bg-card border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300 hover:-translate-y-2"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
      aria-label={`Filtrar produtos da marca ${name}`}
    >
      {/* Enhanced Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-muted/50 to-muted group-hover:from-primary/5 group-hover:to-primary/10 transition-all duration-500"></div>
      
      {/* Subtle Glow Effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-50 transition-opacity duration-300">
        <div className="absolute inset-0 bg-gradient-radial from-primary/20 via-transparent to-transparent"></div>
      </div>
      
      {/* Logo Container with Better Padding */}
      <div className="relative z-20 h-full flex items-center justify-center p-4 group-hover:p-0 transition-all duration-300">
        <div className="w-full h-full rounded-lg overflow-hidden bg-gradient-to-br from-muted/30 to-muted/10 group-hover:from-primary/5 group-hover:to-primary/5 transition-all duration-300">
          <img 
            src={logo} 
            alt={`${name} logo`} 
            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500 ease-out"
            loading="lazy"
          />
        </div>
      </div>
      
      {/* Enhanced Brand Name Display */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-6 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300 z-30">
        <h3 className="text-white font-bold text-lg text-center tracking-wide">{name}</h3>
      </div>
      
      {/* Subtle Border Highlight */}
      <div className="absolute inset-0 rounded-2xl border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-40"></div>
    </div>
  );
};

export default BrandCard;
