import { type Service } from "@shared/schema";
import { Separator } from "@/components/ui/separator";

interface QuoteSummaryProps {
  selectedServices: Service[];
  className?: string;
}

export function QuoteSummary({ selectedServices, className }: QuoteSummaryProps) {
  const subtotal = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const vatRate = 0.21;
  const vatAmount = subtotal * vatRate;
  const total = subtotal + vatAmount;

  return (
    <div className={`bg-card rounded-2xl border shadow-sm overflow-hidden ${className}`}>
      <div className="bg-primary/5 p-6 border-b border-primary/10">
        <h3 className="font-bold text-primary text-lg">Offerte Overzicht</h3>
      </div>
      
      <div className="p-6">
        {selectedServices.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm italic">
            Nog geen diensten geselecteerd
          </div>
        ) : (
          <ul className="space-y-3 mb-6">
            {selectedServices.map((service) => (
              <li key={service.id} className="flex justify-between text-sm group">
                <span className="text-foreground/80 group-hover:text-primary transition-colors">
                  {service.name}
                </span>
                <span className="font-medium">€{service.price},-</span>
              </li>
            ))}
          </ul>
        )}

        <Separator className="my-4" />

        <div className="space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Subtotaal (excl. BTW)</span>
            <span>€{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>BTW (21%)</span>
            <span>€{vatAmount.toFixed(2)}</span>
          </div>
          
          <div className="flex justify-between items-baseline pt-4 mt-2 border-t border-dashed">
            <span className="font-bold text-lg">Totaal</span>
            <span className="font-bold text-2xl text-primary">
              €{total.toFixed(2)}
            </span>
          </div>
          <p className="text-xs text-center text-muted-foreground mt-2">
            Inclusief BTW
          </p>
        </div>
      </div>
      
      <div className="bg-gray-50 px-6 py-4 border-t text-xs text-muted-foreground text-center">
        Prijzen onder voorbehoud van wijzigingen
      </div>
    </div>
  );
}
