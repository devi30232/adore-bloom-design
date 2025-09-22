import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { AnimatedHeart, SparkleEffect } from "@/components/ui/animated-heart";
import { Heart, Eye, EyeOff, Mail, Lock, User, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from '@/hooks/useAuth';

const Signup = () => {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    agreeTerms: false
  });

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.fullName || !formData.email || !formData.password || !formData.confirmPassword) {
      toast.error("Please fill in all fields");
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords don't match");
      return;
    }
    
    if (!formData.agreeTerms) {
      toast.error("Please agree to the terms and conditions");
      return;
    }

    const { error } = await signUp(formData.email, formData.password, formData.fullName);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Account created successfully! Please check your email.");
      navigate('/dashboard');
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
            <h1 className="text-2xl font-bold text-primary mb-2">Join ADMIREE!</h1>
            <p className="text-muted-foreground text-sm">
              Start your journey to meaningful connections
            </p>
          </div>

          {/* Signup form */}
          <form onSubmit={handleSignup} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-sm font-medium text-foreground">
                Full Name
              </Label>
              <div className="relative">
                <User size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  className="pl-10 py-3 rounded-full border-primary/20 focus:border-primary focus:ring-primary"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-foreground">
                Email Address
              </Label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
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
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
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

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-sm font-medium text-foreground">
                Confirm Password
              </Label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  className="pl-10 pr-10 py-3 rounded-full border-primary/20 focus:border-primary focus:ring-primary"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-primary"
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </Button>
              </div>
            </div>

            <div className="flex items-start space-x-2">
              <Checkbox 
                id="terms" 
                checked={formData.agreeTerms}
                onCheckedChange={(checked) => handleInputChange('agreeTerms', checked as boolean)}
                className="mt-1"
              />
              <Label 
                htmlFor="terms" 
                className="text-sm text-muted-foreground cursor-pointer leading-relaxed"
              >
                I agree to the{" "}
                <Button
                  type="button"
                  variant="link"
                  className="text-primary hover:text-primary/80 p-0 h-auto text-sm"
                >
                  Terms of Service
                </Button>
                {" "}and{" "}
                <Button
                  type="button"
                  variant="link"
                  className="text-primary hover:text-primary/80 p-0 h-auto text-sm"
                >
                  Privacy Policy
                </Button>
              </Label>
            </div>

            <Button
              type="submit"
              className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3 rounded-full transition-all duration-300 hover:scale-105"
            >
              Create Account
            </Button>

            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-4">Or sign up with</p>
              <div className="flex justify-center space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-12 h-12 rounded-full border-primary/20 hover:border-primary hover:bg-primary/10"
                >
                  G
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-12 h-12 rounded-full border-primary/20 hover:border-primary hover:bg-primary/10"
                >
                  F
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-12 h-12 rounded-full border-primary/20 hover:border-primary hover:bg-primary/10"
                >
                  A
                </Button>
              </div>
            </div>

            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                Already have an account?{" "}
                <Button
                  type="button"
                  variant="link"
                  onClick={() => navigate('/login')}
                  className="text-primary hover:text-primary/80 p-0 font-medium"
                >
                  Sign In
                </Button>
              </p>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
};

export default Signup;