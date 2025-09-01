import { Helmet } from "react-helmet-async";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { useCMSContent } from "@/hooks/useCMSContent";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, User, ArrowRight } from "lucide-react";

const Blog = () => {
  useScrollToTop();
  const { getContent } = useCMSContent('blog');

  const articles = [
    {
      title: getContent('article1_title', 'Como Escolher a Bike Perfeita para Você'),
      excerpt: getContent('article1_excerpt', 'Guia completo para encontrar a bicicleta ideal baseado no seu perfil e necessidades.'),
      date: getContent('article1_date', '15 Jan 2025'),
      author: getContent('article1_author', 'Rafael Silva'),
      category: getContent('article1_category', 'Guias'),
      image: '/placeholder.svg'
    },
    {
      title: getContent('article2_title', 'Manutenção Preventiva: Dicas Essenciais'),
      excerpt: getContent('article2_excerpt', 'Aprenda a cuidar da sua bike e prolongar sua vida útil com dicas profissionais.'),
      date: getContent('article2_date', '12 Jan 2025'),
      author: getContent('article2_author', 'Mariana Costa'),
      category: getContent('article2_category', 'Manutenção'),
      image: '/placeholder.svg'
    },
    {
      title: getContent('article3_title', 'Tendências do Ciclismo em 2025'),
      excerpt: getContent('article3_excerpt', 'Conheça as principais tendências e novidades do mundo do ciclismo neste ano.'),
      date: getContent('article3_date', '10 Jan 2025'),
      author: getContent('article3_author', 'Lucas Almeida'),
      category: getContent('article3_category', 'Tendências'),
      image: '/placeholder.svg'
    }
  ];

  return (
    <>
      <Helmet>
        <title>{getContent('page_title', 'Blog e Revista | Bike Store')}</title>
        <meta name="description" content={getContent('meta_description', 'Dicas, guias e novidades do mundo do ciclismo no nosso blog especializado.')} />
        <meta property="og:title" content={getContent('page_title', 'Blog e Revista | Bike Store')} />
        <link rel="canonical" href={`${window.location.origin}/blog`} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        
        <main className="container mx-auto px-4 py-8 mt-20">
          <section className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Blog & <span className="text-gradient">Revista</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              {getContent('hero_subtitle', 'Dicas, guias e as últimas novidades do mundo do ciclismo.')}
            </p>
          </section>

          <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {articles.map((article, index) => (
              <Card key={index} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-video bg-gradient-subtle flex items-center justify-center">
                  <p className="text-muted-foreground">Imagem do Artigo</p>
                </div>
                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary">{article.category}</Badge>
                  </div>
                  <CardTitle className="line-clamp-2">{article.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4 line-clamp-3">
                    {article.excerpt}
                  </p>
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {article.date}
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      {article.author}
                    </div>
                  </div>
                  <Button variant="outline" className="w-full">
                    Ler Mais <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </section>

          <section className="grid md:grid-cols-3 gap-8 mb-16">
            <Card className="p-6">
              <h3 className="font-bold mb-4">{getContent('category1_title', 'Guias e Tutoriais')}</h3>
              <p className="text-muted-foreground mb-4">
                {getContent('category1_description', 'Aprenda tudo sobre ciclismo com nossos guias detalhados.')}
              </p>
              <Button variant="outline">Ver Guias</Button>
            </Card>

            <Card className="p-6">
              <h3 className="font-bold mb-4">{getContent('category2_title', 'Reviews e Testes')}</h3>
              <p className="text-muted-foreground mb-4">
                {getContent('category2_description', 'Análises detalhadas dos melhores produtos do mercado.')}
              </p>
              <Button variant="outline">Ver Reviews</Button>
            </Card>

            <Card className="p-6">
              <h3 className="font-bold mb-4">{getContent('category3_title', 'Novidades')}</h3>
              <p className="text-muted-foreground mb-4">
                {getContent('category3_description', 'Fique por dentro das últimas tendências do ciclismo.')}
              </p>
              <Button variant="outline">Ver Novidades</Button>
            </Card>
          </section>

          <section className="bg-gradient-subtle rounded-2xl p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">{getContent('newsletter_title', 'Receba conteúdo exclusivo')}</h2>
            <p className="text-muted-foreground mb-6">
              {getContent('newsletter_description', 'Assine nossa newsletter e receba dicas semanais sobre ciclismo.')}
            </p>
            <Button size="lg">
              {getContent('newsletter_button', 'Assinar Newsletter')}
            </Button>
          </section>
        </main>

        <Footer />
        <MobileBottomNav />
      </div>
    </>
  );
};

export default Blog;