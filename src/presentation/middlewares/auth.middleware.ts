import { NextFunction, Request, Response } from "express";
import { JwtAdapter } from "../../config";


export class AuthMiddleware {

  static validateJWT = async (req: Request, res: Response, next: NextFunction) => {

    const authorization = req.header('Authorization');
    if (!authorization) return res.status(401).json({ error: 'No token provided' });
    if (!authorization.startsWith('Bearer ')) return res.status(401).json({ error: 'Invalid Bearer token' });

  // Evitar usar Array.prototype.at para compatibilidad con versiones antiguas de Node
  const parts = authorization.split(' ');
  const token = (parts.length > 1 ? parts[1] : '') || '';

    try {
      const payload = await JwtAdapter.validateToken(token);
      if (!payload) return res.status(401).json({ error: 'Invalid or expired token' });

      // No usar req.body en GET (puede ser undefined). Anexamos propiedades al objeto req
      (req as any).token = token;
      (req as any).payload = payload;

      next();
    } catch (error) {
      console.log(error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}