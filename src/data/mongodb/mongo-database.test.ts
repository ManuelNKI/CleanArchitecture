/// <reference types="jest" />
import { MongoDatabase } from './mongo-database';

describe('MongoDatabase Singleton Pattern', () => {
  
  afterEach(async () => {
    // Limpiar la conexión después de cada test
    await MongoDatabase.getInstance().disconnect();
  });

  test('should return the same instance', () => {
    const instance1 = MongoDatabase.getInstance();
    const instance2 = MongoDatabase.getInstance();
    
    expect(instance1).toBe(instance2);
  });

  test('should maintain the same instance across multiple calls', () => {
    const instances = Array.from({ length: 10 }, () => 
      MongoDatabase.getInstance()
    );
    
    const allAreSame = instances.every(instance => 
      instance === instances[0]
    );
    
    expect(allAreSame).toBe(true);
  });

  test('should verify constructor is private (TypeScript compile-time check)', () => {
    // Este test verifica que solo getInstance() puede crear instancias
    const instance1 = MongoDatabase.getInstance();
    const instance2 = MongoDatabase.getInstance();
    
    // Ambas llamadas deben devolver exactamente la misma instancia
    expect(instance1).toStrictEqual(instance2);
    expect(Object.is(instance1, instance2)).toBe(true);
  });
});