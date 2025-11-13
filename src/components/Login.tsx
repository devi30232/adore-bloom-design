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
import { useAuth } from "@/hooks/useAuth";

const Login = () => {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      const result = await signIn(email, password);

      // ✅ Always handle undefined safely
      if (!result) {
        toast.error("Unexpected error occurred. Please try again.");
        return;
      }

      if (result.error) {
        toast.error(result.error);
      } else if (result.success) {
        toast.success("Login successful!");
        navigate("/dashboard");
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } catch (err) {
      toast.error("Failed to login. Please check your connection or credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative hearts and sparkles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <AnimatedHeart className="absolute top-16 left-16 text-primary/20" size={24} delay={0} />
        <AnimatedHeart className="absolute top-1/4 right-20 text-secondary/30" size={28} delay={1.5} />
        <AnimatedHeart className="absolute bottom-1/4 left-20 text-primary/25" size={32} delay={2} />
        <SparkleEffect className="top-20 left-1/3" delay={0.5} />
        <SparkleEffect className="top-1/3 right-1/4" delay={1.8} />
        <SparkleEffect className="bottom-1/3 left-1/4" delay={1.2} />
      </div>

      <Card className="w-full max-w-md bg-white/95 backdrop-blur-sm border-0 shadow-2xl relative">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/")}
          className="absolute top-4 left-4 text-muted-foreground hover:text-primary"
        >
          <ArrowLeft size={18} />
        </Button>

        <div className="p-8 pt-12">
          <div className="text-center mb-8">
            <div className="mb-4 flex justify-center">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center pulse-glow">
                <Heart size={32} className="text-white" fill="white" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-primary mb-2">Welcome Back!</h1>
            <p className="text-muted-foreground text-sm">Ready to share your mood again?</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Label>Email</Label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 rounded-full"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Password</Label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 rounded-full"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox checked={rememberMe} onCheckedChange={(v) => setRememberMe(v as boolean)} />
                <Label className="text-sm text-muted-foreground cursor-pointer">Remember me</Label>
              </div>
              <Button variant="link" className="text-sm text-primary">
                Forgot Password?
              </Button>
            </div>

            <Button type="submit" className="w-full bg-primary text-white py-3 rounded-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>

            <p className="text-center text-sm mt-2">
              Don’t have an account?{" "}
              <Button variant="link" onClick={() => navigate("/signup")} className="text-primary font-medium">
                Register Now
              </Button>
            </p>
          </form>
        </div>
      </Card>
    </div>
  );
};

export default Login;
