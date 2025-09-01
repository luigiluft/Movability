import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Mail, Gift, Shield, Check, AlertCircle } from "lucide-react";
import { useCMSContent } from "@/hooks/useCMSContent";
import { useToast } from "@/hooks/use-toast";

const Newsletter = () => {
  const { getContent, loading } = useCMSContent('newsletter');
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [agreedToPolicy, setAgreedToPolicy] = useState(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (value && !validateEmail(value)) {
      setEmailError('Email inválido');
    } else {
      setEmailError('');
    }
  };

  const handleSubscribe = async () => {
    if (!email || !validateEmail(email)) {
      setEmailError('Email inválido');
      return;
    }
    if (!agreedToPolicy) {
      toast({
        title: "Política de privacidade",
        description: "É necessário concordar com a política de privacidade.",
        variant: "destructive",
      });
      return;
    }

    setIsSubscribing(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsSubscribing(false);
      setIsSubscribed(true);
      toast({
        title: "Inscrição realizada!",
        description: "Você receberá nossas novidades em breve.",
      });
    }, 1500);
  };

  if (loading) {
    return (
      <section className="relative bg-gradient-to-br from-muted/50 via-muted/30 to-background border-t py-20">
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded-lg w-64 mx-auto"></div>
            <div className="h-4 bg-muted rounded w-96 mx-auto"></div>
            <div className="h-12 bg-muted rounded-lg w-80 mx-auto"></div>
          </div>
        </div>
      </section>
    );
  }

  // Get all editable content with correct field names from database
  const title = getContent('main_title', 'Fique por dentro das novidades');
  const subtitle = getContent('subtitle', 'Receba primeiro as promoções exclusivas, lançamentos e dicas');
  const buttonText = getContent('button_text', 'Quero me inscrever');
  const badgeText = getContent('badge_text', 'Clube Exclusivo de Ciclistas');
  const emailPlaceholder = getContent('email_placeholder', 'Digite seu melhor e-mail');
  const privacyText = getContent('privacy_text', 'Concordo em receber comunicações por email');
  const privacyLink = getContent('privacy_link', '/privacidade');
  const confirmationText = getContent('confirmation_text', 'Sem spam, apenas BIKES!');
  const successMessage = getContent('success_message', 'Inscrição realizada com sucesso!');
  const errorMessage = getContent('error_message', 'Erro ao processar inscrição. Tente novamente.');
  const showBadge = getContent('show_badge', 'true') === 'true';
  const showTrustBadges = getContent('show_trust_badges', 'true') === 'true';
  const showPrivacyPolicy = getContent('show_privacy', 'true') === 'true';
  const subscribersCount = getContent('subscribers_count', '50k+');
  const satisfactionRate = getContent('satisfaction_rate', '98%');
  const spamRate = getContent('spam_rate', '0');
  const primaryColor = getContent('primary_color', '#6BA14A');

  return (
    <section className="relative bg-gradient-to-br from-muted/50 via-muted/30 to-background border-t py-20 overflow-hidden">
      {/* Enhanced Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5"></div>
      <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/5 rounded-full blur-2xl animate-pulse" style={{animationDelay: '2s'}}></div>
      
      <div className="relative z-10 max-w-4xl mx-auto px-6">
        <div className="grid grid-cols-1 gap-8 text-center">
          {/* Dynamic Badge */}
          {showBadge && (
            <div className="flex justify-center animate-fade-in">
              <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-6 py-3 hover:bg-primary/15 transition-all duration-300 hover:scale-105">
                <Gift className="w-5 h-5 text-primary animate-pulse" />
                <span className="font-medium text-primary">{badgeText}</span>
              </div>
            </div>
          )}
          
          {/* Enhanced Typography */}
          <div className="space-y-4 animate-fade-in" style={{animationDelay: '0.2s'}}>
            <h2 className="text-4xl lg:text-6xl font-bold text-foreground leading-tight tracking-tight">
              {title}
            </h2>
            <div className="max-w-2xl mx-auto space-y-3">
              <p className="text-lg lg:text-xl text-muted-foreground leading-relaxed">
                {subtitle}
              </p>
              <p className="font-semibold text-primary text-lg animate-pulse">
                {confirmationText}
              </p>
            </div>
          </div>
          
          {/* Enhanced Form Section */}
          <div className="max-w-md mx-auto space-y-6 animate-fade-in" style={{animationDelay: '0.4s'}}>
            {!isSubscribed ? (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Mail className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 transition-colors duration-200 ${
                      emailError ? 'text-destructive' : 'text-muted-foreground'
                    }`} />
                    <Input 
                      value={email}
                      onChange={(e) => handleEmailChange(e.target.value)}
                      placeholder={emailPlaceholder}
                      className={`h-12 pl-12 bg-background text-foreground placeholder:text-muted-foreground rounded-lg transition-all duration-300 focus:ring-2 focus:ring-primary/20 hover:border-primary/50 ${
                        emailError ? 'border-destructive focus:ring-destructive/20' : 'border-border'
                      }`}
                      disabled={isSubscribing}
                    />
                    {emailError && (
                      <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                        <AlertCircle className="w-5 h-5 text-destructive" />
                      </div>
                    )}
                  </div>
                  <Button 
                    onClick={handleSubscribe}
                    disabled={isSubscribing || !!emailError || !email}
                    className="h-12 px-6 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold rounded-lg transition-all duration-300 hover:shadow-lg hover:scale-105 disabled:hover:scale-100"
                  >
                    {isSubscribing ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                        Inscrevendo...
                      </div>
                    ) : (
                      buttonText
                    )}
                  </Button>
                </div>
                
                {emailError && (
                  <p className="text-sm text-destructive text-left animate-fade-in">{emailError}</p>
                )}
                
                {/* Dynamic Privacy Notice */}
                {showPrivacyPolicy && (
                  <div className="flex items-start gap-3 text-sm text-left">
                    <Checkbox 
                      id="privacy" 
                      checked={agreedToPolicy}
                      onCheckedChange={(checked) => setAgreedToPolicy(checked as boolean)}
                      className="border-border data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground mt-0.5" 
                    />
                    <label htmlFor="privacy" className="text-muted-foreground cursor-pointer hover:text-foreground transition-colors">
                      <div className="flex items-center gap-2 mb-1">
                        <Shield className="w-4 h-4 text-primary" />
                        <span className="font-medium text-foreground">Política de Privacidade</span>
                      </div>
                      {privacyText} e aceito a <a href={privacyLink} className="text-primary hover:underline">política de privacidade</a>
                    </label>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-primary/10 border border-primary/20 rounded-lg p-6 animate-scale-in">
                <div className="flex items-center justify-center gap-3 text-primary">
                  <Check className="w-6 h-6" />
                  <span className="font-semibold text-lg">{successMessage}</span>
                </div>
                <p className="text-muted-foreground mt-2">
                  Você receberá nossas novidades em breve.
                </p>
              </div>
            )}
          </div>
          
          {/* Dynamic Trust Badges */}
          {showTrustBadges && (
            <div className="flex items-center justify-center gap-8 pt-6 border-t border-border animate-fade-in" style={{animationDelay: '0.6s'}}>
              <div className="text-center hover:scale-105 transition-transform duration-200">
                <div className="font-bold text-2xl text-primary">{subscribersCount}</div>
                <div className="text-xs text-muted-foreground">Ciclistas inscritos</div>
              </div>
              <div className="text-center hover:scale-105 transition-transform duration-200">
                <div className="font-bold text-2xl text-primary">{satisfactionRate}</div>
                <div className="text-xs text-muted-foreground">Taxa de satisfação</div>
              </div>
              <div className="text-center hover:scale-105 transition-transform duration-200">
                <div className="font-bold text-2xl text-primary">{spamRate}</div>
                <div className="text-xs text-muted-foreground">Spam enviado</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Newsletter;