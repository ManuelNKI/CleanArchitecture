# Implementación de Singleton para Gestión de Sesión de Login

## 📋 Descripción

Se ha implementado el patrón **Singleton** siguiendo los principios de **Clean Architecture** para gestionar las credenciales de usuario durante toda la sesión de la aplicación.

## 🏗️ Arquitectura

### Capas Implementadas

```
src/
├── domain/
│   ├── session/
│   │   ├── session-manager.ts          # ⭐ Singleton Pattern
│   │   └── session-manager.test.ts     # Tests del Singleton
│   └── use-cases/
│       └── auth/
│           ├── login-user.use-case.ts  # Modificado: Guarda credenciales
│           ├── get-session.use-case.ts # Nuevo: Obtiene sesión
│           └── clear-session.use-case.ts # Nuevo: Limpia sesión
└── presentation/
    └── auth/
        ├── controller.ts               # Modificado: Nuevos endpoints
        └── routes.ts                   # Modificado: Nuevas rutas
```

## 🎯 Patrón Singleton

### Características Implementadas

1. **Constructor Privado**: Previene la creación directa de instancias
2. **Instancia Única**: Solo existe una instancia durante toda la aplicación
3. **Acceso Global**: Método `getInstance()` para obtener la instancia
4. **Gestión de Estado**: Almacena email, password y timestamp

### Código del Singleton

```typescript
export class SessionManager {
  private static instance: SessionManager;
  private sessionData: SessionData | null = null;

  private constructor() {}

  public static getInstance(): SessionManager {
    if (!SessionManager.instance) {
      SessionManager.instance = new SessionManager();
    }
    return SessionManager.instance;
  }

  // ... métodos públicos
}
```

## 📡 Endpoints API

### Nuevos Endpoints Agregados

#### 1. Obtener Información de Sesión
```http
GET /api/auth/session
```

**Respuesta:**
```json
{
  "email": "user@example.com",
  "hasActiveSession": true,
  "sessionTimestamp": "2025-11-02T10:30:00.000Z"
}
```

#### 2. Cerrar Sesión (Logout)
```http
POST /api/auth/logout
```

**Respuesta:**
```json
{
  "message": "Session cleared successfully"
}
```

#### 3. Login (Modificado)
```http
POST /api/auth/login
```

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Cambios:** Ahora guarda automáticamente las credenciales en el Singleton al hacer login exitoso.

## 🔧 Métodos del SessionManager

| Método | Descripción |
|--------|-------------|
| `getInstance()` | Obtiene la instancia única del Singleton |
| `setCredentials(email, password)` | Almacena credenciales en la sesión |
| `getCredentials()` | Obtiene todas las credenciales almacenadas |
| `hasActiveSession()` | Verifica si existe una sesión activa |
| `clearSession()` | Limpia todos los datos de sesión |
| `getEmail()` | Obtiene solo el email de la sesión |
| `getSessionTimestamp()` | Obtiene la fecha/hora de inicio de sesión |
| `updatePassword(newPassword)` | Actualiza solo la contraseña |

## 💡 Uso en el Código

### En Use Cases (Capa de Dominio)

```typescript
// Login Use Case
import { SessionManager } from "../../session/session-manager";

export class LoginUser implements LoginUserUseCase {
  async execute(loginUserDto: LoginUserDto): Promise<UserToken> {
    // Guardar credenciales en el Singleton
    const sessionManager = SessionManager.getInstance();
    sessionManager.setCredentials(loginUserDto.email, loginUserDto.password);
    
    // ... resto de la lógica de login
  }
}
```

### En Controllers (Capa de Presentación)

```typescript
// Obtener información de sesión
getSession = (req: Request, res: Response) => {
  const sessionInfo = new GetSession().execute();
  res.json(sessionInfo);
};

// Cerrar sesión
logout = (req: Request, res: Response) => {
  new ClearSession().execute();
  res.json({ message: "Session cleared successfully" });
};
```

## ✅ Beneficios de esta Implementación

1. **Singleton Pattern**: Garantiza una única instancia de gestión de sesión
2. **Clean Architecture**: Separa responsabilidades por capas
3. **Reutilización**: La sesión está disponible en toda la aplicación
4. **Encapsulación**: Los datos de sesión están protegidos
5. **Testeable**: Incluye tests completos del Singleton
6. **Mantenible**: Código organizado y documentado

## 🧪 Tests

Ejecutar los tests del Singleton:

```bash
npm test session-manager.test.ts
```

Los tests cubren:
- ✅ Verificación de instancia única (Singleton)
- ✅ Almacenamiento y recuperación de credenciales
- ✅ Detección de sesión activa
- ✅ Limpieza de sesión
- ✅ Obtención de datos específicos (email, timestamp)
- ✅ Actualización de contraseña
- ✅ Persistencia entre múltiples accesos

## 🔒 Consideraciones de Seguridad

⚠️ **IMPORTANTE**: Esta implementación almacena credenciales en memoria para propósitos de demostración del patrón Singleton. En un entorno de producción:

1. **NO** almacenar contraseñas en texto plano
2. Usar tokens JWT en lugar de credenciales
3. Implementar expiración de sesión
4. Considerar almacenamiento seguro (Redis, sessions, etc.)
5. Aplicar HTTPS en producción

## 📝 Ejemplo de Flujo Completo

1. **Usuario hace login**
   ```
   POST /api/auth/login
   → LoginUser.execute()
   → SessionManager.setCredentials()
   → Retorna token JWT
   ```

2. **Verificar sesión activa**
   ```
   GET /api/auth/session
   → GetSession.execute()
   → SessionManager.getCredentials()
   → Retorna información de sesión
   ```

3. **Usuario hace logout**
   ```
   POST /api/auth/logout
   → ClearSession.execute()
   → SessionManager.clearSession()
   → Sesión eliminada
   ```

## 🎓 Principios de Clean Architecture Aplicados

- **Independencia de Frameworks**: El Singleton está en la capa de dominio
- **Testeable**: Tests unitarios sin dependencias externas
- **Independencia de UI**: La lógica está separada de la presentación
- **Independencia de Base de Datos**: No depende de ninguna BD específica
- **Regla de Dependencia**: Las capas externas dependen de las internas

## 📚 Referencias

- [Clean Architecture - Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Singleton Pattern - Design Patterns](https://refactoring.guru/design-patterns/singleton)

---

✨ **Implementado siguiendo Clean Architecture y mejores prácticas de TypeScript**
