import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { ArrowRight, ArrowLeft, Loader2, MapPin, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

import { useAddressLookup, useCreateRequest } from "@/hooks/use-requests";
import { AVAILABLE_SERVICES, type Service } from "@shared/schema";

import { StepIndicator } from "@/components/wizard/step-indicator";
import { ServiceCard } from "@/components/wizard/service-card";
import { QuoteSummary } from "@/components/wizard/quote-summary";
import { HousingTypeSelector } from "@/components/wizard/housing-type-selector";

// --- Validation Schemas ---
const addressSchema = z.object({
  postcode: z.string().min(6, "Ongeldige postcode").max(7).regex(/^[1-9][0-9]{3} ?(?!SA|SD|SS)[A-Z]{2}$/i, "Ongeldig formaat (bv. 1234AB)"),
  houseNumber: z.string().min(1, "Huisnummer verplicht"),
  houseLetter: z.string().optional(),
  addition: z.string().optional(),
  housingType: z.string().min(1, "Selecteer een woningtype"),
});

const contactSchema = z.object({
  firstName: z.string().min(2, "Voornaam verplicht"),
  lastName: z.string().min(2, "Achternaam verplicht"),
  email: z.string().email("Ongeldig e-mailadres"),
  phone: z.string().min(10, "Geldig telefoonnummer verplicht"),
  poNumber: z.string().optional(),
  invoiceAddressDifferent: z.boolean().default(false),
  invoiceStreet: z.string().optional(),
  invoiceNumber: z.string().optional(),
  invoicePostcode: z.string().optional(),
  invoiceCity: z.string().optional(),
  termsAccepted: z.literal(true, {
    errorMap: () => ({ message: "U moet akkoord gaan met de voorwaarden" }),
  }),
});

// --- Types ---
type AddressData = {
  street: string;
  number: string;
  postcode: string;
  city: string;
  year?: number;
  area?: number;
  usage?: string;
  type?: string;
};

export default function Wizard() {
  const [step, setStep] = useState(1);
  const [addressData, setAddressData] = useState<AddressData | null>(null);
  const [selectedServiceIds, setSelectedServiceIds] = useState<number[]>([]);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const lookupMutation = useAddressLookup();
  const createMutation = useCreateRequest();

  // Step 1 Form
  const addressForm = useForm<z.infer<typeof addressSchema>>({
    resolver: zodResolver(addressSchema),
    defaultValues: { postcode: "", houseNumber: "", houseLetter: "", addition: "", housingType: "" },
  });

  // Step 4 Form
  const contactForm = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    defaultValues: { invoiceAddressDifferent: false, termsAccepted: undefined },
  });

  // Handlers
  const onAddressSubmit = (data: z.infer<typeof addressSchema>) => {
    lookupMutation.mutate(
      { 
        postcode: data.postcode, 
        housenumber: data.houseNumber,
        houseletter: data.houseLetter,
        addition: data.addition 
      },
      {
        onSuccess: (result) => {
          setAddressData({
            ...result,
            type: data.housingType // Use the housing type selected in step 1
          });
          setStep(2);
        },
        onError: (err) => {
          toast({
            variant: "destructive",
            title: "Fout bij zoeken",
            description: err.message,
          });
        }
      }
    );
  };

  const onServiceToggle = (id: number) => {
    setSelectedServiceIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const onContactSubmit = (data: z.infer<typeof contactSchema>) => {
    if (!addressData) return;

    const selectedServices = AVAILABLE_SERVICES.filter(s => selectedServiceIds.includes(s.id));
    const subtotal = selectedServices.reduce((sum, s) => sum + s.price, 0);
    const vat = subtotal * 0.21;

    createMutation.mutate({
      postcode: addressData.postcode,
      houseNumber: addressData.number,
      houseLetter: addressForm.getValues("houseLetter"),
      houseNumberAddition: addressForm.getValues("addition"),
      addressData: addressData,
      selectedServices: selectedServices,
      quoteData: { subtotal, vat, total: subtotal + vat },
      contactData: data,
    }, {
      onSuccess: () => {
        setLocation("/success");
      },
      onError: (err) => {
        toast({
          variant: "destructive",
          title: "Aanvraag mislukt",
          description: err.message
        });
      }
    });
  };

  // Scroll to top on step change
  const nextStep = () => {
    setStep(prev => prev + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  
  const prevStep = () => {
    setStep(prev => prev - 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50 shadow-sm/50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img 
              src="https://labelmeesters.nl/wp-content/uploads/2026/01/logo-pdf-3.pdf-scaled.png" 
              alt="Labelmeesters Logo" 
              className="h-10 w-auto"
            />
          </div>
          <div className="text-xs font-medium text-muted-foreground hidden sm:block">
            Vraag binnen 2 minuten aan
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <StepIndicator currentStep={step} totalSteps={4} />

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="max-w-2xl mx-auto">
                <div className="text-center mb-10">
                  <h1 className="text-3xl md:text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary to-emerald-600">
                    Check uw woning
                  </h1>
                  <p className="text-muted-foreground text-lg">
                    Vul uw adres in om direct de mogelijkheden te zien
                  </p>
                </div>

                <Card className="p-6 md:p-8 shadow-xl shadow-black/5 border-muted">
                  <Form {...addressForm}>
                    <form onSubmit={addressForm.handleSubmit(onAddressSubmit)} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={addressForm.control}
                          name="postcode"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Postcode</FormLabel>
                              <FormControl>
                                <Input placeholder="1234AB" className="uppercase" maxLength={6} {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="grid grid-cols-3 gap-2">
                          <FormField
                            control={addressForm.control}
                            name="houseNumber"
                            render={({ field }) => (
                              <FormItem className="col-span-1">
                                <FormLabel>Huisnr.</FormLabel>
                                <FormControl>
                                  <Input type="number" placeholder="10" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={addressForm.control}
                            name="houseLetter"
                            render={({ field }) => (
                              <FormItem className="col-span-1">
                                <FormLabel>Letter</FormLabel>
                                <FormControl>
                                  <Input placeholder="A" maxLength={1} {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={addressForm.control}
                            name="addition"
                            render={({ field }) => (
                              <FormItem className="col-span-1">
                                <FormLabel>Toev.</FormLabel>
                                <FormControl>
                                  <Input placeholder="bis" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>

                      <FormField
                        control={addressForm.control}
                        name="housingType"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <HousingTypeSelector 
                                value={field.value} 
                                onChange={field.onChange} 
                                error={addressForm.formState.errors.housingType?.message}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <Button 
                        type="submit" 
                        size="lg" 
                        className="w-full text-lg h-14 shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
                        disabled={lookupMutation.isPending}
                      >
                        {lookupMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            Bezig met zoeken...
                          </>
                        ) : (
                          <>
                            <Search className="mr-2 h-5 w-5" /> Zoek Adres
                          </>
                        )}
                      </Button>
                    </form>
                  </Form>
                  
                  <div className="relative my-8">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-card px-2 text-muted-foreground">Of</span>
                    </div>
                  </div>

                  <Button variant="outline" className="w-full border-slate-900 text-slate-900 hover:bg-slate-900 hover:text-white transition-colors">
                    Ik ben een zakelijke klant
                  </Button>
                </Card>
              </div>
            </motion.div>
          )}

          {step === 2 && addressData && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-xl mx-auto"
            >
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold">Bevestig uw adres</h2>
              </div>

              <Card className="overflow-hidden border-2 border-primary/20 shadow-xl">
                <div className="bg-secondary/50 p-4 border-b border-primary/10 flex items-center justify-center">
                  <span className="text-xs font-bold text-primary tracking-wider uppercase">Geselecteerd Adres</span>
                </div>
                <div className="p-8 text-center space-y-4">
                  <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
                    <MapPin className="w-8 h-8" />
                  </div>
                  
                  <div>
                    <h3 className="text-2xl font-bold text-slate-900">
                      {addressData.street} {addressData.number}
                    </h3>
                    <p className="text-lg text-muted-foreground">
                      {addressData.postcode} {addressData.city}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t">
                    <div className="bg-slate-50 p-3 rounded-lg">
                      <span className="block text-xs text-muted-foreground mb-1">Bouwjaar</span>
                      <span className="font-semibold">{addressData.year || "-"}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-lg">
                      <span className="block text-xs text-muted-foreground mb-1">Oppervlakte</span>
                      <span className="font-semibold">{addressData.area ? `${addressData.area} m²` : "-"}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-lg">
                      <span className="block text-xs text-muted-foreground mb-1">Gebruiksfunctie</span>
                      <span className="font-semibold">{addressData.usage || "-"}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-lg">
                      <span className="block text-xs text-muted-foreground mb-1">Type woning</span>
                      <span className="font-semibold">{addressData.type || "-"}</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 flex gap-3">
                  <Button variant="outline" onClick={prevStep} className="flex-1">
                    Terug
                  </Button>
                  <Button onClick={nextStep} className="flex-1 shadow-md shadow-primary/20">
                    Dit is correct <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-6xl mx-auto"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <h2 className="text-2xl font-bold mb-6">Selecteer Diensten</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {AVAILABLE_SERVICES.map((service) => (
                      <ServiceCard
                        key={service.id}
                        service={service}
                        isSelected={selectedServiceIds.includes(service.id)}
                        onToggle={onServiceToggle}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                   <div className="sticky top-24">
                     {addressData && (
                       <div className="bg-slate-900 text-white p-4 rounded-xl mb-6 shadow-lg">
                         <div className="flex items-start gap-3">
                           <MapPin className="w-5 h-5 text-primary mt-0.5" />
                           <div>
                             <p className="font-bold">{addressData.street} {addressData.number}</p>
                             <p className="text-sm text-slate-300">{addressData.postcode} {addressData.city}</p>
                           </div>
                         </div>
                       </div>
                     )}
                     
                     <QuoteSummary 
                       selectedServices={AVAILABLE_SERVICES.filter(s => selectedServiceIds.includes(s.id))} 
                     />
                     
                     <div className="flex gap-3 mt-6">
                       <Button variant="outline" onClick={prevStep} className="flex-1">
                         Terug
                       </Button>
                       <Button 
                         onClick={nextStep} 
                         className="flex-[2] shadow-lg shadow-primary/20"
                         disabled={selectedServiceIds.length === 0}
                       >
                         Volgende Stap <ArrowRight className="ml-2 w-4 h-4" />
                       </Button>
                     </div>
                   </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-6xl mx-auto"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <h2 className="text-2xl font-bold mb-6">Uw Gegevens</h2>
                  
                  <Card className="p-6 md:p-8">
                    <Form {...contactForm}>
                      <form onSubmit={contactForm.handleSubmit(onContactSubmit)} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <FormField
                            control={contactForm.control}
                            name="firstName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Voornaam</FormLabel>
                                <FormControl><Input placeholder="Jan" {...field} /></FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={contactForm.control}
                            name="lastName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Achternaam</FormLabel>
                                <FormControl><Input placeholder="Jansen" {...field} /></FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <FormField
                            control={contactForm.control}
                            name="email"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>E-mailadres</FormLabel>
                                <FormControl><Input type="email" placeholder="jan@example.com" {...field} /></FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={contactForm.control}
                            name="phone"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Telefoonnummer</FormLabel>
                                <FormControl><Input placeholder="06 12345678" {...field} /></FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <FormField
                          control={contactForm.control}
                          name="poNumber"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Inkoopnummer (optioneel)</FormLabel>
                              <FormControl><Input placeholder="PO-2024-..." {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={contactForm.control}
                          name="invoiceAddressDifferent"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                              <FormControl>
                                <Checkbox
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                              <div className="space-y-1 leading-none">
                                <FormLabel>
                                  Factuuradres wijkt af van objectadres
                                </FormLabel>
                              </div>
                            </FormItem>
                          )}
                        />

                        {contactForm.watch("invoiceAddressDifferent") && (
                           <div className="bg-slate-50 p-4 rounded-lg space-y-4 border">
                             <h4 className="font-semibold text-sm">Factuuradres</h4>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                               <FormField control={contactForm.control} name="invoiceStreet" render={({ field }) => (<FormItem><FormLabel>Straat</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>)} />
                               <FormField control={contactForm.control} name="invoiceNumber" render={({ field }) => (<FormItem><FormLabel>Huisnummer</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>)} />
                               <FormField control={contactForm.control} name="invoicePostcode" render={({ field }) => (<FormItem><FormLabel>Postcode</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>)} />
                               <FormField control={contactForm.control} name="invoiceCity" render={({ field }) => (<FormItem><FormLabel>Stad</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>)} />
                             </div>
                           </div>
                        )}

                        <FormField
                          control={contactForm.control}
                          name="termsAccepted"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0 mt-6">
                              <FormControl>
                                <Checkbox
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                              <div className="space-y-1 leading-none">
                                <FormLabel className="font-normal text-muted-foreground">
                                  Ik ga akkoord met de <a href="#" className="underline text-primary">algemene voorwaarden</a> en het privacybeleid.
                                </FormLabel>
                                <FormMessage />
                              </div>
                            </FormItem>
                          )}
                        />
                        
                        <div className="hidden lg:block">
                           {/* Desktop button in column layout is handled below, this hidden block is just a placeholder if needed */}
                        </div>
                      </form>
                    </Form>
                  </Card>
                </div>

                <div className="space-y-6">
                  <div className="sticky top-24">
                     <QuoteSummary 
                       selectedServices={AVAILABLE_SERVICES.filter(s => selectedServiceIds.includes(s.id))} 
                     />
                     
                     <div className="flex flex-col gap-3 mt-6">
                       <Button 
                         onClick={contactForm.handleSubmit(onContactSubmit)} 
                         size="lg"
                         className="w-full text-lg h-14 shadow-xl shadow-primary/25"
                         disabled={createMutation.isPending}
                       >
                         {createMutation.isPending ? (
                           <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Verwerken...
                           </>
                         ) : (
                           "Definitief Aanvragen"
                         )}
                       </Button>
                       <Button variant="ghost" onClick={prevStep} className="w-full">
                         Terug naar diensten
                       </Button>
                     </div>
                   </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
