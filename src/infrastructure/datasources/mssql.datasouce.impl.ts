import { MssqlConnection } from "../../data/mssql/mssql-database";
import { MssqlUserRecord } from "../../data/mssql/user.model";
import { BcryptAdapter } from "../../config";
import {
  AuthDatasource,
  CustomError,
  LoginUserDto,
  RegisterUserDto,
  UserEntity,
} from "../../domain";
import { UserMapper } from "../mappers/user.mapper";

type HashFunction = (password: string) => string;
type CompareFunction = (password: string, hashed: string) => boolean;

// Implementación específica de AuthDatasource para MSSQL
export class MssqlAuthDatasourceImpl implements AuthDatasource {
  constructor(
    private readonly hashPassword: HashFunction = BcryptAdapter.hash,
    private readonly comparePassword: CompareFunction = BcryptAdapter.compare
  ) {
    // Asegúrate de que la conexión se haya inicializado en app.ts o similar
  }

  async login(loginUserDto: LoginUserDto): Promise<UserEntity> {
    const { email, password } = loginUserDto;

    try {
      // 1. Buscar al usuario por email de forma segura
      const userRecords = await MssqlConnection.query<MssqlUserRecord>(
        `SELECT * FROM Users WHERE email = @email AND is_active = 1`,
        { email }
      );

      const user = userRecords[0];

      // Si no hay usuario, lanzamos error genérico por seguridad
      if (!user) throw CustomError.badRequest("Invalid credentials");

      // 2. Comparar la contraseña hasheada
      const isMatching = this.comparePassword(password, user.password);
      if (!isMatching) throw CustomError.badRequest("Invalid credentials");

      // 3. Mapear el registro de la DB a la Entidad de Dominio
      return UserMapper.userEntityFromObject(user);
    } catch (error) {
      // Manejar errores de la DB o errores de negocio
      if (error instanceof CustomError) throw error;
      console.error("MSSQL Login Error:", error);
      throw CustomError.internalServer(
        "Database operation failed during login"
      );
    }
  }

  async register(registerUserDto: RegisterUserDto): Promise<UserEntity> {
    const { name, email, password } = registerUserDto;

    try {
      // 1. Verificar si el correo existe
      const existResult = await MssqlConnection.query<MssqlUserRecord>(
        `SELECT id FROM Users WHERE email = @email`,
        { email }
      );

      if (existResult.length > 0)
        throw CustomError.badRequest("User already exists");

      // 2. Hash de contraseña
      const hashedPassword = this.hashPassword(password);

      // 3. Insertar nuevo usuario y obtener el registro recién insertado
      const insertResult = await MssqlConnection.query<MssqlUserRecord>(
        `
                INSERT INTO Users (name, email, password, is_active)
                OUTPUT INSERTED.* VALUES (@name, @email, @hashedPassword, 1);
                `,
        {
          name,
          email,
          hashedPassword,
        }
      );

      const newUser = insertResult[0];

      if (!newUser) {
        throw CustomError.internalServer(
          "User registration failed: No record returned."
        );
      }

      // 4. Mapear la respuesta a nuestra entidad
      return UserMapper.userEntityFromObject(newUser);
    } catch (error) {
      if (error instanceof CustomError) throw error;
      console.error("MSSQL Register Error:", error);
      throw CustomError.internalServer(
        "Database operation failed during registration"
      );
    }
  }
}
