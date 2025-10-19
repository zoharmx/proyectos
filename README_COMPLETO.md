# 🚀 ProjectHub - Aplicación Profesional de Gestión de Proyectos

Una aplicación web moderna y completa para gestionar proyectos con persistencia en tiempo real usando Firebase, diseñada con React, TypeScript y Tailwind CSS.

## ✨ Características Principales

### 🎯 Funcionalidades Core
- ✅ **Autenticación Completa**: Login/Registro con email y Google OAuth
- ✅ **Gestión de Proyectos**: CRUD completo con persistencia en tiempo real
- ✅ **Dashboard Interactivo**: Estadísticas visuales con gráficas (Recharts)
- ✅ **Seguimiento de Etapas**: Sistema de progreso por etapas personalizables
- ✅ **Gestión Financiera**: Registro de pagos y seguimiento de cobros
- ✅ **Exportación**: Genera reportes en PDF y Excel
- ✅ **Búsqueda y Filtros**: Filtrado avanzado por estado, prioridad, cliente
- ✅ **Modo Oscuro**: Tema claro/oscuro con persistencia

### 🎨 Diseño y UX
- 🎭 Animaciones fluidas con Framer Motion
- 🎨 Diseño moderno con Tailwind CSS
- 📱 Completamente responsive
- 🌙 Modo oscuro incluido
- 🔔 Notificaciones toast elegantes
- ⚡ Carga rápida y optimizada

### 📊 Dashboard Avanzado
- Estadísticas en tiempo real
- Gráficos de barras para finanzas
- Gráfico de pastel para estado de proyectos
- Métricas clave: proyectos totales, completados, ingresos, etc.
- Lista de proyectos recientes

### 💼 Gestión de Proyectos
- Crear, editar y eliminar proyectos
- Etapas personalizables con seguimiento
- Sistema de prioridades (Alta, Media, Baja)
- Fechas de vencimiento
- Etiquetas personalizadas
- Descripciones detalladas
- Historial de pagos

## 🛠️ Tecnologías Utilizadas

- **Frontend Framework**: React 19 + TypeScript
- **Estilos**: Tailwind CSS 3
- **Backend**: Firebase (Auth + Firestore)
- **Ruteo**: React Router DOM 7
- **Gráficas**: Recharts 3
- **Animaciones**: Framer Motion 12
- **Exportación**: jsPDF + xlsx
- **Iconos**: Lucide React
- **Notificaciones**: React Toastify
- **Utilidades**: date-fns
- **Build Tool**: Vite 7

## 📦 Instalación

### Requisitos Previos
- Node.js 18+ instalado
- Cuenta de Firebase

### Pasos de Instalación

1. **Clonar el repositorio**
```bash
git clone <tu-repositorio>
cd project-management-app
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar Firebase**

   a. Ve a [Firebase Console](https://console.firebase.google.com/)

   b. Crea un nuevo proyecto

   c. Habilita Authentication (Email/Password y Google)

   d. Crea una base de datos Firestore

   e. En la configuración del proyecto, copia las credenciales

4. **Configurar variables de entorno**

   Opción 1: Editar `src/config/firebase.ts` directamente con tus credenciales

   ```typescript
   const firebaseConfig = {
     apiKey: "TU_API_KEY",
     authDomain: "TU_AUTH_DOMAIN",
     projectId: "TU_PROJECT_ID",
     storageBucket: "TU_STORAGE_BUCKET",
     messagingSenderId: "TU_MESSAGING_SENDER_ID",
     appId: "TU_APP_ID"
   };
   ```

   Opción 2: Crear archivo `.env` (recomendado para producción)
   ```bash
   cp .env.example .env
   ```
   Luego edita `.env` con tus valores

5. **Configurar reglas de Firestore**

   En Firebase Console > Firestore Database > Rules, añade:

   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /projects/{projectId} {
         allow read, write: if request.auth != null &&
                             request.auth.uid == resource.data.userId;
         allow create: if request.auth != null &&
                          request.auth.uid == request.resource.data.userId;
       }
     }
   }
   ```

6. **Iniciar el servidor de desarrollo**
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## 🚀 Despliegue

### Despliegue con Firebase Hosting

1. **Instalar Firebase CLI**
```bash
npm install -g firebase-tools
```

2. **Login en Firebase**
```bash
firebase login
```

3. **Inicializar Firebase en el proyecto**
```bash
firebase init
```
Selecciona:
- Hosting
- Tu proyecto de Firebase
- Build directory: `dist`
- Single-page app: Yes
- GitHub deployment: Opcional

4. **Construir y desplegar**
```bash
npm run build
firebase deploy
```

### Despliegue con Vercel

1. Instala Vercel CLI:
```bash
npm i -g vercel
```

2. Despliega:
```bash
vercel
```

### Despliegue con Netlify

1. Construye el proyecto:
```bash
npm run build
```

2. Arrastra la carpeta `dist` a Netlify Drop

O usa Netlify CLI:
```bash
npm install -g netlify-cli
netlify deploy --prod
```

## 📁 Estructura del Proyecto

```
project-management-app/
├── src/
│   ├── components/
│   │   ├── Auth/
│   │   │   └── Login.tsx          # Componente de autenticación
│   │   ├── Dashboard/
│   │   │   ├── Dashboard.tsx      # Panel principal con estadísticas
│   │   │   └── StatsCard.tsx      # Tarjetas de estadísticas
│   │   ├── Layout/
│   │   │   └── Navbar.tsx         # Barra de navegación
│   │   └── Projects/
│   │       ├── Projects.tsx       # Vista principal de proyectos
│   │       ├── ProjectCard.tsx    # Tarjeta individual de proyecto
│   │       ├── ProjectModal.tsx   # Modal crear/editar proyecto
│   │       └── ProjectDetailModal.tsx # Modal de detalles
│   ├── hooks/
│   │   ├── useAuth.ts            # Hook de autenticación
│   │   └── useProjects.ts        # Hook de proyectos
│   ├── config/
│   │   └── firebase.ts           # Configuración de Firebase
│   ├── types/
│   │   └── index.ts              # Definiciones de tipos TypeScript
│   ├── utils/
│   │   └── export.ts             # Utilidades de exportación
│   ├── App.tsx                   # Componente raíz
│   ├── main.tsx                  # Punto de entrada
│   └── index.css                 # Estilos globales
├── public/
├── .env.example                  # Ejemplo de variables de entorno
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── vite.config.ts
└── README.md
```

## 🎮 Uso de la Aplicación

### 1. Autenticación
- Regístrate con email/contraseña o Google
- Las contraseñas deben tener mínimo 6 caracteres

### 2. Dashboard
- Vista general de todos tus proyectos
- Estadísticas financieras y de progreso
- Gráficos interactivos
- Proyectos recientes

### 3. Gestión de Proyectos

#### Crear Proyecto
1. Click en "Nuevo Proyecto"
2. Completa la información:
   - Nombre del proyecto *
   - Cliente *
   - Descripción
   - Costo total *
   - Fecha de vencimiento
   - Prioridad
   - Etiquetas
   - Etapas del proyecto *

#### Editar Proyecto
- Click en "Editar" en la tarjeta del proyecto
- Modifica los campos necesarios
- Guarda los cambios

#### Ver Detalles
- Click en "Ver" para abrir el modal de detalles
- Marca etapas como completadas
- Registra pagos
- Ve el historial financiero

#### Eliminar Proyecto
- Click en "Borrar"
- Confirma la eliminación

### 4. Filtros y Búsqueda
- **Búsqueda**: Por nombre, cliente o descripción
- **Estado**: Todos, Completados, En progreso, Pendientes
- **Prioridad**: Todas, Alta, Media, Baja
- **Ordenar**: Por fecha, nombre, progreso o costo

### 5. Exportación
- **PDF**: Genera reporte completo en PDF
- **Excel**: Exporta datos detallados a Excel

## 🎨 Personalización

### Colores
Edita `tailwind.config.js` para personalizar la paleta de colores:

```javascript
theme: {
  extend: {
    colors: {
      primary: '#4f46e5',
      // Añade tus colores personalizados
    }
  }
}
```

### Fuentes
Cambia la fuente en `index.html` y `tailwind.config.js`

## 🔒 Seguridad

- ✅ Autenticación requerida para todas las operaciones
- ✅ Reglas de Firestore para protección de datos
- ✅ Cada usuario solo ve sus propios proyectos
- ✅ Validación de datos en frontend y backend

## 📝 Scripts Disponibles

```bash
npm run dev          # Inicia servidor de desarrollo
npm run build        # Construye para producción
npm run preview      # Preview de build de producción
npm run lint         # Ejecuta ESLint
npm run deploy       # Construye y despliega a Firebase
```

## 🐛 Solución de Problemas

### Error de Firebase
- Verifica que las credenciales en `firebase.ts` sean correctas
- Asegúrate de haber habilitado Authentication y Firestore
- Revisa las reglas de seguridad de Firestore

### Errores de Build
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Problemas con Tailwind
- Asegúrate de que `tailwind.config.js` y `postcss.config.js` existan
- Verifica que `index.css` tenga las directivas de Tailwind

## 🤝 Contribución

Las contribuciones son bienvenidas. Por favor:
1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

## 👨‍💻 Autor

Creado con ❤️ usando Claude Code

## 🙏 Agradecimientos

- React Team
- Firebase Team
- Tailwind CSS
- Toda la comunidad open source

---

**¡Disfruta gestionando tus proyectos! 🎉**
