import { Building2, Home, Hotel, Warehouse, Building, Castle } from "lucide-react";
import { cn } from "@/lib/utils";

const HOUSING_TYPES = [
  { id: "studio", label: "Studio", icon: Hotel },
  { id: "appartement", label: "Appartement", icon: Building2 },
  { id: "eengezins", label: "Eengezinswoning", icon: Home },
  { id: "vrijstaand", label: "Vrijstaand", icon: Castle },
  { id: "nieuwbouw", label: "Nieuwbouw", icon: Building },
  { id: "bedrijf", label: "Bedrijfspand", icon: Warehouse },
];

interface HousingTypeSelectorProps {
  value?: string;
  onChange: (value: string) => void;
  error?: string;
}

export function HousingTypeSelector({ value, onChange, error }: HousingTypeSelectorProps) {
  return (
    <div className="space-y-3">
      <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
        Type Woning <span className="text-destructive">*</span>
      </label>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {HOUSING_TYPES.map((type) => {
          const Icon = type.icon;
          const isSelected = value === type.id;
          
          return (
            <button
              key={type.id}
              type="button"
              onClick={() => onChange(type.id)}
              className={cn(
                "flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 h-24",
                isSelected
                  ? "border-primary bg-secondary/50 text-primary shadow-inner"
                  : "border-border bg-white text-muted-foreground hover:border-primary/50 hover:text-primary hover:bg-slate-50"
              )}
            >
              <Icon className="w-6 h-6" />
              <span className="text-xs font-semibold">{type.label}</span>
            </button>
          );
        })}
      </div>
      {error && (
        <p className="text-sm font-medium text-destructive">{error}</p>
      )}
    </div>
  );
}
