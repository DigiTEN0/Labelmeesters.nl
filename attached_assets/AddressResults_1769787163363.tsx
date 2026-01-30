import { MapPin, Calendar, Maximize2, Building, Home, ArrowRight, Briefcase } from 'lucide-react';
import { AddressResult } from '@/types/address';

interface AddressResultsProps {
  result: AddressResult;
  onNextStep: () => void;
  onBusinessClick: () => void;
  onReset: () => void;
}

export function AddressResults({ result, onNextStep, onBusinessClick, onReset }: AddressResultsProps) {
  return (
    <div className="animate-slide-up space-y-6">
      {/* Results Box */}
      <div className="results-box">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <MapPin className="w-5 h-5 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Gevonden Adres</h3>
        </div>

        {/* Address Details Grid */}
        <div className="grid gap-4">
          {/* Full Address */}
          <div className="flex items-start gap-3 p-3 bg-background rounded-lg">
            <Home className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-sm text-muted-foreground">Volledig adres</p>
              <p className="font-medium">
                {result.straat} {result.huisnummer}
              </p>
              <p className="font-medium">
                {result.postcode} {result.plaats}
              </p>
            </div>
          </div>

          {/* Details Row */}
          <div className="grid grid-cols-2 gap-3">
            {/* Bouwjaar */}
            {result.bouwjaar && (
              <div className="flex items-start gap-3 p-3 bg-background rounded-lg">
                <Calendar className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm text-muted-foreground">Bouwjaar</p>
                  <p className="font-medium">{result.bouwjaar}</p>
                </div>
              </div>
            )}

            {/* Oppervlakte */}
            {result.oppervlakte && (
              <div className="flex items-start gap-3 p-3 bg-background rounded-lg">
                <Maximize2 className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm text-muted-foreground">Oppervlakte</p>
                  <p className="font-medium">{result.oppervlakte} m²</p>
                </div>
              </div>
            )}
          </div>

          {/* Usage and Type Row */}
          <div className="grid grid-cols-2 gap-3">
            {/* Gebruiksfunctie */}
            <div className="flex items-start gap-3 p-3 bg-background rounded-lg">
              <Building className="w-5 h-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-sm text-muted-foreground">Gebruiksfunctie</p>
                <p className="font-medium">{result.gebruiksfunctie}</p>
              </div>
            </div>

            {/* Woning Type */}
            <div className="flex items-start gap-3 p-3 bg-background rounded-lg">
              <Home className="w-5 h-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-sm text-muted-foreground">Type woning</p>
                <p className="font-medium">{result.woningType}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <button onClick={onNextStep} className="btn-primary w-full text-lg py-4">
          Volgende Stap
          <ArrowRight className="w-5 h-5" />
        </button>

        <button onClick={onBusinessClick} className="btn-outline w-full">
          <Briefcase className="w-5 h-5" />
          Ik ben zakelijke klant
        </button>

        <button 
          onClick={onReset}
          className="btn-secondary w-full"
        >
          Ander adres zoeken
        </button>
      </div>
    </div>
  );
}
