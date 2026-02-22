import { cn } from "@/lib/utils";

type NutritionBarProps = {
  label: string;
  value: number;
  unit: string;
  icon: React.ElementType;
  color: string;
  max: number;
};

export const NutritionBar = ({ label, value, unit, icon: Icon, color, max }: NutritionBarProps) => (
  <div>
    <div className="flex justify-between text-xs font-black text-foreground mb-1">
      <span className="flex items-center gap-1"><Icon className="w-3.5 h-3.5"/> {label}</span>
      <span>{value}{unit}</span>
    </div>
    <div className="w-full bg-secondary rounded-full h-1.5">
        <div 
            className={cn("h-1.5 rounded-full transition-all duration-300 ease-in-out", color)} 
            style={{ width: `${Math.min(100, (value/max)*100)}%` }}
        ></div>
    </div>
  </div>
);
