import DynamicNavigationMenu from './DynamicNavigationMenu';
import SearchBar from './SearchBar';

const NavigationMenuSection = () => {
  return (
    <div className="border-t border-border/30">
      {/* Mobile-Optimized Dynamic Navigation */}
      <div className="py-2 sm:py-3">
        <DynamicNavigationMenu />
      </div>

      {/* Mobile-First Search Bar */}
      <div className="lg:hidden px-4 pb-3 border-t border-border/30">
        <SearchBar 
          placeholder="O que você está procurando?"
          className="w-full mt-3"
        />
      </div>
    </div>
  );
};

export default NavigationMenuSection;