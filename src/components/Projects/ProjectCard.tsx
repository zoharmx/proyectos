import { motion } from 'framer-motion';
import { Edit, Trash2, Eye, Calendar, Tag } from 'lucide-react';
import type { Project } from '../../types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface ProjectCardProps {
  project: Project;
  onEdit: (project: Project) => void;
  onDelete: (id: string) => void;
  onView: (project: Project) => void;
  index: number;
}

export const ProjectCard = ({ project, onEdit, onDelete, onView, index }: ProjectCardProps) => {
  const progress = (project.stages && project.stages.length > 0)
    ? (project.stages.filter((s) => s.completed).length / project.stages.length) * 100
    : 0;

  const balanceDue = (Number(project.totalCost) || 0) - (Number(project.amountPaid) || 0);

  const getStatusInfo = (progress: number) => {
    if (progress === 100) return { text: 'Completado', color: 'bg-green-500', textColor: 'text-green-800', ringColor: 'ring-green-600/20' };
    if (progress > 0) return { text: 'En Progreso', color: 'bg-yellow-400', textColor: 'text-yellow-800', ringColor: 'ring-yellow-600/20' };
    return { text: 'Pendiente', color: 'bg-gray-400', textColor: 'text-gray-800', ringColor: 'ring-gray-500/20' };
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const status = getStatusInfo(progress);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.3 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden transform hover:-translate-y-1"
    >
      <div className="p-6 flex-grow">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                {project.client}
              </p>
              {project.priority && (
                <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(project.priority)}`}>
                  {project.priority === 'high' ? 'Alta' : project.priority === 'medium' ? 'Media' : 'Baja'}
                </span>
              )}
            </div>
            <h3 className="text-xl font-bold text-gray-800 dark:text-white">{project.name}</h3>
            {project.description && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 line-clamp-2">
                {project.description}
              </p>
            )}
          </div>
          <div className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${status.textColor} ${status.color}/20 ring-1 ring-inset ${status.ringColor}`}>
            {status.text}
          </div>
        </div>

        {project.deadline && (
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-4">
            <Calendar className="w-4 h-4" />
            <span>Vencimiento: {format(new Date(project.deadline), 'dd/MM/yyyy', { locale: es })}</span>
          </div>
        )}

        {project.tags && project.tags.length > 0 && (
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <Tag className="w-4 h-4 text-gray-400" />
            {project.tags.map((tag, i) => (
              <span key={i} className="text-xs bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 px-2 py-1 rounded-full">
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-4">
          <div className="flex justify-between items-center text-sm text-gray-600 dark:text-gray-400 mb-2">
            <p>Progreso</p>
            <p className="font-semibold">{(isNaN(progress) ? 0 : progress).toFixed(0)}%</p>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${isNaN(progress) ? 0 : progress}%` }}
              transition={{ delay: index * 0.1 + 0.3, duration: 0.5 }}
              className={`${status.color} h-2.5 rounded-full`}
            />
          </div>
        </div>

        <div className="mt-6 border-t border-gray-200 dark:border-gray-700 pt-4 grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Total</p>
            <p className="text-lg font-semibold text-gray-800 dark:text-white">
              {formatCurrency(Number(project.totalCost) || 0)}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Cobrado</p>
            <p className="text-lg font-semibold text-green-600">
              {formatCurrency(Number(project.amountPaid) || 0)}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Pendiente</p>
            <p className={`text-lg font-semibold ${balanceDue > 0 ? 'text-red-600' : 'text-gray-800 dark:text-white'}`}>
              {formatCurrency(balanceDue)}
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 bg-gray-50 dark:bg-gray-700 border-t border-gray-100 dark:border-gray-600 grid grid-cols-3 gap-2">
        <button
          onClick={() => onView(project)}
          className="flex items-center justify-center gap-2 w-full bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-300"
        >
          <Eye className="w-4 h-4" />
          Ver
        </button>
        <button
          onClick={() => onEdit(project)}
          className="flex items-center justify-center gap-2 w-full bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 font-semibold py-2 px-4 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 transition-colors duration-300"
        >
          <Edit className="w-4 h-4" />
          Editar
        </button>
        <button
          onClick={() => onDelete(project.id)}
          className="flex items-center justify-center gap-2 w-full bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 font-semibold py-2 px-4 rounded-lg hover:bg-red-200 dark:hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-400 transition-colors duration-300"
        >
          <Trash2 className="w-4 h-4" />
          Borrar
        </button>
      </div>
    </motion.div>
  );
};
