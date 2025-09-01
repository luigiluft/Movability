import { Helmet } from "react-helmet-async";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { useCMSContent } from "@/hooks/useCMSContent";
import { createSafeHtml } from "@/lib/sanitize";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShoppingCart, Shield, Truck, CheckCircle, Users, Award, Target, Heart } from "lucide-react";

const Institutional = () => {
  useScrollToTop();
  const { getContent } = useCMSContent('institutional');

  return (
    <>
      <Helmet>
        <title>Institucional | Bike Store - Sobre Nós e Políticas</title>
        <meta name="description" content="Conheça a Bike Store: nossa história, como comprar, políticas de entrega, garantia e trocas. Tudo sobre nossa empresa em um só lugar." />
        <meta property="og:title" content="Institucional | Bike Store" />
        <meta property="og:description" content="Informações completas sobre a Bike Store" />
        <link rel="canonical" href={`${window.location.origin}/institucional`} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        
        <main className="container mx-auto px-4 py-8 mt-20">
          {/* Hero Section */}
          <section className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              {getContent('hero_title', 'Informações')} <span className="text-gradient">Institucionais</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              {getContent('hero_subtitle', 'Tudo que você precisa saber sobre a Bike Store, nossas políticas e processos.')}
            </p>
          </section>

          <Tabs defaultValue="about" className="w-full">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 mb-8">
              <TabsTrigger value="about">Sobre Nós</TabsTrigger>
              <TabsTrigger value="how-to-buy">Como Comprar</TabsTrigger>
              <TabsTrigger value="policies">Políticas</TabsTrigger>
              <TabsTrigger value="services">Serviços</TabsTrigger>
            </TabsList>

            {/* Sobre Nós */}
            <TabsContent value="about" id="sobre">
              <div className="space-y-16">
                {/* Nossa História */}
                <section>
                  <h2 className="text-3xl font-bold mb-8">{getContent('history_title', 'Nossa História')}</h2>
                  <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div>
                       <div 
                         className="prose prose-lg max-w-none text-muted-foreground"
                         dangerouslySetInnerHTML={createSafeHtml(getContent('history_content', 
                           '<p>Fundada em 2014, a Bike Store nasceu da paixão pelo ciclismo e do desejo de oferecer as melhores bicicletas e acessórios para ciclistas de todos os níveis.</p><p>Começamos como uma pequena loja física e crescemos para nos tornar uma das principais referências em bicicletas no Brasil.</p>'
                         ))}
                       />
                    </div>
                    <div className="bg-gradient-subtle rounded-xl p-8">
                      <div className="grid grid-cols-2 gap-6">
                        <div className="text-center">
                          <div className="text-3xl font-bold text-primary mb-2">10+</div>
                          <div className="text-sm text-muted-foreground">Anos de Experiência</div>
                        </div>
                        <div className="text-center">
                          <div className="text-3xl font-bold text-primary mb-2">50k+</div>
                          <div className="text-sm text-muted-foreground">Clientes Satisfeitos</div>
                        </div>
                        <div className="text-center">
                          <div className="text-3xl font-bold text-primary mb-2">98%</div>
                          <div className="text-sm text-muted-foreground">Satisfação</div>
                        </div>
                        <div className="text-center">
                          <div className="text-3xl font-bold text-primary mb-2">1000+</div>
                          <div className="text-sm text-muted-foreground">Produtos</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Missão, Visão e Valores */}
                <section>
                  <h2 className="text-3xl font-bold text-center mb-12">Missão, Visão e Valores</h2>
                  <div className="grid md:grid-cols-3 gap-8">
                    <Card>
                      <CardHeader className="text-center">
                        <Target className="w-12 h-12 text-primary mx-auto mb-4" />
                        <CardTitle>Missão</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground text-center">
                          {getContent('mission', 'Promover o ciclismo oferecendo produtos de qualidade superior e um atendimento excepcional.')}
                        </p>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader className="text-center">
                        <Award className="w-12 h-12 text-primary mx-auto mb-4" />
                        <CardTitle>Visão</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground text-center">
                          {getContent('vision', 'Ser a principal referência em bicicletas no Brasil, reconhecida pela qualidade dos produtos.')}
                        </p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="text-center">
                        <Heart className="w-12 h-12 text-primary mx-auto mb-4" />
                        <CardTitle>Valores</CardTitle>
                      </CardHeader>
                      <CardContent>
                         <div 
                           className="text-muted-foreground text-center"
                           dangerouslySetInnerHTML={createSafeHtml(getContent('values', 
                             '• Qualidade em primeiro lugar<br>• Atendimento personalizado<br>• Paixão pelo ciclismo<br>• Sustentabilidade<br>• Inovação constante'
                           ))}
                         />
                      </CardContent>
                    </Card>
                  </div>
                </section>
              </div>
            </TabsContent>

            {/* Como Comprar */}
            <TabsContent value="how-to-buy" id="como-comprar">
              <div className="space-y-16">
                <section>
                  <h2 className="text-3xl font-bold text-center mb-12">{getContent('how_to_buy_title', 'Como Comprar')}</h2>
                  <div className="grid md:grid-cols-4 gap-6">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-2xl font-bold text-primary">1</span>
                      </div>
                      <h3 className="font-bold mb-2">Escolha</h3>
                      <p className="text-muted-foreground text-sm">
                        {getContent('step1', 'Navegue pelo catálogo e escolha seus produtos')}
                      </p>
                    </div>
                    <div className="text-center">
                      <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <ShoppingCart className="w-6 h-6 text-primary" />
                      </div>
                      <h3 className="font-bold mb-2">Carrinho</h3>
                      <p className="text-muted-foreground text-sm">
                        {getContent('step2', 'Adicione ao carrinho e revise seu pedido')}
                      </p>
                    </div>
                    <div className="text-center">
                      <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-2xl font-bold text-primary">3</span>
                      </div>
                      <h3 className="font-bold mb-2">Pagamento</h3>
                      <p className="text-muted-foreground text-sm">
                        {getContent('step3', 'Escolha a forma de pagamento e finalize')}
                      </p>
                    </div>
                    <div className="text-center">
                      <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Truck className="w-6 h-6 text-primary" />
                      </div>
                      <h3 className="font-bold mb-2">Entrega</h3>
                      <p className="text-muted-foreground text-sm">
                        {getContent('step4', 'Receba em casa ou retire na loja')}
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <Card>
                    <CardHeader>
                      <CardTitle>Processo de Verificação</CardTitle>
                    </CardHeader>
                    <CardContent>
                       <div 
                         className="prose prose-lg max-w-none text-muted-foreground"
                         dangerouslySetInnerHTML={createSafeHtml(getContent('verification_process', 
                           '<p>Todos os nossos produtos passam por rigoroso processo de verificação de qualidade e autenticidade antes do envio.</p>'
                         ))}
                       />
                    </CardContent>
                  </Card>
                </section>
              </div>
            </TabsContent>

            {/* Políticas */}
            <TabsContent value="policies" id="politicas">
              <div className="space-y-16">
                <section>
                  <h2 className="text-3xl font-bold text-center mb-12">Políticas e Garantias</h2>
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card>
                      <CardHeader className="text-center">
                        <Truck className="w-12 h-12 text-primary mx-auto mb-4" />
                        <CardTitle>Entrega</CardTitle>
                      </CardHeader>
                      <CardContent>
                         <div 
                           className="text-muted-foreground text-center"
                           dangerouslySetInnerHTML={createSafeHtml(getContent('shipping_policy', 
                             '<p>Frete grátis acima de R$ 500</p><p>Prazo: 3-10 dias úteis</p>'
                           ))}
                         />
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="text-center">
                        <Shield className="w-12 h-12 text-primary mx-auto mb-4" />
                        <CardTitle>Garantia</CardTitle>
                      </CardHeader>
                      <CardContent>
                         <div 
                           className="text-muted-foreground text-center"
                           dangerouslySetInnerHTML={createSafeHtml(getContent('warranty_policy', 
                             '<p>12 meses para bicicletas</p><p>6 meses acessórios</p>'
                           ))}
                         />
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="text-center">
                        <CheckCircle className="w-12 h-12 text-primary mx-auto mb-4" />
                        <CardTitle>Trocas</CardTitle>
                      </CardHeader>
                      <CardContent>
                         <div 
                           className="text-muted-foreground text-center"
                           dangerouslySetInnerHTML={createSafeHtml(getContent('exchange_policy', 
                             '<p>7 dias para arrependimento</p><p>30 dias por defeito</p>'
                           ))}
                         />
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="text-center">
                        <Users className="w-12 h-12 text-primary mx-auto mb-4" />
                        <CardTitle>Atendimento</CardTitle>
                      </CardHeader>
                      <CardContent>
                         <div 
                           className="text-muted-foreground text-center"
                           dangerouslySetInnerHTML={createSafeHtml(getContent('support_policy', 
                             '<p>Segunda a Sexta: 9h às 18h</p><p>WhatsApp e Email</p>'
                           ))}
                         />
                      </CardContent>
                    </Card>
                  </div>
                </section>

                <section>
                  <div className="grid md:grid-cols-2 gap-8">
                    <Card>
                      <CardHeader>
                        <CardTitle>Termos de Serviço</CardTitle>
                      </CardHeader>
                      <CardContent>
                         <div 
                           className="prose max-w-none text-muted-foreground"
                           dangerouslySetInnerHTML={createSafeHtml(getContent('terms_content', 
                             '<p>Nossos termos de serviço estabelecem as condições de uso de nossos serviços e produtos.</p>'
                           ))}
                         />
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Política de Privacidade</CardTitle>
                      </CardHeader>
                      <CardContent>
                         <div 
                           className="prose max-w-none text-muted-foreground"
                           dangerouslySetInnerHTML={createSafeHtml(getContent('privacy_content', 
                             '<p>Respeitamos sua privacidade e protegemos seus dados pessoais conforme a LGPD.</p>'
                           ))}
                         />
                      </CardContent>
                    </Card>
                  </div>
                </section>
              </div>
            </TabsContent>

            {/* Serviços */}
            <TabsContent value="services" id="servicos">
              <div className="space-y-16">
                <section>
                  <h2 className="text-3xl font-bold text-center mb-12">{getContent('services_title', 'Nossos Serviços Especializados')}</h2>
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card>
                      <CardHeader className="text-center">
                        <Shield className="w-12 h-12 text-primary mx-auto mb-4" />
                        <CardTitle>Manutenção</CardTitle>
                      </CardHeader>
                      <CardContent className="text-center">
                        <p className="text-muted-foreground">
                          {getContent('maintenance_service', 'Serviços completos de manutenção preventiva e corretiva')}
                        </p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="text-center">
                        <Users className="w-12 h-12 text-primary mx-auto mb-4" />
                        <CardTitle>Bike Fit</CardTitle>
                      </CardHeader>
                      <CardContent className="text-center">
                        <p className="text-muted-foreground">
                          {getContent('bikefit_service', 'Ajuste personalizado para máximo conforto e performance')}
                        </p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="text-center">
                        <Award className="w-12 h-12 text-primary mx-auto mb-4" />
                        <CardTitle>Upgrades</CardTitle>
                      </CardHeader>
                      <CardContent className="text-center">
                        <p className="text-muted-foreground">
                          {getContent('upgrade_service', 'Modernização de componentes e personalização completa')}
                        </p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="text-center">
                        <Heart className="w-12 h-12 text-primary mx-auto mb-4" />
                        <CardTitle>Cuidados Especiais</CardTitle>
                      </CardHeader>
                      <CardContent className="text-center">
                        <p className="text-muted-foreground">
                          {getContent('care_service', 'Serviços especializados para bikes de alta performance')}
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                </section>

                <section>
                  <Card>
                    <CardHeader>
                      <CardTitle>Por Que Escolher a Bike Store?</CardTitle>
                    </CardHeader>
                    <CardContent>
                       <div 
                         className="prose prose-lg max-w-none text-muted-foreground"
                         dangerouslySetInnerHTML={createSafeHtml(getContent('why_choose_us', 
                           '<p>Oferecemos qualidade excepcional, experiência comprovada, comunidade ativa e suporte especializado para todos os ciclistas.</p>'
                         ))}
                       />
                    </CardContent>
                  </Card>
                </section>
              </div>
            </TabsContent>
          </Tabs>
        </main>

        <Footer />
        <MobileBottomNav />
      </div>
    </>
  );
};

export default Institutional;