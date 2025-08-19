const Logo = ({ className = "h-8 w-auto" }: { className?: string }) => {
  return (
    <svg 
      viewBox="0 0 200 40" 
      className={className}
      fill="currentColor"
    >
      <text
        x="10"
        y="28"
        fontFamily="Arial, sans-serif"
        fontSize="24"
        fontWeight="bold"
        letterSpacing="-1px"
      >
        barcellos
      </text>
    </svg>
  );
};

export default Logo;