import { useState } from 'react';
import { X, DollarSign, Check, Calendar, Tag } from 'lucide-react';
import type { Project, Payment } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { toast } from 'react-toastify';

interface ProjectDetailModalProps {
  project: Project | null;
  onClose: () => void;
  onUpdate: (projectId: string, updates: Partial<Project>) => void;
}

export const ProjectDetailModal = ({ project, onClose, onUpdate }: ProjectDetailModalProps) => {
  const [newPayment, setNewPayment] = useState('');
  const [paymentDescription, setPaymentDescription] = useState('');

  if (!project) return null;

  const progress = (project.stages && project.stages.length > 0)
    ? (project.stages.filter((s) => s.completed).length / project.stages.length) * 100
    : 0;

  const balanceDue = (Number(project.totalCost) || 0) - (Number(project.amountPaid) || 0);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const handleStageToggle = (stageId: string) => {
    const updatedStages = project.stages.map((stage) =>
      stage.id === stageId
        ? { ...stage, completed: !stage.completed, completedAt: !stage.completed ? new Date() : undefined }
        : stage
    );
    onUpdate(project.id, { stages: updatedStages });
    toast.success('Etapa actualizada');
  };

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const paymentAmount = parseFloat(newPayment);

    if (!isNaN(paymentAmount) && paymentAmount > 0) {
      const payment: Payment = {
        id: crypto.randomUUID(),
        amount: paymentAmount,
        date: new Date(),
        description: paymentDescription || undefined,
      };

      const currentPaid = Number(project.amountPaid) || 0;
      const totalCost = Number(project.totalCost) || 0;
      const newAmountPaid = Math.min(currentPaid + paymentAmount, totalCost);
      const updatedPayments = [...(project.payments || []), payment];

      onUpdate(project.id, {
        amountPaid: newAmountPaid,
        payments: updatedPayments,
      });

      setNewPayment('');
      setPaymentDescription('');
      toast.success('Pago registrado exitosamente');
    }
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex justify-between items-center z-10">
            <div>
              <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                {project.client}
              </p>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{project.name}</h2>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <X className="w-8 h-8" />
            </button>
          </div>

          <div className="p-6 space-y-8">
            {/* Description */}
            {project.description && (
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">
                  Descripción
                </h3>
                <p className="text-gray-600 dark:text-gray-400">{project.description}</p>
              </div>
            )}

            {/* Metadata */}
            <div className="flex flex-wrap gap-4">
              {project.deadline && (
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <Calendar className="w-5 h-5" />
                  <span>Vencimiento: {format(new Date(project.deadline), 'dd/MM/yyyy', { locale: es })}</span>
                </div>
              )}
              {project.tags && project.tags.length > 0 && (
                <div className="flex items-center gap-2">
                  <Tag className="w-5 h-5 text-gray-400" />
                  {project.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="text-xs bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 px-2 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Progress */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">
                Progreso del Proyecto ({(isNaN(progress) ? 0 : progress).toFixed(0)}%)
              </h3>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${isNaN(progress) ? 0 : progress}%` }}
                  className="bg-indigo-600 h-4 rounded-full transition-all duration-500"
                />
              </div>
            </div>

            {/* Financial Summary */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                Resumen Financiero
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-gray-800 p-4 rounded-md shadow-sm">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Costo Total</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white">
                    {formatCurrency(Number(project.totalCost) || 0)}
                  </p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-md shadow-sm">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Monto Cobrado</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(Number(project.amountPaid) || 0)}
                  </p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-md shadow-sm">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Saldo Pendiente</p>
                  <p className={`text-2xl font-bold ${balanceDue > 0 ? 'text-red-600' : 'text-gray-800 dark:text-white'}`}>
                    {formatCurrency(balanceDue)}
                  </p>
                </div>
              </div>
            </div>

            {/* Stages */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">
                Etapas del Proyecto
              </h3>
              <div className="space-y-3">
                {project.stages.map((stage) => (
                  <label
                    key={stage.id}
                    htmlFor={`stage-${stage.id}`}
                    className={`flex items-center justify-between p-4 rounded-lg border transition-all duration-300 cursor-pointer ${
                      stage.completed
                        ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                        : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
                    }`}
                  >
                    <div className="flex items-center">
                      <input
                        id={`stage-${stage.id}`}
                        type="checkbox"
                        checked={stage.completed}
                        onChange={() => handleStageToggle(stage.id)}
                        className="h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span
                        className={`ml-4 text-base ${
                          stage.completed
                            ? 'text-gray-500 dark:text-gray-400 line-through'
                            : 'text-gray-700 dark:text-gray-200'
                        }`}
                      >
                        {stage.name}
                      </span>
                    </div>
                    {stage.completed && stage.completedAt && (
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {format(new Date(stage.completedAt), 'dd/MM/yyyy', { locale: es })}
                      </span>
                    )}
                  </label>
                ))}
              </div>
            </div>

            {/* Payment History */}
            {project.payments && project.payments.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">
                  Historial de Pagos
                </h3>
                <div className="space-y-2">
                  {project.payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                    >
                      <div>
                        <p className="font-semibold text-gray-800 dark:text-white">
                          {formatCurrency(payment.amount)}
                        </p>
                        {payment.description && (
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {payment.description}
                          </p>
                        )}
                      </div>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {format(new Date(payment.date), 'dd/MM/yyyy', { locale: es })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Add Payment */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">
                Registrar Pago
              </h3>
              <form onSubmit={handleAddPayment} className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <DollarSign className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      value={newPayment}
                      onChange={(e) => setNewPayment(e.target.value)}
                      placeholder="Monto"
                      min="0.01"
                      step="0.01"
                      className="block w-full rounded-lg border-gray-300 dark:border-gray-600 py-2 pl-10 pr-4 text-gray-900 dark:text-white dark:bg-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600"
                    />
                  </div>
                  <input
                    type="text"
                    value={paymentDescription}
                    onChange={(e) => setPaymentDescription(e.target.value)}
                    placeholder="Descripción (opcional)"
                    className="block w-full rounded-lg border-gray-300 dark:border-gray-600 py-2 px-4 text-gray-900 dark:text-white dark:bg-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!newPayment || balanceDue <= 0}
                  className="w-full bg-green-600 text-white font-semibold py-2 px-6 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-300 disabled:bg-green-300 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center justify-center gap-2">
                    <Check className="w-5 h-5" />
                    Registrar Pago
                  </div>
                </button>
              </form>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
