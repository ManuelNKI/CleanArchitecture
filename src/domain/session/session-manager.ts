interface SessionData {
  email: string;
  password: string;
  timestamp: Date;
}

export class SessionManager {
  private static instance: SessionManager;
  private sessionData: SessionData | null = null;

  private constructor() {
  }

  public static getInstance(): SessionManager {
    if (!SessionManager.instance) {
      SessionManager.instance = new SessionManager();
    }
    return SessionManager.instance;
  }

  public setCredentials(email: string, password: string): void {
    this.sessionData = {
      email,
      password,
      timestamp: new Date(),
    };
  }

  public getCredentials(): SessionData | null {
    return this.sessionData;
  }

  public hasActiveSession(): boolean {
    return this.sessionData !== null;
  }

  public clearSession(): void {
    this.sessionData = null;
  }

  public getEmail(): string | null {
    return this.sessionData?.email ?? null;
  }

  public getSessionTimestamp(): Date | null {
    return this.sessionData?.timestamp ?? null;
  }

  public updatePassword(newPassword: string): void {
    if (this.sessionData) {
      this.sessionData.password = newPassword;
      this.sessionData.timestamp = new Date();
    }
  }
}
