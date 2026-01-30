import { Check } from "lucide-react";
import { type Service } from "@shared/schema";
import { cn } from "@/lib/utils";

interface ServiceCardProps {
  service: Service;
  isSelected: boolean;
  onToggle: (id: number) => void;
}

export function ServiceCard({ service, isSelected, onToggle }: ServiceCardProps) {
  return (
    <div
      onClick={() => onToggle(service.id)}
      className={cn(
        "relative flex flex-col p-6 rounded-2xl border-2 cursor-pointer transition-all duration-200 ease-out h-full group",
        isSelected
          ? "border-primary bg-secondary/30 shadow-md shadow-primary/5"
          : "border-border bg-card hover:border-primary/50 hover:shadow-lg hover:-translate-y-1"
      )}
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className={cn(
          "font-bold text-lg leading-tight pr-8",
          isSelected ? "text-primary" : "text-foreground"
        )}>
          {service.name}
        </h3>
        <div className={cn(
          "flex items-center justify-center w-6 h-6 rounded-full border transition-colors",
          isSelected
            ? "bg-primary border-primary text-white"
            : "border-muted-foreground/30 bg-transparent group-hover:border-primary"
        )}>
          {isSelected && <Check className="w-4 h-4" />}
        </div>
      </div>

      <p className="text-sm text-muted-foreground mb-6 flex-grow">
        {service.description}
      </p>

      <div className="mt-auto flex items-end justify-between border-t border-border/50 pt-4">
        <div>
          <span className="block text-xs text-muted-foreground mb-0.5">Prijs (excl.)</span>
          <span className="text-xl font-bold text-primary">€{service.price},-</span>
        </div>
        {service.size && (
          <span className="px-2 py-1 rounded-md bg-white border border-border text-xs font-medium text-muted-foreground">
            Tot {service.size}
          </span>
        )}
      </div>
    </div>
  );
}
