import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

const Newsletter = () => {
  return (
    <section className="bg-gradient-to-r from-primary to-bike-blue text-white py-20">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-4xl font-bold mb-4">Join the Club</h2>
        <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
          Exclusive offers, news and content feeding your passion. No spam, just BIKES!
        </p>
        
        <div className="max-w-md mx-auto">
          <div className="flex gap-2 mb-4">
            <Input 
              placeholder="Email"
              className="bg-white/10 border-white/20 text-white placeholder:text-white/70"
            />
            <Button className="bg-white text-primary hover:bg-white/90">
              Subscribe
            </Button>
          </div>
          
          <div className="flex items-center justify-center space-x-2 text-sm">
            <Checkbox id="privacy" className="border-white/30" />
            <label htmlFor="privacy" className="opacity-90">
              I agree to receiving marketing emails and special deals according to the Privacy Policy
            </label>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;