import {
  Car,
  Home,
  Briefcase,
  Wrench,
  Heart,
  Scale,
  Shield,
  DollarSign,
  GraduationCap,
  Sparkles,
  UtensilsCrossed,
  ShoppingBag,
  Music,
  Plane,
  Users,
  FileText,
  Building2,
  LucideIcon,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  Car,
  Home,
  Briefcase,
  Wrench,
  Heart,
  Scale,
  Shield,
  DollarSign,
  GraduationCap,
  Sparkles,
  UtensilsCrossed,
  ShoppingBag,
  Music,
  Plane,
  Users,
  FileText,
  Building2,
};

interface CategoryIconProps {
  icon?: string | null;
  className?: string;
}

export default function CategoryIcon({ icon, className = "h-6 w-6" }: CategoryIconProps) {
  const IconComponent = icon && iconMap[icon] ? iconMap[icon] : Building2;
  return <IconComponent className={className} />;
}
