import express from 'express';
import {
  createOffer,
  getSingleOffer,
  getAllOffers,
  updateOffer,
  deleteOffer,
} from '../controllers/offerController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const offerRouter = express.Router();

offerRouter.get('/', getAllOffers);
offerRouter.get('/:id', getSingleOffer);
offerRouter.post('/', protectAdmin, createOffer);
offerRouter.put('/:id', protectAdmin, updateOffer);
offerRouter.delete('/:id', protectAdmin, deleteOffer);

export default offerRouter;
