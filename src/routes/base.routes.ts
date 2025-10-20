import { Router } from 'express';

import { BaseController } from '../controllers';

const router = Router();

router.get('/', BaseController.getStatus);

export default router;
