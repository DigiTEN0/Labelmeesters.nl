import { useEffect } from "react";
import { Link } from "wouter";
import confetti from "canvas-confetti";
import { CheckCircle, Home, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function Success() {
  useEffect(() => {
    // Fire confetti
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-secondary/30 flex items-center justify-center p-4">
      <Card className="max-w-lg w-full p-8 md:p-12 text-center shadow-2xl border-primary/10">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10" />
        </div>
        
        <h1 className="text-3xl font-bold mb-4 text-slate-900">Bedankt voor uw aanvraag!</h1>
        <p className="text-muted-foreground text-lg mb-8">
          We hebben uw gegevens succesvol ontvangen. U ontvangt binnen enkele minuten een bevestiging per e-mail.
        </p>

        <div className="bg-slate-50 rounded-xl p-6 mb-8 text-left border">
          <h3 className="font-semibold mb-2">Wat gebeurt er nu?</h3>
          <ul className="space-y-3 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-white text-xs font-bold mt-0.5">1</span>
              <span>Onze adviseur controleert uw aanvraag.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-white text-xs font-bold mt-0.5">2</span>
              <span>We nemen telefonisch contact op om een afspraak in te plannen.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-white text-xs font-bold mt-0.5">3</span>
              <span>De inspecteur komt langs op het afgesproken tijdstip.</span>
            </li>
          </ul>
        </div>

        <Link href="/">
          <Button size="lg" className="w-full shadow-lg shadow-primary/20">
            Terug naar Startpagina <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </Link>
      </Card>
    </div>
  );
}
