import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useParams } from "react-router-dom";
import { ShopifyProvider } from "./contexts/ShopifyContext";
import { useAutoSync } from "./hooks/useAutoSync";
import { TidioWidgetController } from "@/components/TidioWidgetController";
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
import Institutional from "./pages/Institutional";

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
      <Route path="/collection/:name" element={<CollectionPage />} />
      <Route path="/produto/:id" element={<Product />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/carrinho" element={<Cart />} />
      <Route path="/busca" element={<Search />} />
      <Route path="/sobre" element={<About />} />
      <Route path="/contato" element={<Contact />} />
      <Route path="/suporte" element={<Support />} />
      <Route path="/noticias" element={<News />} />
      <Route path="/noticia/:slug" element={<NewsArticle />} />
      {/* Institutional Pages */}
      <Route path="/institucional" element={<Institutional />} />
      
      {/* Product filters redirect to search with parameters */}
      <Route path="/ofertas-do-dia" element={<Search />} />
      <Route path="/lancamentos" element={<Search />} />
      <Route path="/mais-vendidos" element={<Search />} />
      <Route path="/avaliacoes" element={<Search />} />
      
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
          <BrowserRouter
            future={{
              v7_startTransition: true,
              v7_relativeSplatPath: true
            }}
          >
            <TidioWidgetController />
            <AppWithAutoSync />
          </BrowserRouter>
        </TooltipProvider>
      </ShopifyProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
