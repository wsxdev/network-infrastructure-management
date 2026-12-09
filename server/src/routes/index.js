import { Router } from 'express';
import authRouter from './auth.routes.js';
import userRouter from './user.routes.js';

const apiRouter = Router();

/**
 * Endpoint base de comprobación de salud del servidor (Health Check).
 * Proporciona verificación instantánea del estado del servicio backend.
 */
apiRouter.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    message: 'NetMonitor API Base Operativa',
    timestamp: new Date().toISOString()
  });
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/users', userRouter);

export default apiRouter;
