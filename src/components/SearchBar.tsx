import { useState, useEffect, useRef } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { formatPrice } from '@/lib/shopify';
import { Link } from 'react-router-dom';

interface Product {
  id: string;
  title: string;
  price: number;
  images: any;
  product_type: string;
  vendor: string;
}

interface SearchBarProps {
  className?: string;
  placeholder?: string;
  onFocus?: () => void;
  onBlur?: () => void;
}

const SearchBar = ({ 
  className = "", 
  placeholder = "Buscar produtos...",
  onFocus,
  onBlur 
}: SearchBarProps) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
        setIsFocused(false);
        onBlur?.();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onBlur]);

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (query.trim().length < 2) {
      setResults([]);
      setShowResults(false);
      return;
    }

    timeoutRef.current = setTimeout(() => {
      searchProducts(query.trim());
    }, 300);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [query]);

  const searchProducts = async (searchQuery: string) => {
    setIsSearching(true);
    
    try {
      const { data, error } = await supabase
        .from('products')
        .select(`
          id,
          title,
          price,
          images,
          product_type,
          vendor
        `)
        .or(`title.ilike.%${searchQuery}%,product_type.ilike.%${searchQuery}%,vendor.ilike.%${searchQuery}%`)
        .limit(8);

      if (error) {
        console.error('Search error:', error);
        return;
      }

      setResults(data || []);
      setShowResults(true);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.();
    if (query.trim().length >= 2 && results.length > 0) {
      setShowResults(true);
    }
  };

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setShowResults(false);
  };

  const handleResultClick = () => {
    setShowResults(false);
    setQuery('');
  };

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          value={query}
          onChange={handleInputChange}
          onFocus={handleFocus}
          placeholder={placeholder}
          className="pl-10 pr-10 border-border/50 focus:border-primary transition-colors"
        />
        {query && (
          <Button
            variant="ghost"
            size="icon"
            onClick={clearSearch}
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
        {isSearching && (
          <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
        )}
      </div>

      {showResults && (results.length > 0 || query.length >= 2) && (
        <Card className="absolute top-full left-0 right-0 z-50 mt-1 shadow-lg border-border/50">
          <CardContent className="p-0">
            {results.length > 0 ? (
              <div className="max-h-96 overflow-y-auto">
                {results.map((product) => (
                  <Link
                    key={product.id}
                    to={`/produto/${product.id}`}
                    onClick={handleResultClick}
                    className="flex items-center gap-3 p-3 hover:bg-accent/50 transition-colors border-b border-border/30 last:border-b-0"
                  >
                    <div className="w-12 h-12 bg-muted rounded-md overflow-hidden flex-shrink-0">
                      {product.images && Array.isArray(product.images) && product.images.length > 0 && (
                        <img
                          src={product.images[0].src || product.images[0]}
                          alt={product.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm line-clamp-1 text-foreground">
                        {product.title}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        {product.vendor && (
                          <Badge variant="secondary" className="text-xs">
                            {product.vendor}
                          </Badge>
                        )}
                        {product.product_type && (
                          <span className="text-xs text-muted-foreground">
                            {product.product_type}
                          </span>
                        )}
                      </div>
                      {product.price && (
                        <p className="text-sm font-semibold text-primary mt-1">
                          {formatPrice(product.price)}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
                
                <div className="p-3 bg-accent/20 border-t border-border/30">
                  <Link
                    to={`/busca?q=${encodeURIComponent(query)}`}
                    onClick={handleResultClick}
                    className="text-sm text-primary hover:text-primary/80 font-medium"
                  >
                    Ver todos os resultados para "{query}"
                  </Link>
                </div>
              </div>
            ) : (
              <div className="p-4 text-center text-muted-foreground">
                <p className="text-sm">Nenhum produto encontrado para "{query}"</p>
                <p className="text-xs mt-1">Tente termos diferentes ou execute a sincronização</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SearchBar;