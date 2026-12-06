
import express from 'express';

import {
  subscribePush,
  unsubscribePush,
  testPush
} from '../controllers/pushController.js';

const router = express.Router();

router.post('/subscribe', subscribePush);
router.post('/unsubscribe', unsubscribePush);
router.post('/test', testPush);

export default router;
