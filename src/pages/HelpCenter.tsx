import { Helmet } from "react-helmet-async";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { useCMSContent } from "@/hooks/useCMSContent";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, MessageCircle, Phone, Mail, FileText } from "lucide-react";

const HelpCenter = () => {
  useScrollToTop();
  const { getContent } = useCMSContent('help_center');

  const helpCategories = [
    {
      title: getContent('category1_title', 'Pedidos e Entregas'),
      description: getContent('category1_desc', 'Como acompanhar seu pedido, prazos de entrega e mais.'),
      icon: FileText,
      articles: 8
    },
    {
      title: getContent('category2_title', 'Pagamentos'),
      description: getContent('category2_desc', 'Formas de pagamento, parcelamentos e reembolsos.'),
      icon: FileText,
      articles: 6
    },
    {
      title: getContent('category3_title', 'Produtos'),
      description: getContent('category3_desc', 'Informações sobre garantia, trocas e devolução.'),
      icon: FileText,
      articles: 12
    },
    {
      title: getContent('category4_title', 'Conta e Perfil'),
      description: getContent('category4_desc', 'Como gerenciar sua conta e dados pessoais.'),
      icon: FileText,
      articles: 4
    }
  ];

  return (
    <>
      <Helmet>
        <title>{getContent('page_title', 'Central de Ajuda | Bike Store')}</title>
        <meta name="description" content={getContent('meta_description', 'Encontre respostas para suas dúvidas na nossa central de ajuda completa.')} />
        <meta property="og:title" content={getContent('page_title', 'Central de Ajuda | Bike Store')} />
        <link rel="canonical" href={`${window.location.origin}/central-de-ajuda`} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        
        <main className="container mx-auto px-4 py-8 mt-20">
          <section className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Central de <span className="text-gradient">Ajuda</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              {getContent('hero_subtitle', 'Como podemos ajudar você hoje?')}
            </p>
            
            <div className="max-w-2xl mx-auto relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
              <Input 
                placeholder={getContent('search_placeholder', 'Pesquise por palavras-chave...')}
                className="pl-10 h-12 text-lg"
              />
            </div>
          </section>

          <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {helpCategories.map((category, index) => {
              const IconComponent = category.icon;
              return (
                <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader className="text-center">
                    <IconComponent className="w-12 h-12 text-primary mx-auto mb-4" />
                    <CardTitle className="text-lg">{category.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <p className="text-muted-foreground mb-4">{category.description}</p>
                    <p className="text-sm text-primary font-medium">
                      {category.articles} artigos
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </section>

          <section className="grid md:grid-cols-3 gap-8 mb-16">
            <Card className="p-6 text-center">
              <MessageCircle className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="font-bold mb-2">{getContent('whatsapp_title', 'WhatsApp')}</h3>
              <p className="text-muted-foreground mb-4">
                {getContent('whatsapp_desc', 'Atendimento rápido pelo WhatsApp')}
              </p>
              <Button className="w-full">
                {getContent('whatsapp_button', 'Iniciar Conversa')}
              </Button>
            </Card>

            <Card className="p-6 text-center">
              <Phone className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="font-bold mb-2">{getContent('phone_title', 'Telefone')}</h3>
              <p className="text-muted-foreground mb-4">
                {getContent('phone_desc', 'Atendimento personalizado por telefone')}
              </p>
              <Button variant="outline" className="w-full">
                {getContent('phone_button', 'Ligar Agora')}
              </Button>
            </Card>

            <Card className="p-6 text-center">
              <Mail className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="font-bold mb-2">{getContent('email_title', 'E-mail')}</h3>
              <p className="text-muted-foreground mb-4">
                {getContent('email_desc', 'Envie sua dúvida por e-mail')}
              </p>
              <Button variant="outline" className="w-full">
                {getContent('email_button', 'Enviar E-mail')}
              </Button>
            </Card>
          </section>

          <section className="bg-card rounded-xl p-8 border border-border/50">
            <h2 className="text-2xl font-bold mb-6 text-center">
              {getContent('popular_title', 'Perguntas Mais Frequentes')}
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-bold mb-2">{getContent('faq1_q', 'Como rastrear meu pedido?')}</h3>
                <p className="text-muted-foreground text-sm">
                  {getContent('faq1_a', 'Você pode rastrear seu pedido usando o código enviado por e-mail.')}
                </p>
              </div>
              <div>
                <h3 className="font-bold mb-2">{getContent('faq2_q', 'Qual o prazo de entrega?')}</h3>
                <p className="text-muted-foreground text-sm">
                  {getContent('faq2_a', 'O prazo varia de 3-5 dias úteis para região metropolitana.')}
                </p>
              </div>
              <div>
                <h3 className="font-bold mb-2">{getContent('faq3_q', 'Como trocar um produto?')}</h3>
                <p className="text-muted-foreground text-sm">
                  {getContent('faq3_a', 'Você tem 7 dias para trocas por arrependimento.')}
                </p>
              </div>
              <div>
                <h3 className="font-bold mb-2">{getContent('faq4_q', 'Aceita cartão de crédito?')}</h3>
                <p className="text-muted-foreground text-sm">
                  {getContent('faq4_a', 'Sim, aceitamos cartão em até 12x sem juros.')}
                </p>
              </div>
            </div>
          </section>
        </main>

        <Footer />
        <MobileBottomNav />
      </div>
    </>
  );
};

export default HelpCenter;