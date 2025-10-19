import { useState, useMemo } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useProjects } from '../../hooks/useProjects';
import { ProjectCard } from './ProjectCard';
import { ProjectModal } from './ProjectModal';
import { ProjectDetailModal } from './ProjectDetailModal';
import type { Project, FilterOptions } from '../../types';
import { Plus, Search, FileDown, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { exportToPDF, exportToExcel } from '../../utils/export';

export const Projects = () => {
  const { user } = useAuth();
  const { projects, loading, addProject, updateProject, deleteProject } = useProjects(user?.uid);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [viewProject, setViewProject] = useState<Project | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const [filters, setFilters] = useState<FilterOptions>({
    searchTerm: '',
    status: 'all',
    priority: 'all',
    sortBy: 'date',
    sortOrder: 'desc',
  });

  const filteredProjects = useMemo(() => {
    let result = [...projects];

    // Search
    if (filters.searchTerm) {
      const term = filters.searchTerm.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.client.toLowerCase().includes(term) ||
          p.description?.toLowerCase().includes(term)
      );
    }

    // Filter by status
    if (filters.status && filters.status !== 'all') {
      result = result.filter((p) => {
        if (!p.stages || p.stages.length === 0) {
          return filters.status === 'pending';
        }
        const progress = (p.stages.filter((s) => s.completed).length / p.stages.length) * 100;

        switch (filters.status) {
          case 'completed':
            return progress === 100;
          case 'in_progress':
            return progress > 0 && progress < 100;
          case 'pending':
            return progress === 0;
          default:
            return true;
        }
      });
    }

    // Filter by priority
    if (filters.priority && filters.priority !== 'all') {
      result = result.filter((p) => p.priority === filters.priority);
    }

    // Sort
    result.sort((a, b) => {
      let compareValue = 0;

      switch (filters.sortBy) {
        case 'name':
          compareValue = a.name.localeCompare(b.name);
          break;
        case 'date':
          compareValue = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          break;
        case 'progress': {
          const progressA = (a.stages && a.stages.length > 0) ? (a.stages.filter((s) => s.completed).length / a.stages.length) : 0;
          const progressB = (b.stages && b.stages.length > 0) ? (b.stages.filter((s) => s.completed).length / b.stages.length) : 0;
          compareValue = progressB - progressA;
          break;
        }
        case 'cost':
          compareValue = (Number(b.totalCost) || 0) - (Number(a.totalCost) || 0);
          break;
        default:
          compareValue = 0;
      }

      return filters.sortOrder === 'asc' ? -compareValue : compareValue;
    });

    return result;
  }, [projects, filters]);

  const handleCreateProject = () => {
    setSelectedProject(null);
    setIsModalOpen(true);
  };

  const handleEditProject = (project: Project) => {
    setSelectedProject(project);
    setIsModalOpen(true);
  };

  const handleSaveProject = async (projectData: Partial<Project>) => {
    try {
      if (projectData.id) {
        await updateProject(projectData.id, projectData);
        toast.success('Proyecto actualizado exitosamente');
      } else {
        await addProject(projectData as Omit<Project, 'id' | 'createdAt' | 'updatedAt'>);
        toast.success('Proyecto creado exitosamente');
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al guardar el proyecto');
    }
  };

  const handleDeleteProject = async (id: string) => {
    setDeleteConfirm(id);
  };

  const confirmDelete = async () => {
    if (deleteConfirm) {
      try {
        await deleteProject(deleteConfirm);
        toast.success('Proyecto eliminado exitosamente');
        setDeleteConfirm(null);
      } catch (error: any) {
        toast.error(error.message || 'Error al eliminar el proyecto');
      }
    }
  };

  const handleExportPDF = () => {
    try {
      exportToPDF(filteredProjects);
      toast.success('PDF generado exitosamente');
    } catch (error) {
      toast.error('Error al generar PDF');
    }
  };

  const handleExportExcel = () => {
    try {
      exportToExcel(filteredProjects);
      toast.success('Excel generado exitosamente');
    } catch (error) {
      toast.error('Error al generar Excel');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 dark:text-white">Proyectos</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Gestiona tus proyectos de forma eficiente
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleExportPDF}
                className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
              >
                <FileDown className="w-5 h-5" />
                PDF
              </button>
              <button
                onClick={handleExportExcel}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                <FileDown className="w-5 h-5" />
                Excel
              </button>
              <button
                onClick={handleCreateProject}
                className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-lg"
              >
                <Plus className="w-5 h-5" />
                Nuevo Proyecto
              </button>
            </div>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Buscar proyectos..."
                  value={filters.searchTerm}
                  onChange={(e) => setFilters({ ...filters, searchTerm: e.target.value })}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="all">Todos los estados</option>
              <option value="completed">Completados</option>
              <option value="in_progress">En progreso</option>
              <option value="pending">Pendientes</option>
            </select>
            <select
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="all">Todas las prioridades</option>
              <option value="high">Alta</option>
              <option value="medium">Media</option>
              <option value="low">Baja</option>
            </select>
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as any })}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="date">Fecha</option>
              <option value="name">Nombre</option>
              <option value="progress">Progreso</option>
              <option value="cost">Costo</option>
            </select>
          </div>
        </motion.div>

        {/* Projects Grid */}
        {filteredProjects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              No se encontraron proyectos. ¡Crea tu primer proyecto!
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                onEdit={handleEditProject}
                onDelete={handleDeleteProject}
                onView={setViewProject}
                index={index}
              />
            ))}
          </div>
        )}

        {/* Modals */}
        <ProjectModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedProject(null);
          }}
          onSave={handleSaveProject}
          project={selectedProject}
          userId={user?.uid || ''}
        />

        <ProjectDetailModal
          project={viewProject}
          onClose={() => setViewProject(null)}
          onUpdate={updateProject}
        />

        {/* Delete Confirmation */}
        {deleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md p-6"
            >
              <div className="flex items-center mb-4">
                <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900">
                  <Trash2 className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
              </div>
              <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white text-center mb-2">
                Eliminar Proyecto
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center mb-6">
                ¿Estás seguro de que quieres eliminar este proyecto? Esta acción no se puede deshacer.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 px-4 py-2 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                >
                  Confirmar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};
