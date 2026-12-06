import { verify, Secret } from 'jsonwebtoken';
import { NextFunction, Request, Response } from 'express';
import authConfig from '../utils/auth';

interface ITokenPayload {
  iat: number;
  exp: number;
  sub: string;
}

export default function isAuthenticated(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({ error: 'Token JWT ausente.' });
    return;
  }

  const [, token] = authHeader.split(' ');

  try {
    const decodedToken = verify(token, authConfig.jwt.secret as Secret);
    const { sub } = decodedToken as ITokenPayload;

    req.user = {
      id: Number(sub),
    };

    return next();
  } catch {
    res.status(401).json({ error: 'Token JWT inválido ou expirado.' });
  }
}
