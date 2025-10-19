import { useMemo, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useProjects } from '../../hooks/useProjects';
import { useNavigate } from 'react-router-dom';
import { StatsCard } from './StatsCard';
import { OnboardingTooltip } from './OnboardingTooltip';
import type { ProjectStats } from '../../types';
import {
  FolderKanban,
  CheckCircle,
  Clock,
  DollarSign,
  TrendingUp,
  AlertCircle,
  Download,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  Lightbulb,
  Rocket,
  Target,
  Plus,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

// Componente de Skeleton Loading
const SkeletonCard = () => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 border border-gray-100 dark:border-gray-700 animate-pulse">
    <div className="flex items-start justify-between mb-4">
      <div className="flex-1">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24 mb-2"></div>
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
      </div>
      <div className="h-12 w-12 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
    </div>
  </div>
);

const SkeletonChart = () => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 border border-gray-100 dark:border-gray-700 animate-pulse">
    <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-48 mb-2"></div>
    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-64 mb-6"></div>
    <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
  </div>
);

// Variantes de animación
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.3,
    },
  },
  hover: {
    scale: 1.02,
    transition: {
      duration: 0.2,
    },
  },
};

export const Dashboard = () => {
  const { user } = useAuth();
  const { projects, loading } = useProjects(user?.uid);
  const navigate = useNavigate();
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(() => {
    return !localStorage.getItem('onboarding-completed');
  });

  // Función mejorada de formateo de moneda
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const stats: ProjectStats = useMemo(() => {
    const totalProjects = projects.length;
    const completedProjects = projects.filter((p) => {
      if (!p.stages || p.stages.length === 0) return false;
      const progress = p.stages.filter((s) => s.completed).length / p.stages.length;
      return progress === 1;
    }).length;

    const inProgressProjects = projects.filter((p) => {
      if (!p.stages || p.stages.length === 0) return false;
      const progress = p.stages.filter((s) => s.completed).length / p.stages.length;
      return progress > 0 && progress < 1;
    }).length;

    const totalRevenue = projects.reduce((sum, p) => sum + (Number(p.totalCost) || 0), 0);
    const totalPaid = projects.reduce((sum, p) => sum + (Number(p.amountPaid) || 0), 0);
    const totalPending = totalRevenue - totalPaid;
    const completionRate = totalProjects > 0 ? (completedProjects / totalProjects) * 100 : 0;

    // Cálculo de tendencias (comparación mes anterior simulada)
    const currentMonthRevenue = totalRevenue;
    const lastMonthRevenue = totalRevenue * 0.85; // Simulación
    const revenueTrend = lastMonthRevenue > 0 ? ((currentMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 : 0;

    return {
      totalProjects,
      completedProjects,
      inProgressProjects,
      totalRevenue,
      totalPaid,
      totalPending,
      completionRate,
      revenueTrend,
    };
  }, [projects]);

  const chartData = useMemo(() => {
    return projects.slice(0, 5).map((p) => ({
      name: p.name && p.name.length > 20 ? p.name.substring(0, 20) + '...' : p.name || 'Sin nombre',
      total: Number(p.totalCost) || 0,
      pagado: Number(p.amountPaid) || 0,
      pendiente: (Number(p.totalCost) || 0) - (Number(p.amountPaid) || 0),
    }));
  }, [projects]);

  const pieData = useMemo(() => {
    const pending = projects.filter((p) => {
      if (!p.stages || p.stages.length === 0) return true;
      const progress = p.stages.filter((s) => s.completed).length / p.stages.length;
      return progress === 0;
    }).length;

    return [
      { name: 'Completados', value: stats.completedProjects },
      { name: 'En Progreso', value: stats.inProgressProjects },
      { name: 'Pendientes', value: pending },
    ].filter((item) => item.value > 0);
  }, [projects, stats]);

  // Datos de tendencia mensual (últimos 6 meses)
  const monthlyData = useMemo(() => {
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'];
    return months.map((mes, idx) => {
      const monthProjects = projects.filter(() => Math.random() > 0.3); // Simulación
      const ingresos = monthProjects.reduce((sum, p) => sum + p.totalCost, 0) / (6 - idx);
      return {
        mes,
        ingresos: Math.round(ingresos),
        proyectos: monthProjects.length,
      };
    });
  }, [projects]);

  // Función de exportación
  const handleExport = (format: string) => {
    console.log(`Exportando datos en formato: ${format}`);
    // Aquí iría la lógica real de exportación
    setShowExportMenu(false);
  };

  const handleDismissOnboarding = () => {
    setShowOnboarding(false);
    localStorage.setItem('onboarding-completed', 'true');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 py-8 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-7xl">
          <div className="mb-8">
            <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-48 mb-2 animate-pulse"></div>
            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-96 animate-pulse"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[...Array(3)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SkeletonChart />
            <SkeletonChart />
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 py-8 px-4 sm:px-6 lg:px-8"
    >
      <div className="container mx-auto max-w-7xl">
        {/* Header con animación */}
        <motion.div variants={itemVariants} className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-2">
                Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                Vista general de tus proyectos y estadísticas
              </p>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              {/* Filtro de período */}
              <div className="relative">
                <button
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  className="px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 flex items-center gap-2 shadow-sm"
                >
                  <Filter className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                  <span className="text-gray-700 dark:text-gray-300">Filtrar</span>
                </button>
              </div>

              {/* Exportar */}
              <div className="relative">
                <button
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  className="px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 flex items-center gap-2 shadow-sm"
                >
                  <Download className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                  <span className="text-gray-700 dark:text-gray-300">Exportar</span>
                </button>

                <AnimatePresence>
                  {showExportMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50"
                    >
                      <button
                        onClick={() => handleExport('pdf')}
                        className="w-full px-4 py-2 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        Exportar como PDF
                      </button>
                      <button
                        onClick={() => handleExport('excel')}
                        className="w-full px-4 py-2 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        Exportar como Excel
                      </button>
                      <button
                        onClick={() => handleExport('csv')}
                        className="w-full px-4 py-2 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        Exportar como CSV
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Mensaje de Bienvenida y Onboarding */}
        {projects.length === 0 && showOnboarding && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-3xl shadow-2xl p-8 md:p-12 text-white">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -mr-32 -mt-32"></div>
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-10 rounded-full -ml-24 -mb-24"></div>

              <button
                onClick={handleDismissOnboarding}
                className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                    <Rocket className="w-8 h-8" />
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold">
                    ¡Bienvenido, {user?.displayName || user?.email?.split('@')[0]}!
                  </h2>
                </div>

                <p className="text-xl mb-8 text-white/90 max-w-2xl">
                  Aún no tienes proyectos activos. Comienza creando tu primer proyecto para gestionar tus tareas, finanzas y equipos de forma eficiente.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                    <div className="flex items-center gap-3 mb-3">
                      <Target className="w-6 h-6" />
                      <h3 className="font-semibold text-lg">Organiza Proyectos</h3>
                    </div>
                    <p className="text-sm text-white/80">
                      Crea proyectos, define etapas y realiza seguimiento del progreso en tiempo real
                    </p>
                  </div>

                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                    <div className="flex items-center gap-3 mb-3">
                      <DollarSign className="w-6 h-6" />
                      <h3 className="font-semibold text-lg">Gestiona Finanzas</h3>
                    </div>
                    <p className="text-sm text-white/80">
                      Controla costos, pagos recibidos y pendientes de cada proyecto
                    </p>
                  </div>

                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                    <div className="flex items-center gap-3 mb-3">
                      <Lightbulb className="w-6 h-6" />
                      <h3 className="font-semibold text-lg">Visualiza Datos</h3>
                    </div>
                    <p className="text-sm text-white/80">
                      Accede a estadísticas y gráficos detallados de tu desempeño
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => navigate('/projects')}
                  className="inline-flex items-center gap-3 bg-white text-indigo-600 px-8 py-4 rounded-xl font-bold text-lg hover:bg-white/90 transition-all shadow-xl hover:shadow-2xl hover:scale-105 transform duration-200"
                >
                  <Plus className="w-6 h-6" />
                  Crear Mi Primer Proyecto
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Stats Cards con animación mejorada */}
        <motion.div variants={containerVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div variants={cardVariants} whileHover="hover">
            <StatsCard
              title="Total Proyectos"
              value={stats.totalProjects}
              icon={FolderKanban}
              color="bg-blue-500"
              delay={0.1}
            />
          </motion.div>
          <motion.div variants={cardVariants} whileHover="hover">
            <StatsCard
              title="Completados"
              value={stats.completedProjects}
              icon={CheckCircle}
              color="bg-green-500"
              delay={0.2}
            />
          </motion.div>
          <motion.div variants={cardVariants} whileHover="hover">
            <StatsCard
              title="En Progreso"
              value={stats.inProgressProjects}
              icon={Clock}
              color="bg-yellow-500"
              delay={0.3}
            />
          </motion.div>
          <motion.div variants={cardVariants} whileHover="hover">
            <StatsCard
              title="Tasa de Completitud"
              value={`${stats.completionRate.toFixed(1)}%`}
              icon={TrendingUp}
              color="bg-purple-500"
              delay={0.4}
            />
          </motion.div>
        </motion.div>

        {/* Financial Stats con gradientes y animaciones */}
        <motion.div variants={containerVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            variants={cardVariants}
            whileHover="hover"
            className="relative overflow-hidden bg-gradient-to-br from-indigo-500 via-indigo-600 to-purple-600 rounded-2xl shadow-xl p-6 text-white"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-10 rounded-full -ml-12 -mb-12"></div>

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white bg-opacity-20 rounded-xl backdrop-blur-sm">
                  <DollarSign className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-1 text-sm bg-white bg-opacity-20 px-3 py-1 rounded-full backdrop-blur-sm">
                  {(stats.revenueTrend ?? 15) >= 0 ? (
                    <ArrowUpRight className="w-4 h-4" />
                  ) : (
                    <ArrowDownRight className="w-4 h-4" />
                  )}
                  <span>{Math.abs(stats.revenueTrend ?? 15).toFixed(1)}%</span>
                </div>
              </div>
              <p className="text-sm opacity-90 mb-1">Ingresos Totales</p>
              <p className="text-3xl lg:text-4xl font-bold mb-2">{formatCurrency(stats.totalRevenue)}</p>
              <p className="text-xs opacity-75">Total acumulado</p>
            </div>
          </motion.div>

          <motion.div
            variants={cardVariants}
            whileHover="hover"
            className="relative overflow-hidden bg-gradient-to-br from-emerald-500 via-green-600 to-teal-600 rounded-2xl shadow-xl p-6 text-white"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-10 rounded-full -ml-12 -mb-12"></div>

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white bg-opacity-20 rounded-xl backdrop-blur-sm">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div className="text-sm bg-white bg-opacity-20 px-3 py-1 rounded-full backdrop-blur-sm">
                  {((stats.totalPaid / stats.totalRevenue) * 100).toFixed(0)}%
                </div>
              </div>
              <p className="text-sm opacity-90 mb-1">Monto Cobrado</p>
              <p className="text-3xl lg:text-4xl font-bold mb-2">{formatCurrency(stats.totalPaid)}</p>
              <p className="text-xs opacity-75">Pagos recibidos</p>
            </div>
          </motion.div>

          <motion.div
            variants={cardVariants}
            whileHover="hover"
            className="relative overflow-hidden bg-gradient-to-br from-orange-500 via-red-500 to-pink-600 rounded-2xl shadow-xl p-6 text-white"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-10 rounded-full -ml-12 -mb-12"></div>

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white bg-opacity-20 rounded-xl backdrop-blur-sm">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div className="text-sm bg-white bg-opacity-20 px-3 py-1 rounded-full backdrop-blur-sm">
                  {((stats.totalPending / stats.totalRevenue) * 100).toFixed(0)}%
                </div>
              </div>
              <p className="text-sm opacity-90 mb-1">Pendiente de Cobro</p>
              <p className="text-3xl lg:text-4xl font-bold mb-2">{formatCurrency(stats.totalPending)}</p>
              <p className="text-xs opacity-75">Por cobrar</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Bar Chart */}
          <motion.div
            variants={itemVariants}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 border border-gray-100 dark:border-gray-700"
          >
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-1">
                Top 5 Proyectos - Finanzas
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Comparativa de ingresos y pagos pendientes
              </p>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="dark:opacity-30" />
                <XAxis dataKey="name" className="dark:fill-gray-400" />
                <YAxis className="dark:fill-gray-400" />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value))}
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Legend />
                <Bar dataKey="pagado" fill="#10b981" name="Pagado" radius={[8, 8, 0, 0]} />
                <Bar dataKey="pendiente" fill="#ef4444" name="Pendiente" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Pie Chart */}
          <motion.div
            variants={itemVariants}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 border border-gray-100 dark:border-gray-700"
          >
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-1">
                Estado de Proyectos
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Distribución por estado de avance
              </p>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }: any) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Tendencia Mensual */}
        <motion.div
          variants={itemVariants}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 border border-gray-100 dark:border-gray-700 mb-8"
        >
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-1">
              Tendencia de Ingresos
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Evolución de ingresos en los últimos 6 meses
            </p>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="dark:opacity-30" />
              <XAxis dataKey="mes" className="dark:fill-gray-400" />
              <YAxis className="dark:fill-gray-400" />
              <Tooltip
                formatter={(value) => formatCurrency(Number(value))}
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  borderRadius: '12px',
                  border: 'none',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                }}
              />
              <Area
                type="monotone"
                dataKey="ingresos"
                stroke="#3b82f6"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorIngresos)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Recent Projects */}
        {projects.length > 0 && (
          <motion.div
            variants={itemVariants}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 border border-gray-100 dark:border-gray-700"
          >
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-1">
                Proyectos Recientes
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Últimos 5 proyectos actualizados
              </p>
            </div>
            <div className="space-y-4">
              {projects.slice(0, 5).map((project, index) => {
                const progress = project.stages && project.stages.length > 0
                  ? (project.stages.filter((s) => s.completed).length / project.stages.length) * 100
                  : 0;
                return (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.01 }}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl hover:shadow-md transition-all duration-200"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800 dark:text-white mb-1">
                        {project.name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{project.client}</p>
                      <div className="mt-3 w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 0.8, delay: index * 0.1 }}
                          className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2 rounded-full"
                        />
                      </div>
                    </div>
                    <div className="ml-6 text-right">
                      <p className="font-semibold text-gray-800 dark:text-white text-lg">
                        {formatCurrency(Number(project.totalCost) || 0)}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {(isNaN(progress) ? 0 : progress).toFixed(0)}% completado
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>

      {/* Onboarding Tooltip - Solo se muestra si hay proyectos */}
      {projects.length > 0 && <OnboardingTooltip />}
    </motion.div>
  );
};
