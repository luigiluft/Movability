import { Helmet } from "react-helmet-async";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";

const About = () => {
  useScrollToTop();

  return (
    <>
      <Helmet>
        <title>Sobre Nós | Bike Store - Sua Loja de Bicicletas</title>
        <meta name="description" content="Conheça a história da Bike Store, nossa missão e valores. Especialistas em bicicletas há mais de 10 anos." />
        <meta property="og:title" content="Sobre Nós | Bike Store" />
        <meta property="og:description" content="Conheça nossa história e paixão por ciclismo" />
        <link rel="canonical" href={`${window.location.origin}/sobre`} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        
        <main className="container mx-auto px-4 py-8 mt-20">
          {/* Hero Section */}
          <section className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Sobre a <span className="text-gradient">Bike Store</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Há mais de 10 anos conectando pessoas ao mundo do ciclismo com as melhores bicicletas e acessórios.
            </p>
          </section>

          {/* Nossa História */}
          <section className="mb-16">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold mb-6">Nossa História</h2>
                <p className="text-muted-foreground mb-4">
                  Fundada em 2014, a Bike Store nasceu da paixão pelo ciclismo e do desejo de oferecer 
                  as melhores bicicletas e acessórios para ciclistas de todos os níveis.
                </p>
                <p className="text-muted-foreground mb-4">
                  Começamos como uma pequena loja física e crescemos para nos tornar uma das principais 
                  referências em bicicletas no Brasil, sempre mantendo nosso compromisso com a qualidade 
                  e atendimento personalizado.
                </p>
                <p className="text-muted-foreground">
                  Hoje, temos o orgulho de servir mais de 50.000 ciclistas em todo o país, oferecendo 
                  produtos das melhores marcas mundiais e um serviço técnico especializado.
                </p>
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
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-12">Missão, Visão e Valores</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-card rounded-xl p-8 border border-border/50">
                <h3 className="text-xl font-bold mb-4 text-primary">Missão</h3>
                <p className="text-muted-foreground">
                  Promover o ciclismo oferecendo produtos de qualidade superior e um atendimento 
                  excepcional, conectando pessoas ao prazer de pedalar.
                </p>
              </div>
              <div className="bg-card rounded-xl p-8 border border-border/50">
                <h3 className="text-xl font-bold mb-4 text-primary">Visão</h3>
                <p className="text-muted-foreground">
                  Ser a principal referência em bicicletas no Brasil, reconhecida pela qualidade 
                  dos produtos e excelência no atendimento.
                </p>
              </div>
              <div className="bg-card rounded-xl p-8 border border-border/50">
                <h3 className="text-xl font-bold mb-4 text-primary">Valores</h3>
                <ul className="text-muted-foreground space-y-2">
                  <li>• Qualidade em primeiro lugar</li>
                  <li>• Atendimento personalizado</li>
                  <li>• Paixão pelo ciclismo</li>
                  <li>• Sustentabilidade</li>
                  <li>• Inovação constante</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Nossa Equipe */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-12">Nossa Equipe</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-32 h-32 bg-gradient-subtle rounded-full mx-auto mb-4 flex items-center justify-center">
                  <div className="text-2xl font-bold text-primary">RS</div>
                </div>
                <h3 className="text-xl font-bold mb-2">Rafael Silva</h3>
                <p className="text-primary font-medium mb-2">Fundador & CEO</p>
                <p className="text-muted-foreground text-sm">
                  Ciclista há 15 anos, especialista em mountain bike e road bike.
                </p>
              </div>
              <div className="text-center">
                <div className="w-32 h-32 bg-gradient-subtle rounded-full mx-auto mb-4 flex items-center justify-center">
                  <div className="text-2xl font-bold text-primary">MC</div>
                </div>
                <h3 className="text-xl font-bold mb-2">Mariana Costa</h3>
                <p className="text-primary font-medium mb-2">Gerente Técnica</p>
                <p className="text-muted-foreground text-sm">
                  Mecânica especializada com certificações internacionais.
                </p>
              </div>
              <div className="text-center">
                <div className="w-32 h-32 bg-gradient-subtle rounded-full mx-auto mb-4 flex items-center justify-center">
                  <div className="text-2xl font-bold text-primary">LA</div>
                </div>
                <h3 className="text-xl font-bold mb-2">Lucas Almeida</h3>
                <p className="text-primary font-medium mb-2">Consultor de Vendas</p>
                <p className="text-muted-foreground text-sm">
                  Especialista em ajudar clientes a encontrar a bike perfeita.
                </p>
              </div>
            </div>
          </section>

          {/* Localização */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-12">Nossa Loja</h2>
            <div className="bg-card rounded-xl p-8 border border-border/50">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-xl font-bold mb-4">Visite Nossa Loja Física</h3>
                  <div className="space-y-3 text-muted-foreground">
                    <p><strong>Endereço:</strong> Rua das Bicicletas, 123 - Centro, São Paulo - SP</p>
                    <p><strong>CEP:</strong> 01234-567</p>
                    <p><strong>Telefone:</strong> (11) 3456-7890</p>
                    <p><strong>WhatsApp:</strong> (11) 99999-9999</p>
                    <p><strong>Email:</strong> contato@bikestore.com.br</p>
                  </div>
                  <div className="mt-6">
                    <h4 className="font-bold mb-2">Horário de Funcionamento:</h4>
                    <div className="text-muted-foreground space-y-1">
                      <p>Segunda a Sexta: 9h às 18h</p>
                      <p>Sábado: 9h às 17h</p>
                      <p>Domingo: 10h às 16h</p>
                    </div>
                  </div>
                </div>
                <div className="bg-gradient-subtle rounded-lg h-64 flex items-center justify-center">
                  <p className="text-muted-foreground">Mapa da Localização</p>
                </div>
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

export default About;