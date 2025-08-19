const Logo = ({ className = "h-8 w-auto" }: { className?: string }) => {
  return (
    <div className={className}>
      <img src="/lovable-uploads/1dd659b4-bba3-46ba-9895-7d9e4c737742.png" alt="Barcellos" className="h-8 w-auto" />
    </div>
  );
};

export default Logo;