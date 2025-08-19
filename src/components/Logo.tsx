const Logo = ({ className = "h-8 w-auto" }: { className?: string }) => {
  return (
    <div className={className}>
      <span className="text-2xl font-bold text-primary">Barcellos</span>
    </div>
  );
};

export default Logo;