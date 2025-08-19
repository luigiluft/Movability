
interface BrandCardProps {
  name: string;
  logo: string;
  color: string;
}

const BrandCard = ({ name }: BrandCardProps) => {
  return (
    <div className="relative aspect-[4/3] rounded-lg overflow-hidden cursor-pointer group bg-card border border-border hover:shadow-lg transition-all duration-300">
      <div className="relative z-10 h-full flex items-center justify-center p-4">
        <div className="text-foreground text-xl font-bold text-center">
          {name}
        </div>
      </div>
    </div>
  );
};

export default BrandCard;
