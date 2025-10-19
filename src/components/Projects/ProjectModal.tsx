import { useState, useEffect } from 'react';
import { X, Plus, Trash2, Calendar } from 'lucide-react';
import type { Project, Stage } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (project: Partial<Project>) => void;
  project?: Project | null;
  userId: string;
}

export const ProjectModal = ({ isOpen, onClose, onSave, project, userId }: ProjectModalProps) => {
  const [formData, setFormData] = useState({
    name: '',
    client: '',
    description: '',
    totalCost: '',
    deadline: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    tags: '' as string,
    stages: [{ id: crypto.randomUUID(), name: '', completed: false }] as Stage[],
  });

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name,
        client: project.client,
        description: project.description || '',
        totalCost: project.totalCost.toString(),
        deadline: project.deadline ? new Date(project.deadline).toISOString().split('T')[0] : '',
        priority: project.priority || 'medium',
        tags: project.tags?.join(', ') || '',
        stages: project.stages.length > 0 ? project.stages : [{ id: crypto.randomUUID(), name: '', completed: false }],
      });
    } else {
      setFormData({
        name: '',
        client: '',
        description: '',
        totalCost: '',
        deadline: '',
        priority: 'medium',
        tags: '',
        stages: [{ id: crypto.randomUUID(), name: '', completed: false }],
      });
    }
  }, [project, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleStageChange = (index: number, name: string) => {
    const newStages = [...formData.stages];
    newStages[index].name = name;
    setFormData((prev) => ({ ...prev, stages: newStages }));
  };

  const addStage = () => {
    setFormData((prev) => ({
      ...prev,
      stages: [...prev.stages, { id: crypto.randomUUID(), name: '', completed: false }],
    }));
  };

  const removeStage = (index: number) => {
    if (formData.stages.length <= 1) return;
    const newStages = formData.stages.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, stages: newStages }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const projectData: Partial<Project> = {
      name: formData.name,
      client: formData.client,
      description: formData.description,
      totalCost: parseFloat(formData.totalCost) || 0,
      deadline: formData.deadline ? new Date(formData.deadline) : undefined,
      priority: formData.priority,
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag !== ''),
      stages: formData.stages.filter(stage => stage.name.trim() !== ''),
      userId,
    };

    if (project) {
      projectData.id = project.id;
      projectData.amountPaid = project.amountPaid;
      projectData.payments = project.payments;
      projectData.createdAt = project.createdAt;
    } else {
      projectData.amountPaid = 0;
      projectData.payments = [];
    }

    onSave(projectData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex justify-between items-center z-10">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {project ? 'Editar Proyecto' : 'Crear Nuevo Proyecto'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <X className="w-8 h-8" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nombre del Proyecto *
                </label>
                <input
                  type="text"
                  name="name"
                  id="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div>
                <label htmlFor="client" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Cliente *
                </label>
                <input
                  type="text"
                  name="client"
                  id="client"
                  value={formData.client}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Descripción
              </label>
              <textarea
                name="description"
                id="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label htmlFor="totalCost" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Costo Total (USD) *
                </label>
                <input
                  type="number"
                  name="totalCost"
                  id="totalCost"
                  value={formData.totalCost}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div>
                <label htmlFor="deadline" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Fecha de Entrega
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="date"
                    name="deadline"
                    id="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="priority" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Prioridad
                </label>
                <select
                  name="priority"
                  id="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="low">Baja</option>
                  <option value="medium">Media</option>
                  <option value="high">Alta</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="tags" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Etiquetas (separadas por comas)
              </label>
              <input
                type="text"
                name="tags"
                id="tags"
                value={formData.tags}
                onChange={handleChange}
                placeholder="web, diseño, backend"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div>
              <h3 className="text-md font-medium text-gray-800 dark:text-white mb-3">
                Etapas del Proyecto
              </h3>
              <div className="space-y-3">
                {formData.stages.map((stage, index) => (
                  <div key={stage.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={stage.name}
                      onChange={(e) => handleStageChange(index, e.target.value)}
                      placeholder={`Etapa ${index + 1}`}
                      required
                      className="flex-grow px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => removeStage(index)}
                      disabled={formData.stages.length <= 1}
                      className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900 rounded-full disabled:text-gray-300 disabled:hover:bg-transparent transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addStage}
                  className="flex items-center gap-2 text-sm text-indigo-600 dark:text-indigo-400 font-semibold hover:text-indigo-800 dark:hover:text-indigo-300"
                >
                  <Plus className="w-4 h-4" />
                  Añadir otra etapa
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={onClose}
                className="bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-bold py-2 px-6 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="bg-indigo-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                {project ? 'Guardar Cambios' : 'Crear Proyecto'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
