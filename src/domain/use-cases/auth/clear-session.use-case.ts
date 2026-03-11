import { SessionManager } from "../../session/session-manager";

interface ClearSessionUseCase {
  execute(): void;
}

/**
 * ClearSession Use Case (Logout)
 * 
 * Clears all session data using the SessionManager singleton
 * Following Clean Architecture principles
 */
export class ClearSession implements ClearSessionUseCase {
  constructor() {}

  execute(): void {
    const sessionManager = SessionManager.getInstance();
    sessionManager.clearSession();
  }
}
