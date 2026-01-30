import { useMutation } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

// Type for the address lookup response matching the Zod schema in routes
type AddressLookupResponse = z.infer<typeof api.address.lookup.responses[200]>;
type AddressLookupParams = z.infer<typeof api.address.lookup.input>;

export function useAddressLookup() {
  return useMutation({
    mutationFn: async (params: AddressLookupParams) => {
      // Build query string manually since it's a GET request
      const searchParams = new URLSearchParams();
      searchParams.append("postcode", params.postcode);
      searchParams.append("housenumber", params.housenumber);
      if (params.houseletter) searchParams.append("houseletter", params.houseletter);
      if (params.addition) searchParams.append("addition", params.addition);

      const url = `${api.address.lookup.path}?${searchParams.toString()}`;
      
      const res = await fetch(url);
      
      if (!res.ok) {
        if (res.status === 404) throw new Error("Adres niet gevonden. Controleer uw invoer.");
        if (res.status === 400) throw new Error("Ongeldige invoer.");
        throw new Error("Er ging iets mis bij het ophalen van het adres.");
      }
      
      return api.address.lookup.responses[200].parse(await res.json());
    },
  });
}

type CreateRequestInput = z.infer<typeof api.requests.create.input>;

export function useCreateRequest() {
  return useMutation({
    mutationFn: async (data: CreateRequestInput) => {
      const res = await fetch(api.requests.create.path, {
        method: api.requests.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Kon aanvraag niet versturen");
      }

      return api.requests.create.responses[201].parse(await res.json());
    },
  });
}
