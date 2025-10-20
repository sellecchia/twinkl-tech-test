import { Router } from 'express';

import baseRoutes from './base.routes';
import userRoutes from './user.routes';

const router = Router();

router.use('/', baseRoutes);
router.use('/users', userRoutes);

export default router;
