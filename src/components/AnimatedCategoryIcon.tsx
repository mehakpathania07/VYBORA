import { motion } from 'motion/react';
import {
  Armchair,
  BookOpen,
  Briefcase,
  Building2,
  Car,
  Compass,
  Laptop,
  Shirt,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import type { CategorySlug } from '../types/marketplace';

interface AnimatedCategoryIconProps {
  slug: CategorySlug;
  isHovered?: boolean;
  className?: string;
}

export function AnimatedCategoryIcon({
  slug,
  isHovered = false,
  className = 'h-6 w-6',
}: AnimatedCategoryIconProps) {
  const Icon = (() => {
    switch (slug) {
      case 'electronics':
        return Laptop;
      case 'mobiles':
        return Smartphone;
      case 'vehicles':
        return Car;
      case 'fashion':
        return Shirt;
      case 'home-furniture':
        return Armchair;
      case 'property':
        return Building2;
      case 'services':
        return Briefcase;
      case 'books-education':
        return BookOpen;
      case 'sports-hobbies':
        return Compass;
      case 'others':
      default:
        return Sparkles;
    }
  })();

  return (
    <motion.div
      animate={
        isHovered
          ? { scale: 1.15, rotate: slug === 'vehicles' ? -6 : 6 }
          : { scale: 1, rotate: 0 }
      }
      transition={{ type: 'spring', stiffness: 420, damping: 22 }}
      className="inline-flex items-center justify-center"
    >
      <Icon className={className} strokeWidth={1.85} />
    </motion.div>
  );
}
