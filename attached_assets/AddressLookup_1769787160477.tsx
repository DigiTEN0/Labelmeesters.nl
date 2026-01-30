import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { AddressForm } from './AddressForm';
import { AddressResults } from './AddressResults';
import { AddressFormData, AddressResult } from '@/types/address';
import { lookupAddress, formatHousingType } from '@/lib/api';

interface AddressLookupProps {
  nextStepUrl?: string;
  businessUrl?: string;
}

export function AddressLookup({ 
  nextStepUrl = '#next-step', 
  businessUrl = '#business' 
}: AddressLookupProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AddressResult | null>(null);

  const handleSubmit = async (data: AddressFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const addressResult = await lookupAddress(
        data.postcode,
        data.huisnummer,
        data.huisletter,
        data.toevoeging,
        data.woningType ? formatHousingType(data.woningType) : undefined
      );
      setResult(addressResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Er is een fout opgetreden bij het ophalen van het adres.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNextStep = () => {
    if (nextStepUrl.startsWith('http')) {
      window.location.href = nextStepUrl;
    } else {
      console.log('Navigating to next step:', nextStepUrl);
      // In a real app, you might use React Router here
      alert('Volgende stap: ' + nextStepUrl);
    }
  };

  const handleBusinessClick = () => {
    if (businessUrl.startsWith('http')) {
      window.location.href = businessUrl;
    } else {
      console.log('Navigating to business page:', businessUrl);
      alert('Zakelijke klant: ' + businessUrl);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="w-full max-w-lg mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
          Vind uw adres
        </h1>
        <p className="text-muted-foreground">
          Voer uw postcode en huisnummer in om adresgegevens op te halen
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-3 animate-fade-in">
          <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-destructive">Fout bij ophalen adres</p>
            <p className="text-sm text-destructive/80">{error}</p>
          </div>
        </div>
      )}

      {/* Content */}
      {result ? (
        <AddressResults
          result={result}
          onNextStep={handleNextStep}
          onBusinessClick={handleBusinessClick}
          onReset={handleReset}
        />
      ) : (
        <AddressForm onSubmit={handleSubmit} isLoading={isLoading} />
      )}
    </div>
  );
}
