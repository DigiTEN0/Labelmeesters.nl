import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { log } from "./index";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Address Lookup Proxy
  app.get(api.address.lookup.path, async (req, res) => {
    try {
      const { postcode, housenumber, houseletter, addition } = req.query;
      
      const cleanPostcode = String(postcode).replace(/\s/g, '').toUpperCase();
      const num = String(housenumber);
      
      // 1. Use PDOK Locatieserver to find address and IDs
      const searchParams = new URLSearchParams({
        fq: `type:adres AND postcode:${cleanPostcode} AND huisnummer:${num}`,
        rows: '1',
        fl: '*'
      });
      
      if (houseletter) {
        searchParams.set('fq', searchParams.get('fq') + ` AND huisletter:${houseletter}`);
      }
      if (addition) {
        searchParams.set('fq', searchParams.get('fq') + ` AND huisnummertoevoeging:${addition}`);
      }

      const searchUrl = `https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?${searchParams.toString()}`;
      log(`Fetching from Locatieserver: ${searchUrl}`);
      const searchRes = await fetch(searchUrl);
      const searchData = await searchRes.json();

      if (!searchData.response?.docs?.length) {
        return res.status(404).json({ message: "Adres niet gevonden" });
      }

      const doc = searchData.response.docs[0];
      const vboId = doc.adresseerbaarobject_id;
      
      let street = doc.openbareruimtenaam || doc.straatnaam;
      let city = doc.woonplaatsnaam;
      let postcodeDisplay = doc.postcode;
      let number = String(doc.huisnummer);
      
      let area = doc.oppervlakte;
      let usage = doc.gebruiksdoel;
      let year = doc.bouwjaar;
      let type = doc.woningtype;
      let pandId = null;

      // 2. Fetch Verblijfsobject for area, usage and Pand ID
      if (vboId) {
        try {
          const vboUrl = `https://api.pdok.nl/kadaster/bag/ogc/v2/collections/verblijfsobject/items?identificatie=${vboId}&limit=1&f=json`;
          log(`Fetching VBO: ${vboUrl}`);
          const vboRes = await fetch(vboUrl);
          if (vboRes.ok) {
            const vboData = await vboRes.json();
            if (vboData.features?.[0]) {
              const props = vboData.features[0].properties;
              log(`VBO Props: ${JSON.stringify(props)}`);
              area = props.oppervlakte || area;
              usage = props.gebruiksdoel || usage;
              
              // PDOK BAG OGC v2 often uses these property names
              if (Array.isArray(props.pandIdentificatie) && props.pandIdentificatie.length > 0) {
                pandId = props.pandIdentificatie[0];
              } else if (Array.isArray(props.pandIdentificaties) && props.pandIdentificaties.length > 0) {
                pandId = props.pandIdentificaties[0];
              } else if (props.pand_identificatie) {
                pandId = props.pand_identificatie;
              } else if (Array.isArray(props['pand.href']) && props['pand.href'].length > 0) {
                // Extract ID from href: .../pand/items/ID
                const href = props['pand.href'][0];
                const parts = href.split('/');
                pandId = parts[parts.length - 1].split('?')[0];
              }
            }
          }
        } catch (e: any) {
          log(`VBO Error: ${e.message}`);
        }
      }

      // 3. Fallback: If no pandId, try searching pand collection by verblijfsobjectIdentificatie
      if (!pandId && vboId) {
        try {
          const pandSearchUrl = `https://api.pdok.nl/kadaster/bag/ogc/v2/collections/pand/items?verblijfsobjectIdentificatie=${vboId}&limit=1&f=json`;
          log(`Fallback Pand Search: ${pandSearchUrl}`);
          const pRes = await fetch(pandSearchUrl);
          if (pRes.ok) {
            const pData = await pRes.json();
            if (pData.features?.[0]) {
              pandId = pData.features[0].properties.identificatie;
              year = pData.features[0].properties.oorspronkelijkBouwjaar || pData.features[0].properties.bouwjaar || year;
            }
          }
        } catch (e: any) {
          log(`Pand Fallback Error: ${e.message}`);
        }
      }

      // 4. Fetch Pand for definitive Bouwjaar if we found a pandId
      if (pandId) {
        try {
          const pandUrl = `https://api.pdok.nl/kadaster/bag/ogc/v2/collections/pand/items/${pandId}?f=json`;
          log(`Fetching Pand: ${pandUrl}`);
          const pandRes = await fetch(pandUrl);
          if (pandRes.ok) {
            const pandData = await pandRes.json();
            if (pandData.properties) {
              year = pandData.properties.oorspronkelijkBouwjaar || pandData.properties.bouwjaar || year;
            }
          } else {
            // Try query param fallback for direct ID
            const pandQueryUrl = `https://api.pdok.nl/kadaster/bag/ogc/v2/collections/pand/items?identificatie=${pandId}&limit=1&f=json`;
            const qRes = await fetch(pandQueryUrl);
            if (qRes.ok) {
              const qData = await qRes.json();
              if (qData.features?.[0]?.properties) {
                year = qData.features[0].properties.oorspronkelijkBouwjaar || qData.features[0].properties.bouwjaar || year;
              }
            }
          }
        } catch (e: any) {
          log(`Pand Error: ${e.message}`);
        }
      }

      const response = {
        street,
        number,
        postcode: postcodeDisplay,
        city,
        year: year ? Number(year) : undefined,
        area: area ? Number(area) : undefined,
        usage: Array.isArray(usage) ? usage.join(', ') : usage,
        type: type || doc.woningtype,
      };

      log(`Returning response: ${JSON.stringify(response)}`);
      res.json(response);

    } catch (error) {
      console.error('PDOK API Error:', error);
      res.status(500).json({ message: "Fout bij ophalen adresgegevens" });
    }
  });

  // Create Request Endpoint
  app.post(api.requests.create.path, async (req, res) => {
    try {
      const input = api.requests.create.input.parse(req.body);
      const request = await storage.createRequest(input);
      res.status(201).json(request);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Interne server fout" });
    }
  });

  return httpServer;
}
