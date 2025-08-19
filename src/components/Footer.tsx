import { Instagram, Youtube, Linkedin } from "lucide-react";
import Logo from "./Logo";

const Footer = () => {
  return (
    <footer className="bg-primary text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Logo and tagline */}
          <div className="lg:col-span-1">
            <Logo className="h-8 w-auto mb-4 text-white" />
            <p className="text-white/80 text-sm">
              Your next bike, one click away.
            </p>
          </div>

          {/* Buy */}
          <div>
            <h3 className="font-semibold mb-6">Buy</h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li><a href="#" className="hover:text-white transition-colors">Verification process</a></li>
              <li><a href="#" className="hover:text-white transition-colors">How we ship</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Services</a></li>
              <li><a href="#" className="hover:text-white transition-colors">FAQs</a></li>
            </ul>
          </div>

          {/* About us */}
          <div>
            <h3 className="font-semibold mb-6">About us</h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li><a href="#" className="hover:text-white transition-colors">Why us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Work with us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Magazine</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold mb-6">Support</h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li><a href="#" className="hover:text-white transition-colors">Contact us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Help hub</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Bike finder</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Size guide</a></li>
            </ul>
          </div>

          {/* Follow us */}
          <div>
            <h3 className="font-semibold mb-6">Follow us!</h3>
            <div className="flex space-x-4">
              <a href="#" className="text-white/80 hover:text-white transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-white/80 hover:text-white transition-colors">
                <Youtube className="h-5 w-5" />
              </a>
              <a href="#" className="text-white/80 hover:text-white transition-colors">
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom section */}
        <div className="border-t border-white/20 mt-12 pt-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Top brands */}
            <div>
              <h4 className="font-semibold mb-4">Top brands</h4>
              <div className="grid grid-cols-2 gap-2 text-sm text-white/80">
                <a href="#" className="hover:text-white transition-colors">Trek</a>
                <a href="#" className="hover:text-white transition-colors">Specialized</a>
                <a href="#" className="hover:text-white transition-colors">Cannondale</a>
                <a href="#" className="hover:text-white transition-colors">Giant</a>
                <a href="#" className="hover:text-white transition-colors">Scott</a>
                <a href="#" className="hover:text-white transition-colors">Pinarello</a>
              </div>
            </div>

            {/* Top categories */}
            <div>
              <h4 className="font-semibold mb-4">Top categories</h4>
              <div className="grid grid-cols-2 gap-2 text-sm text-white/80">
                <a href="#" className="hover:text-white transition-colors">Road</a>
                <a href="#" className="hover:text-white transition-colors">MTB</a>
                <a href="#" className="hover:text-white transition-colors">Gravel</a>
                <a href="#" className="hover:text-white transition-colors">E-Bike</a>
                <a href="#" className="hover:text-white transition-colors">Components</a>
                <a href="#" className="hover:text-white transition-colors">Accessories</a>
              </div>
            </div>

            {/* Shop by price */}
            <div>
              <h4 className="font-semibold mb-4">Shop by price</h4>
              <div className="grid grid-cols-2 gap-2 text-sm text-white/80">
                <a href="#" className="hover:text-white transition-colors">Budget Friendly</a>
                <a href="#" className="hover:text-white transition-colors">Mid Tier</a>
                <a href="#" className="hover:text-white transition-colors">High End</a>
                <a href="#" className="hover:text-white transition-colors">Premium</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;