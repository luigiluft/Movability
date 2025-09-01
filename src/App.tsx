import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useParams } from "react-router-dom";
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
import HowToBuy from "./pages/HowToBuy";
import VerificationProcess from "./pages/VerificationProcess";
import Shipping from "./pages/Shipping";
import SpecializedServices from "./pages/SpecializedServices";
import WhyChooseUs from "./pages/WhyChooseUs";
import Careers from "./pages/Careers";
import TermsOfService from "./pages/TermsOfService";
import Blog from "./pages/Blog";
import HelpCenter from "./pages/HelpCenter";
import FindYourBike from "./pages/FindYourBike";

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
      <Route path="/como-comprar" element={<HowToBuy />} />
      <Route path="/processo-verificacao" element={<VerificationProcess />} />
      <Route path="/como-enviamos" element={<Shipping />} />
      <Route path="/servicos-especializados" element={<SpecializedServices />} />
      <Route path="/por-que-escolher" element={<WhyChooseUs />} />
      <Route path="/trabalhe-conosco" element={<Careers />} />
      <Route path="/termos-de-servico" element={<TermsOfService />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/central-de-ajuda" element={<HelpCenter />} />
      <Route path="/encontrar-sua-bike" element={<FindYourBike />} />
      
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
            <AppWithAutoSync />
          </BrowserRouter>
        </TooltipProvider>
      </ShopifyProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
