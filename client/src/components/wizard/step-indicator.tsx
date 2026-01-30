import { motion } from "framer-motion";
import { Check } from "lucide-react";

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
}

export function StepIndicator({ currentStep, totalSteps }: StepIndicatorProps) {
  const steps = [
    "Adresgegevens",
    "Adres Bevestigen",
    "Diensten Selecteren",
    "Contact & Aanvragen"
  ];

  return (
    <div className="w-full mb-8">
      {/* Mobile Text Indicator */}
      <div className="md:hidden flex justify-between items-center mb-4 px-1">
        <span className="text-sm font-medium text-muted-foreground">
          Stap {currentStep} van {totalSteps}
        </span>
        <span className="text-sm font-bold text-primary">
          {steps[currentStep - 1]}
        </span>
      </div>

      {/* Progress Bar Container */}
      <div className="relative flex items-center justify-between w-full">
        {/* Background Line */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-100 rounded-full -z-10" />

        {/* Active Line */}
        <motion.div 
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary rounded-full -z-10"
          initial={{ width: "0%" }}
          animate={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        />

        {steps.map((label, index) => {
          const stepNum = index + 1;
          const isActive = stepNum === currentStep;
          const isCompleted = stepNum < currentStep;

          return (
            <div key={index} className="flex flex-col items-center gap-2 group cursor-default">
              <motion.div
                className={`
                  relative flex items-center justify-center w-8 h-8 md:w-10 md:h-10 rounded-full border-2 
                  transition-colors duration-300
                  ${isActive 
                    ? "border-primary bg-primary text-white shadow-lg shadow-primary/25" 
                    : isCompleted
                      ? "border-primary bg-primary text-white"
                      : "border-gray-200 bg-white text-gray-400"
                  }
                `}
                initial={false}
                animate={{ scale: isActive ? 1.1 : 1 }}
              >
                {isCompleted ? (
                  <Check className="w-4 h-4 md:w-5 md:h-5" />
                ) : (
                  <span className="text-xs md:text-sm font-bold">{stepNum}</span>
                )}
                
                {/* Pulse effect for active step */}
                {isActive && (
                  <span className="absolute inset-0 rounded-full animate-ping bg-primary/20 opacity-75" />
                )}
              </motion.div>

              <span className={`
                hidden md:block text-xs font-medium transition-colors duration-300 absolute -bottom-8 w-32 text-center
                ${isActive || isCompleted ? "text-primary" : "text-muted-foreground"}
              `}>
                {label}
              </span>
            </div>
          );
        })}
      </div>
      
      {/* Spacer for the text labels */}
      <div className="hidden md:block h-6" />
    </div>
  );
}
