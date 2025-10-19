import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import type { Project } from '../types';

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('es-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const exportToPDF = (projects: Project[]) => {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(20);
  doc.text('Reporte de Proyectos', 14, 20);

  // Date
  doc.setFontSize(10);
  doc.text(`Generado: ${new Date().toLocaleDateString('es-ES')}`, 14, 28);

  // Summary
  const totalProjects = projects.length;
  const completedProjects = projects.filter((p) => {
    const progress = p.stages.filter((s) => s.completed).length / p.stages.length;
    return progress === 1;
  }).length;
  const totalRevenue = projects.reduce((sum, p) => sum + p.totalCost, 0);
  const totalPaid = projects.reduce((sum, p) => sum + p.amountPaid, 0);

  doc.setFontSize(12);
  doc.text('Resumen General', 14, 38);
  doc.setFontSize(10);
  doc.text(`Total de Proyectos: ${totalProjects}`, 14, 45);
  doc.text(`Proyectos Completados: ${completedProjects}`, 14, 51);
  doc.text(`Ingresos Totales: ${formatCurrency(totalRevenue)}`, 14, 57);
  doc.text(`Monto Cobrado: ${formatCurrency(totalPaid)}`, 14, 63);

  // Projects Table
  const tableData = projects.map((project) => {
    const progress = project.stages.length > 0
      ? (project.stages.filter((s) => s.completed).length / project.stages.length) * 100
      : 0;

    return [
      project.name,
      project.client,
      formatCurrency(project.totalCost),
      formatCurrency(project.amountPaid),
      formatCurrency(project.totalCost - project.amountPaid),
      `${progress.toFixed(0)}%`,
    ];
  });

  autoTable(doc, {
    head: [['Proyecto', 'Cliente', 'Total', 'Cobrado', 'Pendiente', 'Progreso']],
    body: tableData,
    startY: 70,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [79, 70, 229] },
  });

  doc.save(`proyectos_${new Date().getTime()}.pdf`);
};

export const exportToExcel = (projects: Project[]) => {
  const data = projects.map((project) => {
    const progress = project.stages.length > 0
      ? (project.stages.filter((s) => s.completed).length / project.stages.length) * 100
      : 0;

    return {
      'Proyecto': project.name,
      'Cliente': project.client,
      'Descripción': project.description || '',
      'Costo Total': project.totalCost,
      'Monto Cobrado': project.amountPaid,
      'Saldo Pendiente': project.totalCost - project.amountPaid,
      'Progreso (%)': progress.toFixed(2),
      'Prioridad': project.priority || 'N/A',
      'Fecha de Creación': new Date(project.createdAt).toLocaleDateString('es-ES'),
      'Fecha de Vencimiento': project.deadline ? new Date(project.deadline).toLocaleDateString('es-ES') : 'N/A',
      'Etapas Totales': project.stages.length,
      'Etapas Completadas': project.stages.filter((s) => s.completed).length,
      'Etiquetas': project.tags?.join(', ') || '',
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Proyectos');

  // Column widths
  const colWidths = [
    { wch: 25 }, // Proyecto
    { wch: 20 }, // Cliente
    { wch: 30 }, // Descripción
    { wch: 12 }, // Costo Total
    { wch: 12 }, // Monto Cobrado
    { wch: 15 }, // Saldo Pendiente
    { wch: 12 }, // Progreso
    { wch: 10 }, // Prioridad
    { wch: 18 }, // Fecha de Creación
    { wch: 18 }, // Fecha de Vencimiento
    { wch: 12 }, // Etapas Totales
    { wch: 15 }, // Etapas Completadas
    { wch: 20 }, // Etiquetas
  ];
  worksheet['!cols'] = colWidths;

  XLSX.writeFile(workbook, `proyectos_${new Date().getTime()}.xlsx`);
};
