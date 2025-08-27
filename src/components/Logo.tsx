import { useNavigate } from 'react-router-dom';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const Logo = ({ className, size = 'md' }: LogoProps) => {
  const navigate = useNavigate();
  
  const sizeClasses = {
    sm: "h-6 w-auto", // Mobile
    md: "h-8 w-auto", // Tablet
    lg: "h-10 w-auto", // Desktop
    xl: "h-12 w-auto"  // Large screens
  };

  const responsiveClass = `${sizeClasses[size]} sm:h-8 md:h-10 lg:h-12 cursor-pointer hover:opacity-80 transition-opacity`;

  const handleClick = () => {
    navigate('/');
  };

  return (
    <div className={className}>
      <img 
        src="/lovable-uploads/1dd659b4-bba3-46ba-9895-7d9e4c737742.png" 
        alt="Barcellos" 
        className={responsiveClass}
        onClick={handleClick}
      />
    </div>
  );
};

export default Logo;