# ⚡ Configuración Rápida - 5 Minutos

## 🔥 Paso 1: Configurar Firebase (2 minutos)

1. Ve a https://console.firebase.google.com/
2. Click en "Agregar proyecto"
3. Nombre: `ProjectHub` (o el que prefieras)
4. Deshabilita Google Analytics (opcional) y crea el proyecto

### Habilitar Authentication
1. En el menú lateral > **Authentication** > "Comenzar"
2. Habilita **Email/Password** (activa ambas opciones)
3. Habilita **Google** (opcional pero recomendado)

### Crear Firestore Database
1. En el menú lateral > **Firestore Database** > "Crear base de datos"
2. Selecciona **Modo de producción**
3. Ubicación: Elige la más cercana a ti
4. Click en **Habilitar**

### Configurar Reglas de Seguridad
1. En Firestore > Pestaña **Reglas**
2. Reemplaza todo con:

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

3. Click en **Publicar**

### Obtener Credenciales
1. Configuración del proyecto (⚙️ junto al nombre del proyecto)
2. En "Tus apps" > Click en el ícono **</>** (Web)
3. Registra la app: `ProjectHub Web`
4. **¡Copia las credenciales!**

## 🔧 Paso 2: Configurar la Aplicación (1 minuto)

1. Abre el archivo `src/config/firebase.ts`

2. Reemplaza los valores con tus credenciales:

```typescript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "tu-proyecto.firebaseapp.com",
  projectId: "tu-proyecto",
  storageBucket: "tu-proyecto.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:xxxxxxxxxxxxxx"
};
```

## 🚀 Paso 3: Ejecutar (2 minutos)

```bash
# Ya instalaste las dependencias, solo ejecuta:
npm run dev
```

La aplicación se abrirá en http://localhost:5173

## ✅ Verificación

1. Crea una cuenta con email y contraseña
2. Crea tu primer proyecto
3. ¡Listo! 🎉

## 🐛 ¿Problemas?

### Error: Firebase not configured
- Verifica que copiaste las credenciales correctamente en `firebase.ts`

### Error: Permission denied
- Verifica las reglas de Firestore
- Asegúrate de estar autenticado

### Error al crear proyecto
- Verifica que Firestore esté habilitado
- Revisa la consola del navegador (F12) para más detalles

## 📚 Documentación Completa

Ver `README_COMPLETO.md` para instrucciones detalladas sobre:
- Todas las características
- Despliegue a producción
- Personalización avanzada
- Solución de problemas

---

**¿Listo para gestionar tus proyectos? ¡A trabajar! 💪**
