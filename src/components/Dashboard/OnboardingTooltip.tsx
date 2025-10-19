import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight } from 'lucide-react';

interface OnboardingStep {
  title: string;
  description: string;
  targetId?: string;
}

const onboardingSteps: OnboardingStep[] = [
  {
    title: '¡Bienvenido a tu Dashboard!',
    description: 'Aquí puedes ver un resumen completo de todos tus proyectos, estadísticas financieras y gráficos de rendimiento.',
  },
  {
    title: 'Tarjetas de Estadísticas',
    description: 'Estas tarjetas muestran información clave: total de proyectos, completados, en progreso y tasa de completitud.',
  },
  {
    title: 'Finanzas en un Vistazo',
    description: 'Las tarjetas de colores te muestran tus ingresos totales, monto cobrado y lo que aún está pendiente de cobro.',
  },
  {
    title: 'Gráficos Interactivos',
    description: 'Visualiza datos importantes como finanzas por proyecto, distribución de estados y tendencias mensuales.',
  },
  {
    title: 'Gestiona tus Proyectos',
    description: 'Ve a la sección "Proyectos" para crear, editar y dar seguimiento detallado a cada uno de tus proyectos.',
  },
];

export const OnboardingTooltip = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('onboarding-tour-completed');
    if (!hasSeenOnboarding) {
      // Mostrar el tour después de 1 segundo
      setTimeout(() => setIsVisible(true), 1000);
    }
  }, []);

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleDismiss();
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem('onboarding-tour-completed', 'true');
  };

  if (!isVisible) return null;

  const step = onboardingSteps[currentStep];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6 relative"
        >
          <button
            onClick={handleDismiss}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                Paso {currentStep + 1} de {onboardingSteps.length}
              </span>
              <div className="flex gap-1">
                {onboardingSteps.map((_, index) => (
                  <div
                    key={index}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      index === currentStep
                        ? 'w-8 bg-indigo-600'
                        : index < currentStep
                        ? 'w-4 bg-indigo-300'
                        : 'w-4 bg-gray-300'
                    }`}
                  />
                ))}
              </div>
            </div>

            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              {step.title}
            </h3>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
              {step.description}
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleDismiss}
              className="flex-1 px-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              Omitir Tour
            </button>
            <button
              onClick={handleNext}
              className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
            >
              {currentStep < onboardingSteps.length - 1 ? (
                <>
                  Siguiente
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                'Finalizar'
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
