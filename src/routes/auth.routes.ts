import AuthController from '@/api/controllers/authController';
import authValidator from '@/api/midlewares/authValidator';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';

const authRouter = Router();
const authController = new AuthController();

// Dificulta tentativas de adivinhar senhas: 20 logins a cada 15 minutos por IP.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: {
    error: 'Muitas tentativas de login. Tente novamente em alguns minutos.',
  },
});

authRouter.post('/', loginLimiter, authValidator, authController.create);

export default authRouter;
