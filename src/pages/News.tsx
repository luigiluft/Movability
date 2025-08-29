import { Helmet } from "react-helmet-async";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, User, Clock, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const News = () => {
  useScrollToTop();

  const newsArticles = [
    {
      id: 1,
      title: "Novas Bicicletas Elétricas 2024: O Futuro da Mobilidade Urbana",
      excerpt: "Conheça os lançamentos mais esperados do ano em e-bikes, com tecnologia de ponta e design inovador para transformar sua experiência de pedalar.",
      author: "Rafael Silva",
      date: "2024-01-15",
      readTime: "5 min",
      category: "Lançamentos",
      image: "/placeholder-news-1.jpg",
      slug: "novas-bicicletas-eletricas-2024"
    },
    {
      id: 2,
      title: "Guia Completo de Manutenção: Como Cuidar da Sua Bike",
      excerpt: "Dicas essenciais para manter sua bicicleta sempre em perfeito estado. Aprenda técnicas profissionais de limpeza, lubrificação e ajustes.",
      author: "Mariana Costa",
      date: "2024-01-10",
      readTime: "8 min",
      category: "Dicas",
      image: "/placeholder-news-2.jpg",
      slug: "guia-completo-manutencao-bike"
    },
    {
      id: 3,
      title: "Ciclismo Urbano: 10 Benefícios Para Sua Saúde e Meio Ambiente",
      excerpt: "Descubra como o ciclismo pode transformar sua vida e contribuir para um planeta mais sustentável. Benefícios que vão além do exercício físico.",
      author: "Lucas Almeida",
      date: "2024-01-05",
      readTime: "6 min",
      category: "Saúde",
      image: "/placeholder-news-3.jpg",
      slug: "beneficios-ciclismo-urbano"
    },
    {
      id: 4,
      title: "Review: Giant TCR Advanced Pro - A Bicicleta de Speed dos Sonhos",
      excerpt: "Análise completa da nova Giant TCR Advanced Pro 2024. Testamos performance, conforto e tecnologia nesta superbike de competição.",
      author: "Rafael Silva",
      date: "2023-12-28",
      readTime: "10 min",
      category: "Reviews",
      image: "/placeholder-news-4.jpg",
      slug: "review-giant-tcr-advanced-pro"
    },
    {
      id: 5,
      title: "Equipamentos Essenciais: O que Todo Ciclista Deve Ter",
      excerpt: "Lista completa dos acessórios indispensáveis para ciclistas iniciantes e avançados. Segurança e performance em primeiro lugar.",
      author: "Mariana Costa",
      date: "2023-12-20",
      readTime: "7 min",
      category: "Equipamentos",
      image: "/placeholder-news-5.jpg",
      slug: "equipamentos-essenciais-ciclista"
    },
    {
      id: 6,
      title: "Trilhas Incríveis: Os Melhores Destinos de Mountain Bike no Brasil",
      excerpt: "Explore os destinos mais espetaculares para mountain bike no país. Trilhas desafiadoras e paisagens de tirar o fôlego te aguardam.",
      author: "Lucas Almeida",
      date: "2023-12-15",
      readTime: "12 min",
      category: "Destinos",
      image: "/placeholder-news-6.jpg",
      slug: "melhores-destinos-mountain-bike-brasil"
    }
  ];

  const categories = ["Todos", "Lançamentos", "Dicas", "Reviews", "Equipamentos", "Saúde", "Destinos"];

  return (
    <>
      <Helmet>
        <title>Notícias e Blog | Bike Store - Dicas, Reviews e Novidades</title>
        <meta name="description" content="Fique por dentro das últimas novidades do mundo do ciclismo. Reviews, dicas de manutenção, lançamentos e muito mais no blog da Bike Store." />
        <meta property="og:title" content="Blog Bike Store - Notícias do Ciclismo" />
        <meta property="og:description" content="Últimas notícias, reviews e dicas do mundo do ciclismo" />
        <link rel="canonical" href={`${window.location.origin}/noticias`} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        
        <main className="container mx-auto px-4 py-8 mt-20">
          {/* Hero Section */}
          <section className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Blog <span className="text-gradient">Bike Store</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Fique por dentro das últimas novidades do mundo do ciclismo. Reviews, dicas, lançamentos e muito mais.
            </p>
          </section>

          {/* Categories Filter */}
          <section className="mb-12">
            <div className="flex flex-wrap justify-center gap-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={category === "Todos" ? "default" : "outline"}
                  size="sm"
                  className="mb-2"
                >
                  {category}
                </Button>
              ))}
            </div>
          </section>

          {/* Featured Article */}
          <section className="mb-16">
            <Card className="overflow-hidden">
              <div className="grid md:grid-cols-2 gap-0">
                <div className="bg-gradient-subtle h-64 md:h-auto flex items-center justify-center">
                  <p className="text-muted-foreground">Imagem do Artigo em Destaque</p>
                </div>
                <div className="p-8 flex flex-col justify-center">
                  <Badge className="w-fit mb-4">{newsArticles[0].category}</Badge>
                  <h2 className="text-3xl font-bold mb-4">{newsArticles[0].title}</h2>
                  <p className="text-muted-foreground mb-6">{newsArticles[0].excerpt}</p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
                    <div className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      {newsArticles[0].author}
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(newsArticles[0].date).toLocaleDateString('pt-BR')}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {newsArticles[0].readTime}
                    </div>
                  </div>
                  <Button asChild>
                    <Link to={`/noticia/${newsArticles[0].slug}`}>
                      Ler Artigo
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>
                </div>
              </div>
            </Card>
          </section>

          {/* Articles Grid */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-8">Últimas Notícias</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {newsArticles.slice(1).map((article) => (
                <Card key={article.id} className="group hover:shadow-card-hover transition-all duration-300">
                  <div className="bg-gradient-subtle h-48 rounded-t-lg flex items-center justify-center">
                    <p className="text-muted-foreground text-sm">Imagem do Artigo</p>
                  </div>
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="secondary">{article.category}</Badge>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {article.readTime}
                      </div>
                    </div>
                    <CardTitle className="group-hover:text-primary transition-colors">
                      <Link to={`/noticia/${article.slug}`}>
                        {article.title}
                      </Link>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
                      {article.excerpt}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {article.author}
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(article.date).toLocaleDateString('pt-BR')}
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" asChild>
                        <Link to={`/noticia/${article.slug}`}>
                          Ler mais
                          <ArrowRight className="w-3 h-3 ml-1" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Newsletter Subscription */}
          <section className="bg-gradient-subtle rounded-2xl p-12 text-center">
            <h2 className="text-3xl font-bold mb-4">Receba Nossas Novidades</h2>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
              Inscreva-se em nossa newsletter e seja o primeiro a saber sobre lançamentos, promoções e dicas exclusivas.
            </p>
            <div className="flex max-w-md mx-auto gap-2">
              <input
                type="email"
                placeholder="Seu melhor e-mail"
                className="flex-1 px-4 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <Button>Inscrever</Button>
            </div>
          </section>
        </main>

        <Footer />
        <MobileBottomNav />
      </div>
    </>
  );
};

export default News;