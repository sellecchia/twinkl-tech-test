import { Router } from 'express';

import { UserController } from '../controllers';

const router = Router();

router.post('/', UserController.createUser);
router.get('/:userID', UserController.getUser);

export default router;
