import { Helmet } from "react-helmet-async";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { useCMSContent } from "@/hooks/useCMSContent";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";

const TermsOfService = () => {
  useScrollToTop();
  const { getContent } = useCMSContent('terms_of_service');

  return (
    <>
      <Helmet>
        <title>{getContent('page_title', 'Termos de Serviço | Bike Store')}</title>
        <meta name="description" content={getContent('meta_description', 'Leia nossos termos de serviço e políticas de uso da plataforma.')} />
        <meta property="og:title" content={getContent('page_title', 'Termos de Serviço | Bike Store')} />
        <link rel="canonical" href={`${window.location.origin}/termos-de-servico`} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        
        <main className="container mx-auto px-4 py-8 mt-20 max-w-4xl">
          <section className="mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Termos de <span className="text-gradient">Serviço</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              {getContent('last_updated', 'Última atualização: Janeiro de 2025')}
            </p>
          </section>

          <div className="prose prose-neutral max-w-none dark:prose-invert space-y-8">
            <section>
              <h2 className="text-2xl font-bold mb-4">{getContent('acceptance_title', '1. Aceitação dos Termos')}</h2>
              <div dangerouslySetInnerHTML={{ 
                __html: getContent('acceptance_content', 
                  '<p>Ao acessar e usar este site, você aceita estar vinculado aos termos e condições de uso. Se você não concordar com alguma parte destes termos, não deve usar nossos serviços.</p>'
                )
              }} />
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">{getContent('services_title', '2. Descrição dos Serviços')}</h2>
              <div dangerouslySetInnerHTML={{ 
                __html: getContent('services_content', 
                  '<p>A Bike Store oferece serviços de venda de bicicletas, acessórios e equipamentos relacionados ao ciclismo, bem como serviços de manutenção e reparo.</p>'
                )
              }} />
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">{getContent('user_responsibilities_title', '3. Responsabilidades do Usuário')}</h2>
              <div dangerouslySetInnerHTML={{ 
                __html: getContent('user_responsibilities_content', 
                  '<ul><li>Fornecer informações precisas e atualizadas</li><li>Manter a confidencialidade de suas credenciais de acesso</li><li>Usar os serviços apenas para fins legais</li><li>Respeitar os direitos de propriedade intelectual</li></ul>'
                )
              }} />
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">{getContent('privacy_title', '4. Privacidade')}</h2>
              <div dangerouslySetInnerHTML={{ 
                __html: getContent('privacy_content', 
                  '<p>Sua privacidade é importante para nós. Consulte nossa Política de Privacidade para entender como coletamos, usamos e protegemos suas informações.</p>'
                )
              }} />
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">{getContent('purchases_title', '5. Compras e Pagamentos')}</h2>
              <div dangerouslySetInnerHTML={{ 
                __html: getContent('purchases_content', 
                  '<p>Todos os preços estão sujeitos a alterações sem aviso prévio. Os pagamentos são processados de forma segura através de nossos parceiros certificados.</p>'
                )
              }} />
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">{getContent('warranty_title', '6. Garantias')}</h2>
              <div dangerouslySetInnerHTML={{ 
                __html: getContent('warranty_content', 
                  '<p>Oferecemos garantia contra defeitos de fabricação conforme especificado em cada produto. A garantia não cobre desgaste natural ou danos causados por uso inadequado.</p>'
                )
              }} />
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">{getContent('limitation_title', '7. Limitação de Responsabilidade')}</h2>
              <div dangerouslySetInnerHTML={{ 
                __html: getContent('limitation_content', 
                  '<p>Nossa responsabilidade é limitada ao valor pago pelo produto ou serviço. Não nos responsabilizamos por danos indiretos ou consequenciais.</p>'
                )
              }} />
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">{getContent('contact_title', '8. Contato')}</h2>
              <div dangerouslySetInnerHTML={{ 
                __html: getContent('contact_content', 
                  '<p>Para dúvidas sobre estes termos, entre em contato conosco através dos canais disponíveis em nosso site.</p>'
                )
              }} />
            </section>
          </div>
        </main>

        <Footer />
        <MobileBottomNav />
      </div>
    </>
  );
};

export default TermsOfService;