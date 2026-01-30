import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const requests = pgTable("requests", {
  id: serial("id").primaryKey(),
  // Address Input
  postcode: text("postcode").notNull(),
  houseNumber: text("house_number").notNull(),
  houseLetter: text("house_letter"),
  houseNumberAddition: text("house_number_addition"),
  
  // Enriched Address Data (from API)
  addressData: jsonb("address_data").notNull(), // Stores street, city, year, area, usage function
  
  // Selected Services
  selectedServices: jsonb("selected_services").notNull(), // Array of selected service objects
  
  // Quote Data
  quoteData: jsonb("quote_data").notNull(), // { subtotal, vat, total }
  
  // Contact Data
  contactData: jsonb("contact_data").notNull(), // { firstName, lastName, email, phone, ... }
  
  // Meta
  status: text("status").notNull().default("Nieuw"), // Nieuw, In behandeling, Afgerond
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertRequestSchema = createInsertSchema(requests).omit({ 
  id: true, 
  createdAt: true,
  status: true 
});

export type Request = typeof requests.$inferSelect;
export type InsertRequest = z.infer<typeof insertRequestSchema>;

// Service Type Definition
export interface Service {
  id: number;
  name: string;
  description: string;
  price: number;
  size?: string; // e.g., "70m²"
}

// Fixed Services List (shared between frontend/backend)
export const AVAILABLE_SERVICES: Service[] = [
  { id: 1, name: "Energielabel", description: "Officieel energielabel voor verkoop, verhuur of oplevering", price: 250, size: "70m²" },
  { id: 2, name: "Puntentelling (los)", description: "WWS-puntentelling inclusief BBMI rapportage", price: 220, size: "70m²" },
  { id: 3, name: "NEN 2580 Meetrapport", description: "Oppervlakte-meting volgens NEN 2580, incl. 2D/3D plattegronden", price: 200, size: "70m²" },
  { id: 4, name: "Energielabel + Puntentelling", description: "Energielabel gecombineerd met volledige WWS-puntentelling", price: 400, size: "70m²" },
  { id: 5, name: "BBMI Meetrapport", description: "BBMI-meting incl. 2D/3D plattegronden voor labels en WWS", price: 200, size: "70m²" },
  { id: 6, name: "WWS Advies", description: "Energielabel, BBMI en WWS-puntentelling met adviesrapport", price: 600, size: "70m²" },
  { id: 7, name: "WWSO Advies", description: "WWS-puntentelling per kamer incl. energielabel en adviesrapport", price: 600, size: "70m²" },
  { id: 8, name: "Verduurzamingsadvies", description: "Energielabel met maatwerkadvies richting Label A", price: 600, size: "70m²" },
];
