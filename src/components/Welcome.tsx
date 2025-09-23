import { useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AnimatedHeart, SparkleEffect } from "@/components/ui/animated-heart";
import { Heart, Sparkles, UserPlus, LogIn, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import admireLogo from "@/assets/admiree-logo.png";

const Welcome = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <AnimatedHeart className="absolute top-20 left-20 text-primary/30" size={32} delay={0} />
        <AnimatedHeart className="absolute top-32 right-32 text-secondary/40" size={28} delay={1} />
        <AnimatedHeart className="absolute bottom-32 left-32 text-primary/25" size={36} delay={2} />
        <AnimatedHeart className="absolute bottom-20 right-20 text-secondary/35" size={30} delay={0.5} />
        
        <SparkleEffect className="top-16 left-1/4" delay={0} />
        <SparkleEffect className="top-1/3 right-1/4" delay={1.5} />
        <SparkleEffect className="bottom-1/3 left-1/3" delay={0.8} />
        <SparkleEffect className="bottom-16 right-1/3" delay={2.2} />
      </div>

      <Card className="w-full max-w-md bg-white/95 backdrop-blur-sm border-0 shadow-2xl p-8 text-center relative">
        {/* Logo */}
        <div className="mb-6 flex justify-center">
          <img 
            src={admireLogo} 
            alt="ADMIREE Logo" 
            className="w-20 h-20 object-contain"
          />
        </div>

        {/* Welcome text */}
        <h1 className="text-4xl font-bold text-foreground mb-2">
          WELCOME
        </h1>
        <p className="text-muted-foreground mb-8 text-sm leading-relaxed">
          Where hearts connect with positive energy.
          <br />
          Find your perfect match and create beautiful connections.
        </p>

        {/* Heart icon with pulse effect */}
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center pulse-glow">
              <Heart size={40} className="text-white" fill="white" />
            </div>
            <div className="absolute -top-2 -right-2">
              <Sparkles size={16} className="text-primary-glow animate-pulse" />
            </div>
          </div>
        </div>

        {/* App name */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-primary mb-1">ADMIREE</h2>
          <p className="text-sm text-muted-foreground font-medium">POSITIVE PULSE</p>
        </div>

        {/* Action buttons */}
        <div className="space-y-3">
          <Button 
            onClick={() => navigate('/login')}
            className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3 rounded-full transition-all duration-300 hover:scale-105"
          >
            <LogIn size={18} className="mr-2" />
            LOGIN
          </Button>
          
          <Button 
            onClick={() => navigate('/signup')}
            variant="outline"
            className="w-full border-primary text-primary hover:bg-primary hover:text-white font-medium py-3 rounded-full transition-all duration-300 hover:scale-105"
          >
            <UserPlus size={18} className="mr-2" />
            SIGN UP
          </Button>
          
          <Button 
            variant="ghost"
            className="w-full text-muted-foreground hover:text-primary font-medium py-3 rounded-full transition-all duration-300"
          >
            <Settings size={18} className="mr-2" />
            CHANGE ACCOUNT
          </Button>
        </div>

        {/* Footer text */}
        <p className="text-xs text-muted-foreground mt-8 leading-relaxed">
          Connect with people who share your positive energy.
          <br />
          Start your journey to meaningful relationships today.
        </p>
      </Card>
    </div>
  );
};

export default Welcome;