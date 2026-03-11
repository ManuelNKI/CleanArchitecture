import { SessionManager } from "./session-manager";

describe("SessionManager Singleton Pattern", () => {
  
  beforeEach(() => {
    // Clear session before each test
    SessionManager.getInstance().clearSession();
  });

  test("should return the same instance (Singleton)", () => {
    const instance1 = SessionManager.getInstance();
    const instance2 = SessionManager.getInstance();

    expect(instance1).toBe(instance2);
  });

  test("should store and retrieve credentials", () => {
    const sessionManager = SessionManager.getInstance();
    
    sessionManager.setCredentials("test@example.com", "password123");
    
    const credentials = sessionManager.getCredentials();
    
    expect(credentials).not.toBeNull();
    expect(credentials?.email).toBe("test@example.com");
    expect(credentials?.password).toBe("password123");
    expect(credentials?.timestamp).toBeInstanceOf(Date);
  });

  test("should indicate active session when credentials are stored", () => {
    const sessionManager = SessionManager.getInstance();
    
    expect(sessionManager.hasActiveSession()).toBe(false);
    
    sessionManager.setCredentials("test@example.com", "password123");
    
    expect(sessionManager.hasActiveSession()).toBe(true);
  });

  test("should clear session data", () => {
    const sessionManager = SessionManager.getInstance();
    
    sessionManager.setCredentials("test@example.com", "password123");
    expect(sessionManager.hasActiveSession()).toBe(true);
    
    sessionManager.clearSession();
    
    expect(sessionManager.hasActiveSession()).toBe(false);
    expect(sessionManager.getCredentials()).toBeNull();
  });

  test("should get only email from session", () => {
    const sessionManager = SessionManager.getInstance();
    
    sessionManager.setCredentials("test@example.com", "password123");
    
    expect(sessionManager.getEmail()).toBe("test@example.com");
  });

  test("should return null when no session exists", () => {
    const sessionManager = SessionManager.getInstance();
    
    expect(sessionManager.getEmail()).toBeNull();
    expect(sessionManager.getCredentials()).toBeNull();
    expect(sessionManager.getSessionTimestamp()).toBeNull();
  });

  test("should update password in existing session", () => {
    const sessionManager = SessionManager.getInstance();
    
    sessionManager.setCredentials("test@example.com", "oldPassword");
    const oldTimestamp = sessionManager.getSessionTimestamp();
    
    // Wait a bit to ensure timestamp changes
    setTimeout(() => {
      sessionManager.updatePassword("newPassword");
      
      const credentials = sessionManager.getCredentials();
      expect(credentials?.password).toBe("newPassword");
      expect(credentials?.email).toBe("test@example.com");
      expect(credentials?.timestamp).not.toBe(oldTimestamp);
    }, 10);
  });

  test("should maintain session across multiple accesses", () => {
    const sessionManager1 = SessionManager.getInstance();
    sessionManager1.clearSession(); // Clear any previous state
    sessionManager1.setCredentials("test@example.com", "securePass");
    
    const sessionManager2 = SessionManager.getInstance();
    const credentials = sessionManager2.getCredentials();
    
    expect(credentials?.email).toBe("test@example.com");
    expect(credentials?.password).toBe("securePass");
  });
});
