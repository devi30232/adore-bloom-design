import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnimatedHeartProps {
  className?: string;
  size?: number;
  delay?: number;
}

export const AnimatedHeart = ({ className, size = 24, delay = 0 }: AnimatedHeartProps) => {
  return (
    <Heart 
      size={size}
      className={cn(
        "text-primary floating-hearts",
        className
      )}
      style={{ animationDelay: `${delay}s` }}
      fill="currentColor"
    />
  );
};

export const SparkleEffect = ({ className, delay = 0 }: { className?: string; delay?: number }) => {
  return (
    <div 
      className={cn(
        "absolute w-2 h-2 bg-primary-glow rounded-full sparkle-effect",
        className
      )}
      style={{ animationDelay: `${delay}s` }}
    />
  );
};