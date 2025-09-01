import { Helmet } from "react-helmet-async";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { useCMSContent } from "@/hooks/useCMSContent";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, CheckCircle2, Clock, Award } from "lucide-react";

const VerificationProcess = () => {
  useScrollToTop();
  const { getContent } = useCMSContent('verification_process');

  return (
    <>
      <Helmet>
        <title>{getContent('page_title', 'Processo de Verificação | Bike Store')}</title>
        <meta name="description" content={getContent('meta_description', 'Conheça nosso rigoroso processo de verificação de qualidade.')} />
        <meta property="og:title" content={getContent('page_title', 'Processo de Verificação | Bike Store')} />
        <link rel="canonical" href={`${window.location.origin}/processo-verificacao`} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        
        <main className="container mx-auto px-4 py-8 mt-20">
          <section className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              <span className="text-gradient">{getContent('hero_title', 'Processo de Verificação')}</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              {getContent('hero_subtitle', 'Garantimos a qualidade e autenticidade de todos os nossos produtos.')}
            </p>
          </section>

          <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            <Card>
              <CardHeader className="text-center">
                <Shield className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('quality_title', 'Controle de Qualidade')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('quality_description', 'Inspeção detalhada de cada produto antes do envio.')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <CheckCircle2 className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('authenticity_title', 'Autenticidade')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('authenticity_description', 'Verificamos a originalidade através de códigos únicos.')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <Clock className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('testing_title', 'Testes Funcionais')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('testing_description', 'Testamos todos os componentes móveis e eletrônicos.')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <Award className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('certification_title', 'Certificação')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('certification_description', 'Emissão de certificado de qualidade aprovada.')}
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="bg-card rounded-xl p-8 border border-border/50">
            <h2 className="text-2xl font-bold mb-6">{getContent('process_title', 'Nosso Processo Detalhado')}</h2>
            <div className="prose prose-neutral max-w-none dark:prose-invert">
              <div dangerouslySetInnerHTML={{ 
                __html: getContent('process_content', 
                  '<p>Cada produto passa por uma verificação rigorosa que inclui:</p><ul><li>Inspeção visual completa</li><li>Teste de funcionamento</li><li>Verificação de garantia</li><li>Embalagem segura</li></ul>'
                )
              }} />
            </div>
          </section>
        </main>

        <Footer />
        <MobileBottomNav />
      </div>
    </>
  );
};

export default VerificationProcess;