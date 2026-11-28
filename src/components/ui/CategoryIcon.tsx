import {
  Briefcase,
  Car,
  Clapperboard,
  Coins,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  PiggyBank,
  Receipt,
  ShoppingBag,
  TrendingUp,
  Utensils,
  Wallet,
} from 'lucide-react';
import { getCategoryColor } from '../../utils/finance';

interface CategoryIconProps {
  category: string;
  size?: number;
  className?: string;
}

export function CategoryIcon({ category, size = 16, className = '' }: CategoryIconProps) {
  const color = getCategoryColor(category);

  const getIcon = () => {
    switch (category) {
      case 'Food':
        return <Utensils size={size} />;
      case 'Shopping':
        return <ShoppingBag size={size} />;
      case 'Transport':
      case 'Transportation':
        return <Car size={size} />;
      case 'Rent':
        return <Home size={size} />;
      case 'Education':
        return <GraduationCap size={size} />;
      case 'Entertainment':
        return <Clapperboard size={size} />;
      case 'Health':
      case 'Healthcare':
        return <HeartPulse size={size} />;
      case 'Bills':
        return <Receipt size={size} />;
      case 'Savings':
        return <PiggyBank size={size} />;
      case 'Salary':
        return <Briefcase size={size} />;
      case 'Freelance':
        return <Laptop size={size} />;
      case 'Investments':
      case 'Dividends':
        return <TrendingUp size={size} />;
      case 'Bonus':
        return <Coins size={size} />;
      default:
        return <Wallet size={size} />;
    }
  };

  return (
    <span
      className={`inline-flex items-center justify-center rounded-lg shrink-0 ${className}`}
      style={{
        backgroundColor: `${color}1A`,
        color,
      }}
      aria-hidden="true"
    >
      {getIcon()}
    </span>
  );
}
