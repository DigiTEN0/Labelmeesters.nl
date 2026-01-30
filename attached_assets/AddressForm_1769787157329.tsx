import { useState, ChangeEvent, FormEvent } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { HousingTypeSelector } from './HousingTypeSelector';
import { AddressFormData, HousingType } from '@/types/address';

interface AddressFormProps {
  onSubmit: (data: AddressFormData) => void;
  isLoading: boolean;
}

export function AddressForm({ onSubmit, isLoading }: AddressFormProps) {
  const [formData, setFormData] = useState<AddressFormData>({
    postcode: '',
    huisnummer: '',
    huisletter: '',
    toevoeging: '',
    woningType: null,
  });

  const [errors, setErrors] = useState<Partial<Record<keyof AddressFormData, string>>>({});

  const handlePostcodeChange = (e: ChangeEvent<HTMLInputElement>) => {
    // Auto uppercase and limit to 6 chars (no spaces)
    const value = e.target.value.replace(/\s/g, '').toUpperCase().slice(0, 6);
    setFormData(prev => ({ ...prev, postcode: value }));
    if (errors.postcode) setErrors(prev => ({ ...prev, postcode: undefined }));
  };

  const handleInputChange = (field: keyof AddressFormData) => (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const handleHousingTypeChange = (type: HousingType) => {
    setFormData(prev => ({ ...prev, woningType: type }));
    if (errors.woningType) setErrors(prev => ({ ...prev, woningType: undefined }));
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof AddressFormData, string>> = {};

    // Postcode validation (Dutch format: 1234AB)
    const postcodeRegex = /^[1-9][0-9]{3}[A-Z]{2}$/;
    if (!formData.postcode) {
      newErrors.postcode = 'Postcode is verplicht';
    } else if (!postcodeRegex.test(formData.postcode)) {
      newErrors.postcode = 'Ongeldige postcode (bijv. 1234AB)';
    }

    // Huisnummer validation
    if (!formData.huisnummer) {
      newErrors.huisnummer = 'Huisnummer is verplicht';
    } else if (isNaN(parseInt(formData.huisnummer))) {
      newErrors.huisnummer = 'Ongeldig huisnummer';
    }

    // Woning type validation
    if (!formData.woningType) {
      newErrors.woningType = 'Selecteer een type woning';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Postcode and Huisnummer Row */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="postcode" className="block text-sm font-medium mb-2">
            Postcode <span className="text-destructive">*</span>
          </label>
          <input
            id="postcode"
            type="text"
            placeholder="1234AB"
            value={formData.postcode}
            onChange={handlePostcodeChange}
            className="input-field"
            maxLength={6}
          />
          {errors.postcode && (
            <p className="text-destructive text-sm mt-1">{errors.postcode}</p>
          )}
        </div>

        <div>
          <label htmlFor="huisnummer" className="block text-sm font-medium mb-2">
            Huisnummer <span className="text-destructive">*</span>
          </label>
          <input
            id="huisnummer"
            type="text"
            placeholder="12"
            value={formData.huisnummer}
            onChange={handleInputChange('huisnummer')}
            className="input-field"
          />
          {errors.huisnummer && (
            <p className="text-destructive text-sm mt-1">{errors.huisnummer}</p>
          )}
        </div>
      </div>

      {/* Huisletter and Toevoeging Row */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="huisletter" className="block text-sm font-medium mb-2">
            Huisletter <span className="text-muted-foreground">(optioneel)</span>
          </label>
          <input
            id="huisletter"
            type="text"
            placeholder="A"
            value={formData.huisletter}
            onChange={handleInputChange('huisletter')}
            className="input-field"
            maxLength={1}
          />
        </div>

        <div>
          <label htmlFor="toevoeging" className="block text-sm font-medium mb-2">
            Toevoeging <span className="text-muted-foreground">(optioneel)</span>
          </label>
          <input
            id="toevoeging"
            type="text"
            placeholder="bis"
            value={formData.toevoeging}
            onChange={handleInputChange('toevoeging')}
            className="input-field"
          />
        </div>
      </div>

      {/* Housing Type Selection */}
      <div>
        <label className="block text-sm font-medium mb-3">
          Type woning <span className="text-destructive">*</span>
        </label>
        <HousingTypeSelector
          selected={formData.woningType}
          onChange={handleHousingTypeChange}
        />
        {errors.woningType && (
          <p className="text-destructive text-sm mt-2">{errors.woningType}</p>
        )}
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading}
        className="btn-primary w-full text-lg py-4"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Adres zoeken...
          </>
        ) : (
          <>
            <Search className="w-5 h-5" />
            Zoek Adres
          </>
        )}
      </button>
    </form>
  );
}
