/**
 * EJEMPLO DE USO DEL SINGLETON - SessionManager
 * 
 * Este archivo muestra cómo usar el patrón Singleton implementado
 * para gestionar la sesión de login en toda la aplicación.
 */

import { SessionManager } from "../domain";

// ============================================
// EJEMPLO 1: Uso Básico del Singleton
// ============================================
console.log("=== EJEMPLO 1: Uso Básico ===");

// Obtener la instancia única del Singleton
const sessionManager = SessionManager.getInstance();

// Guardar credenciales después del login
sessionManager.setCredentials("usuario@example.com", "password123");

// Verificar si hay sesión activa
console.log("¿Sesión activa?:", sessionManager.hasActiveSession()); // true

// Obtener credenciales guardadas
const credentials = sessionManager.getCredentials();
console.log("Credenciales:", credentials);

// ============================================
// EJEMPLO 2: Verificación de Singleton
// ============================================
console.log("\n=== EJEMPLO 2: Verificación de Singleton ===");

// Obtener otra "instancia" - debe ser la misma
const otraInstancia = SessionManager.getInstance();

// Verificar que es la misma instancia
console.log("¿Es la misma instancia?:", sessionManager === otraInstancia); // true

// Las credenciales siguen disponibles
console.log("Email desde otra instancia:", otraInstancia.getEmail());

// ============================================
// EJEMPLO 3: Obtener Datos Específicos
// ============================================
console.log("\n=== EJEMPLO 3: Obtener Datos Específicos ===");

const session = SessionManager.getInstance();

console.log("Email:", session.getEmail());
console.log("Timestamp:", session.getSessionTimestamp());

// ============================================
// EJEMPLO 4: Actualizar Contraseña
// ============================================
console.log("\n=== EJEMPLO 4: Actualizar Contraseña ===");

session.updatePassword("nuevoPassword456");
console.log("Contraseña actualizada:", session.getCredentials()?.password);

// ============================================
// EJEMPLO 5: Cerrar Sesión (Logout)
// ============================================
console.log("\n=== EJEMPLO 5: Cerrar Sesión ===");

session.clearSession();
console.log("¿Sesión activa después de logout?:", session.hasActiveSession()); // false
console.log("Credenciales después de logout:", session.getCredentials()); // null

// ============================================
// EJEMPLO 6: Uso en diferentes partes del código
// ============================================
console.log("\n=== EJEMPLO 6: Uso en diferentes funciones ===");

function loginEnControlador() {
  const sm = SessionManager.getInstance();
  sm.setCredentials("nuevo@user.com", "pass789");
  console.log("Login exitoso en controlador");
}

function verificarSesionEnMiddleware() {
  const sm = SessionManager.getInstance();
  if (sm.hasActiveSession()) {
    console.log("Usuario autenticado:", sm.getEmail());
    return true;
  }
  console.log("No hay sesión activa");
  return false;
}

function logoutEnControlador() {
  const sm = SessionManager.getInstance();
  sm.clearSession();
  console.log("Sesión cerrada en controlador");
}

// Simular flujo completo
loginEnControlador();
verificarSesionEnMiddleware();
logoutEnControlador();
verificarSesionEnMiddleware();

// ============================================
// EJEMPLO 7: Uso con Use Cases (Clean Architecture)
// ============================================
console.log("\n=== EJEMPLO 7: Integración con Use Cases ===");

// Simulación de cómo se usa en LoginUser Use Case
class SimulatedLoginUseCase {
  execute(email: string, password: string) {
    // Guardar en el Singleton al hacer login
    const sessionManager = SessionManager.getInstance();
    sessionManager.setCredentials(email, password);
    
    console.log("Login ejecutado - Credenciales guardadas en Singleton");
    return { success: true, email };
  }
}

// Simulación de cómo se usa en GetSession Use Case
class SimulatedGetSessionUseCase {
  execute() {
    const sessionManager = SessionManager.getInstance();
    const credentials = sessionManager.getCredentials();
    
    return {
      email: credentials?.email ?? "",
      hasActiveSession: sessionManager.hasActiveSession(),
      timestamp: sessionManager.getSessionTimestamp(),
    };
  }
}

// Usar los Use Cases
const loginUseCase = new SimulatedLoginUseCase();
loginUseCase.execute("test@domain.com", "secure123");

const getSessionUseCase = new SimulatedGetSessionUseCase();
console.log("Información de sesión:", getSessionUseCase.execute());

console.log("\n=== FIN DE EJEMPLOS ===");
