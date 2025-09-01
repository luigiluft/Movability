import { Helmet } from "react-helmet-async";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, User, Clock, ArrowLeft, Share2, Facebook, Twitter, Linkedin, ArrowRight } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { createSafeHtml } from '@/lib/sanitize';

const NewsArticle = () => {
  useScrollToTop();
  const { slug } = useParams();

  // Mock article data - in a real app, this would come from API or database
  const article = {
    id: 1,
    title: "Novas Bicicletas Elétricas 2024: O Futuro da Mobilidade Urbana",
    excerpt: "Conheça os lançamentos mais esperados do ano em e-bikes, com tecnologia de ponta e design inovador para transformar sua experiência de pedalar.",
    content: `
      <p>O ano de 2024 marca uma revolução no mercado de bicicletas elétricas, com lançamentos que prometem transformar completamente a experiência de mobilidade urbana. As principais marcas mundiais estão investindo pesadamente em tecnologia, design e sustentabilidade.</p>

      <h2>Principais Lançamentos</h2>
      <p>Entre os destaques deste ano, podemos citar a nova linha Giant Explore E+, que combina autonomia de até 120km com um sistema de assistência inteligente que se adapta ao seu estilo de pedalar.</p>

      <p>A Specialized também surpreendeu com a Turbo Vado SL 2024, uma e-bike ultraleve que pesa apenas 17kg, mantendo toda a potência e tecnologia esperadas de uma bicicleta premium.</p>

      <h2>Tecnologias Inovadoras</h2>
      <p>As novas e-bikes trazem recursos impressionantes:</p>
      <ul>
        <li>Baterias com carregamento rápido (80% em 2 horas)</li>
        <li>Motores mais silenciosos e eficientes</li>
        <li>Sistemas de navegação GPS integrados</li>
        <li>Conectividade com smartphones</li>
        <li>Sensores de segurança avançados</li>
      </ul>

      <h2>Sustentabilidade em Foco</h2>
      <p>Um ponto importante dos lançamentos 2024 é o foco na sustentabilidade. Marcas como Trek e Cannondale estão utilizando materiais reciclados em seus quadros e componentes, além de implementar sistemas de reciclagem de baterias.</p>

      <h2>Preços e Disponibilidade</h2>
      <p>Os preços das novas e-bikes variam de R$ 8.000 para modelos de entrada até R$ 25.000 para versões top de linha. A expectativa é que os primeiros modelos cheguem ao Brasil no segundo trimestre de 2024.</p>

      <p>Para quem está considerando migrar para uma e-bike, este é definitivamente o momento ideal, com opções para todos os perfis e necessidades.</p>
    `,
    author: "Rafael Silva",
    date: "2024-01-15",
    readTime: "5 min",
    category: "Lançamentos",
    image: "/placeholder-news-1.jpg",
    slug: "novas-bicicletas-eletricas-2024"
  };

  const relatedArticles = [
    {
      title: "Guia Completo de Manutenção: Como Cuidar da Sua Bike",
      slug: "guia-completo-manutencao-bike",
      category: "Dicas"
    },
    {
      title: "Review: Giant TCR Advanced Pro - A Bicicleta de Speed dos Sonhos",
      slug: "review-giant-tcr-advanced-pro",
      category: "Reviews"
    },
    {
      title: "Equipamentos Essenciais: O que Todo Ciclista Deve Ter",
      slug: "equipamentos-essenciais-ciclista",
      category: "Equipamentos"
    }
  ];

  return (
    <>
      <Helmet>
        <title>{article.title} | Blog Bike Store</title>
        <meta name="description" content={article.excerpt} />
        <meta property="og:title" content={article.title} />
        <meta property="og:description" content={article.excerpt} />
        <meta property="og:type" content="article" />
        <meta property="article:author" content={article.author} />
        <meta property="article:published_time" content={article.date} />
        <link rel="canonical" href={`${window.location.origin}/noticia/${article.slug}`} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        
        <main className="container mx-auto px-4 py-8 mt-20">
          {/* Back Button */}
          <div className="mb-8">
            <Button variant="ghost" asChild>
              <Link to="/noticias">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar para Blog
              </Link>
            </Button>
          </div>

          <article className="max-w-4xl mx-auto">
            {/* Article Header */}
            <header className="mb-12">
              <Badge className="mb-4">{article.category}</Badge>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
                {article.title}
              </h1>
              
              <div className="flex items-center gap-6 text-muted-foreground mb-8">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span>{article.author}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(article.date).toLocaleDateString('pt-BR')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{article.readTime} de leitura</span>
                </div>
              </div>

              {/* Share Buttons */}
              <div className="flex items-center gap-2 mb-8">
                <span className="text-sm text-muted-foreground mr-2">Compartilhar:</span>
                <Button variant="outline" size="sm">
                  <Facebook className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm">
                  <Twitter className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm">
                  <Linkedin className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm">
                  <Share2 className="w-4 h-4" />
                </Button>
              </div>

              {/* Featured Image */}
              <div className="bg-gradient-subtle rounded-xl h-96 flex items-center justify-center mb-8">
                <p className="text-muted-foreground">Imagem do Artigo</p>
              </div>
            </header>

            {/* Article Content */}
            <div className="prose max-w-none mb-16">
               <div 
                 className="text-foreground leading-relaxed"
                 dangerouslySetInnerHTML={createSafeHtml(article.content)}
               />
            </div>

            {/* Author Info */}
            <section className="bg-gradient-subtle rounded-xl p-8 mb-16">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                  <span className="text-xl font-bold text-primary">
                    {article.author.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">{article.author}</h3>
                  <p className="text-muted-foreground mb-4">
                    Especialista em ciclismo com mais de 10 anos de experiência. Apaixonado por tecnologia e inovação no mundo das bicicletas.
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Twitter className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <Linkedin className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </section>
          </article>

          {/* Related Articles */}
          <section className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-8">Artigos Relacionados</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {relatedArticles.map((relatedArticle, index) => (
                <Card key={index} className="group hover:shadow-card-hover transition-all duration-300">
                  <div className="bg-gradient-subtle h-32 rounded-t-lg flex items-center justify-center">
                    <p className="text-muted-foreground text-sm">Imagem</p>
                  </div>
                  <CardContent className="p-6">
                    <Badge variant="secondary" className="mb-3">{relatedArticle.category}</Badge>
                    <h3 className="font-bold mb-4 group-hover:text-primary transition-colors">
                      <Link to={`/noticia/${relatedArticle.slug}`}>
                        {relatedArticle.title}
                      </Link>
                    </h3>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to={`/noticia/${relatedArticle.slug}`}>
                        Ler artigo
                        <ArrowRight className="w-3 h-3 ml-1" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        </main>

        <Footer />
        <MobileBottomNav />
      </div>
    </>
  );
};

export default NewsArticle;