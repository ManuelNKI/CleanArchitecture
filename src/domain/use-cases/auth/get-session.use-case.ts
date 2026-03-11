import { SessionManager } from "../../session/session-manager";

interface SessionInfo {
  email: string;
  hasActiveSession: boolean;
  sessionTimestamp: Date | null;
}

interface GetSessionUseCase {
  execute(): SessionInfo;
}

/**
 * GetSession Use Case
 * 
 * Retrieves current session information using the SessionManager singleton
 * Following Clean Architecture principles
 */
export class GetSession implements GetSessionUseCase {
  constructor() {}

  execute(): SessionInfo {
    const sessionManager = SessionManager.getInstance();
    const credentials = sessionManager.getCredentials();

    return {
      email: credentials?.email ?? "",
      hasActiveSession: sessionManager.hasActiveSession(),
      sessionTimestamp: sessionManager.getSessionTimestamp(),
    };
  }
}
