import { NextFunction, Request, Response } from "express";
import { JwtAdapter } from "../../config";
import { MssqlConnection } from "../../data/mssql/mssql-database";
import { UserMapper } from "../../infrastructure";
import { MssqlUserRecord } from "../../data/mssql";


export class AuthMiddleware {

  static validateJWT = async (req: Request, res: Response, next: NextFunction) => {

    const authorization = req.header('Authorization');
    if (!authorization) return res.status(401).json({ error: 'No token provided' });
    if (!authorization.startsWith('Bearer ')) return res.status(401).json({ error: 'Invalid Bearer token' });

  // Evitar usar Array.prototype.at para compatibilidad con versiones antiguas de Node
  const parts = authorization.split(' ');
  const token = (parts.length > 1 ? parts[1] : '') || '';

    try {
      const payload = await JwtAdapter.validateToken<{ id: string }>(token);
      if (!payload) return res.status(401).json({ error: 'Invalid or expired token' });

      // Obtener usuario desde MSSQL por id numérico
      const userRecords = await MssqlConnection.query<MssqlUserRecord>(
        `SELECT * FROM Users WHERE id = @id AND is_active = 1`,
        { id: Number(payload.id) }
      );
      const dbUser = userRecords[0];
      if (!dbUser) return res.status(401).json({ error: 'Invalid token - User not found' });

      // Mapear a entidad y sanitizar (no exponer password)
      const userEntity = UserMapper.userEntityFromObject(dbUser);
      const { password, ...safeUser } = userEntity as any;

      (req as any).user = safeUser;

      next();
    } catch (error) {
      console.log(error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}