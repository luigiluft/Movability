
interface BrandCardProps {
  name: string;
  logo: string;
}

const BrandCard = ({ name, logo }: BrandCardProps) => {
  return (
    <div className="relative aspect-[4/3] rounded-xl overflow-hidden cursor-pointer group bg-gradient-subtle border border-border/50 hover:border-primary/20 hover:shadow-card-hover transition-all duration-500 hover:-translate-y-1">
      {/* Premium Background Effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-secondary/30 group-hover:from-primary/5 group-hover:to-primary/10 transition-all duration-500"></div>
      
      {/* Glow Effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-bike-blue/10 animate-glow"></div>
      </div>
      
      {/* Logo Container */}
      <div className="relative z-20 h-full flex items-center justify-center p-6 group-hover:p-4 transition-all duration-300">
        <img 
          src={logo} 
          alt={`${name} logo`} 
          className="max-w-full max-h-full object-contain filter group-hover:brightness-110 group-hover:scale-110 transition-all duration-500 ease-out"
          loading="lazy"
        />
      </div>
      
      {/* Premium Hover Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-primary/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"></div>
      
      {/* Brand Name Tooltip */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300 z-30">
        <p className="text-white font-semibold text-center">{name}</p>
      </div>
    </div>
  );
};

export default BrandCard;
