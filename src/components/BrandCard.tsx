
interface BrandCardProps {
  name: string;
  logo: string;
}

const BrandCard = ({ name, logo }: BrandCardProps) => {
  return (
    <div className="relative aspect-[4/3] rounded-lg overflow-hidden cursor-pointer group bg-white border border-border hover:shadow-lg transition-all duration-300">
      <div className="relative z-10 h-full flex items-center justify-center p-4">
        <img 
          src={logo} 
          alt={`${name} logo`} 
          className="max-w-full max-h-full object-contain"
        />
      </div>
    </div>
  );
};

export default BrandCard;
