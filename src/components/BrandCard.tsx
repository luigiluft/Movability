interface BrandCardProps {
  name: string;
  logo: string;
  color: string;
}

const BrandCard = ({ name, logo, color }: BrandCardProps) => {
  return (
    <div 
      className="relative aspect-[4/3] rounded-lg overflow-hidden cursor-pointer group"
      style={{ backgroundColor: color }}
    >
      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors duration-300"></div>
      <div className="relative z-10 h-full flex items-center justify-center">
        <div className="text-white text-2xl font-bold">
          {name}
        </div>
      </div>
    </div>
  );
};

export default BrandCard;