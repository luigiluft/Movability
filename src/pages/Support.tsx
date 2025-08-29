import { Helmet } from "react-helmet-async";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Truck, Shield, RotateCcw, CreditCard, MessageCircle, FileText } from "lucide-react";

const Support = () => {
  useScrollToTop();

  const faqItems = [
    {
      question: "Como escolher o tamanho certo da bicicleta?",
      answer: "O tamanho correto da bicicleta depende da sua altura e do comprimento das pernas. Nossa equipe pode ajudar com a medição correta. Geralmente: XS (150-160cm), S (160-170cm), M (170-180cm), L (180-190cm), XL (190cm+)."
    },
    {
      question: "Qual a garantia dos produtos?",
      answer: "Oferecemos garantia de 12 meses para bicicletas contra defeitos de fabricação. Peças e acessórios têm garantia de 6 meses. A garantia não cobre desgaste natural ou danos por uso inadequado."
    },
    {
      question: "Vocês fazem manutenção e reparos?",
      answer: "Sim! Temos uma oficina especializada com mecânicos certificados. Oferecemos desde ajustes simples até revisões completas. Agende seu horário pelo WhatsApp ou telefone."
    },
    {
      question: "Como funciona a entrega?",
      answer: "Entregamos em todo Brasil. Frete grátis para compras acima de R$ 500 na região metropolitana. Prazo de entrega: 3-5 dias úteis para região metropolitana, 7-10 dias para outras regiões."
    },
    {
      question: "Posso trocar ou devolver um produto?",
      answer: "Sim, você tem até 7 dias para trocas sem uso (direito de arrependimento) e 30 dias para trocas por defeito. O produto deve estar em perfeitas condições com embalagem original."
    },
    {
      question: "Quais formas de pagamento aceitas?",
      answer: "Aceitamos cartão de crédito (até 12x), cartão de débito, PIX, boleto bancário e transferência. Para compras na loja física também aceitamos dinheiro."
    },
    {
      question: "Como acompanhar meu pedido?",
      answer: "Após a confirmação do pagamento, você receberá um código de rastreamento por email. Também pode acompanhar pelo nosso WhatsApp ou site."
    },
    {
      question: "Vocês vendem peças avulsas?",
      answer: "Sim! Temos um estoque completo de peças originais das principais marcas. Se não tiver em estoque, podemos encomendar com prazo de 5-10 dias úteis."
    }
  ];

  return (
    <>
      <Helmet>
        <title>Suporte | Bike Store - Ajuda e FAQ</title>
        <meta name="description" content="Central de ajuda da Bike Store. Encontre respostas para suas dúvidas sobre produtos, garantia, entrega, trocas e muito mais." />
        <meta property="og:title" content="Suporte | Bike Store" />
        <meta property="og:description" content="Central de ajuda com FAQ, políticas e informações importantes" />
        <link rel="canonical" href={`${window.location.origin}/suporte`} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        
        <main className="container mx-auto px-4 py-8 mt-20">
          {/* Hero Section */}
          <section className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Central de <span className="text-gradient">Suporte</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Encontre respostas para suas dúvidas ou entre em contato conosco para atendimento personalizado.
            </p>
            <Button size="lg" className="mr-4">
              <MessageCircle className="w-4 h-4 mr-2" />
              WhatsApp
            </Button>
            <Button variant="outline" size="lg">
              <FileText className="w-4 h-4 mr-2" />
              Abrir Chamado
            </Button>
          </section>

          {/* Políticas Importantes */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-12">Políticas e Garantias</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="text-center">
                  <Truck className="w-12 h-12 text-primary mx-auto mb-4" />
                  <CardTitle>Entrega</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-muted-foreground mb-4">
                    Frete grátis acima de R$ 500
                  </p>
                  <Badge variant="secondary">3-10 dias úteis</Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="text-center">
                  <Shield className="w-12 h-12 text-primary mx-auto mb-4" />
                  <CardTitle>Garantia</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-muted-foreground mb-4">
                    12 meses para bicicletas
                  </p>
                  <Badge variant="secondary">6 meses acessórios</Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="text-center">
                  <RotateCcw className="w-12 h-12 text-primary mx-auto mb-4" />
                  <CardTitle>Trocas</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-muted-foreground mb-4">
                    7 dias para arrependimento
                  </p>
                  <Badge variant="secondary">30 dias por defeito</Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="text-center">
                  <CreditCard className="w-12 h-12 text-primary mx-auto mb-4" />
                  <CardTitle>Pagamento</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-muted-foreground mb-4">
                    Cartão, PIX, Boleto
                  </p>
                  <Badge variant="secondary">Até 12x sem juros</Badge>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* FAQ */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-12">Perguntas Frequentes</h2>
            <div className="max-w-4xl mx-auto">
              <Accordion type="single" collapsible className="space-y-4">
                {faqItems.map((item, index) => (
                  <AccordionItem key={index} value={`item-${index}`} className="border border-border/50 rounded-lg px-6">
                    <AccordionTrigger className="text-left font-medium">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </section>

          {/* Guia de Tamanhos */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-12">Guia de Tamanhos</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle>Bicicletas Adulto</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="font-medium">XS (13")</span>
                      <span className="text-muted-foreground">150-160cm</span>
                    </div>
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="font-medium">S (15")</span>
                      <span className="text-muted-foreground">160-170cm</span>
                    </div>
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="font-medium">M (17")</span>
                      <span className="text-muted-foreground">170-180cm</span>
                    </div>
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="font-medium">L (19")</span>
                      <span className="text-muted-foreground">180-190cm</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-medium">XL (21")</span>
                      <span className="text-muted-foreground">190cm+</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Bicicletas Infantil</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="font-medium">Aro 12</span>
                      <span className="text-muted-foreground">2-4 anos</span>
                    </div>
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="font-medium">Aro 16</span>
                      <span className="text-muted-foreground">4-6 anos</span>
                    </div>
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="font-medium">Aro 20</span>
                      <span className="text-muted-foreground">6-9 anos</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Aro 24</span>
                      <span className="text-muted-foreground">9-12 anos</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Como Comprar */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-12">Como Comprar</h2>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">1</span>
                </div>
                <h3 className="font-bold mb-2">Escolha</h3>
                <p className="text-muted-foreground text-sm">
                  Navegue pelo catálogo e escolha seus produtos
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">2</span>
                </div>
                <h3 className="font-bold mb-2">Carrinho</h3>
                <p className="text-muted-foreground text-sm">
                  Adicione ao carrinho e revise seu pedido
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">3</span>
                </div>
                <h3 className="font-bold mb-2">Pagamento</h3>
                <p className="text-muted-foreground text-sm">
                  Escolha a forma de pagamento e finalize
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">4</span>
                </div>
                <h3 className="font-bold mb-2">Entrega</h3>
                <p className="text-muted-foreground text-sm">
                  Receba em casa ou retire na loja
                </p>
              </div>
            </div>
          </section>

          {/* CTA Final */}
          <section className="text-center bg-gradient-subtle rounded-2xl p-12">
            <h2 className="text-3xl font-bold mb-4">Ainda tem dúvidas?</h2>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
              Nossa equipe está pronta para ajudar! Entre em contato conosco pelo WhatsApp ou telefone.
            </p>
            <div className="flex justify-center gap-4 flex-wrap">
              <Button size="lg">
                <MessageCircle className="w-4 h-4 mr-2" />
                WhatsApp
              </Button>
              <Button variant="outline" size="lg">
                <FileText className="w-4 h-4 mr-2" />
                Email
              </Button>
            </div>
          </section>
        </main>

        <Footer />
        <MobileBottomNav />
      </div>
    </>
  );
};

export default Support;