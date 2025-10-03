import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { AnimatedHeart, SparkleEffect } from "@/components/ui/animated-heart";
import { Heart, Eye, EyeOff, Mail, Lock, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const { signIn } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    const { error } = await signIn(email, password);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Login successful!");
      navigate('/dashboard');
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`
        }
      });
      
      if (error) {
        toast.error('Failed to sign in with Google');
      }
    } catch (error) {
      toast.error('Failed to sign in with Google');
    }
  };

  const handleFacebookLogin = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'facebook',
        options: {
          redirectTo: `${window.location.origin}/dashboard`
        }
      });
      
      if (error) {
        toast.error('Failed to sign in with Facebook');
      }
    } catch (error) {
      toast.error('Failed to sign in with Facebook');
    }
  };

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <AnimatedHeart className="absolute top-16 left-16 text-primary/20" size={24} delay={0} />
        <AnimatedHeart className="absolute top-1/4 right-20 text-secondary/30" size={28} delay={1.5} />
        <AnimatedHeart className="absolute bottom-1/4 left-20 text-primary/25" size={32} delay={2} />
        
        <SparkleEffect className="top-20 left-1/3" delay={0.5} />
        <SparkleEffect className="top-1/3 right-1/4" delay={1.8} />
        <SparkleEffect className="bottom-1/3 left-1/4" delay={1.2} />
      </div>

      <Card className="w-full max-w-md bg-white/95 backdrop-blur-sm border-0 shadow-2xl relative">
        {/* Back button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/')}
          className="absolute top-4 left-4 text-muted-foreground hover:text-primary"
        >
          <ArrowLeft size={18} />
        </Button>

        <div className="p-8 pt-12">
          {/* Header with heart */}
          <div className="text-center mb-8">
            <div className="mb-4 flex justify-center">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center pulse-glow">
                <Heart size={32} className="text-white" fill="white" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-primary mb-2">Welcome Back!</h1>
            <p className="text-muted-foreground text-sm">
              Ready to find your perfect match?
            </p>
          </div>

          {/* Login form */}
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-foreground">
                Email or User Name
              </Label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 py-3 rounded-full border-primary/20 focus:border-primary focus:ring-primary"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium text-foreground">
                Password
              </Label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 py-3 rounded-full border-primary/20 focus:border-primary focus:ring-primary"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-primary"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="remember" 
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                />
                <Label 
                  htmlFor="remember" 
                  className="text-sm text-muted-foreground cursor-pointer"
                >
                  Remember me
                </Label>
              </div>
              <Button
                type="button"
                variant="link"
                className="text-sm text-primary hover:text-primary/80 p-0"
              >
                Forgot Password?
              </Button>
            </div>

            <Button
              type="submit"
              className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3 rounded-full transition-all duration-300 hover:scale-105"
            >
              Sign In
            </Button>

            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-4">Or login with</p>
              <div className="flex justify-center space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-12 h-12 rounded-full border-primary/20 hover:border-primary hover:bg-primary/10"
                  onClick={handleGoogleLogin}
                >
                  G
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-12 h-12 rounded-full border-primary/20 hover:border-primary hover:bg-primary/10"
                  onClick={handleFacebookLogin}
                >
                  F
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-12 h-12 rounded-full border-primary/20 hover:border-primary hover:bg-primary/10"
                  disabled
                  title="Coming Soon"
                >
                  A
                </Button>
              </div>
            </div>

            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                Don't have an account?{" "}
                <Button
                  type="button"
                  variant="link"
                  onClick={() => navigate('/signup')}
                  className="text-primary hover:text-primary/80 p-0 font-medium"
                >
                  Register Now
                </Button>
              </p>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
};

export default Login;