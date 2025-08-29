import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useParams } from "react-router-dom";
import { ShopifyProvider } from "./contexts/ShopifyContext";
import { useAutoSync } from "./hooks/useAutoSync";
import Index from "./pages/Index";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";
import Product from "./pages/Product";
import Auth from "./pages/Auth";
import Cart from "./pages/Cart";
import Search from "./pages/Search";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Support from "./pages/Support";
import News from "./pages/News";
import NewsArticle from "./pages/NewsArticle";


// Redirect component to handle old category URLs to new collection URLs
const CategoryToCollectionRedirect = () => {
  const { category } = useParams();
  return <Navigate to={`/collection/${encodeURIComponent(category || 'produtos')}`} replace />;
};

// Component to render collection page using Search with collection filter
const CollectionPage = () => {
  const { name } = useParams();
  return <Search collectionName={name} />;
};

const AppWithAutoSync = () => {
  useAutoSync();
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/admin" element={<Admin />} />
      {/* New collection routes */}
      <Route path="/collection/:name" element={<CollectionPage />} />
      {/* Redirects from old URLs to new collection URLs */}
      <Route path="/categoria/:category" element={<CategoryToCollectionRedirect />} />
      <Route path="/category/:category" element={<CategoryToCollectionRedirect />} />
      <Route path="/produto/:id" element={<Product />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/carrinho" element={<Cart />} />
      <Route path="/busca" element={<Search />} />
      <Route path="/sobre" element={<About />} />
      <Route path="/contato" element={<Contact />} />
      <Route path="/suporte" element={<Support />} />
      <Route path="/noticias" element={<News />} />
      <Route path="/noticia/:slug" element={<NewsArticle />} />
      
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <ShopifyProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AppWithAutoSync />
          </BrowserRouter>
        </TooltipProvider>
      </ShopifyProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
