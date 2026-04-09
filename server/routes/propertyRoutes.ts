import express from 'express';
import { propertyController } from '../controllers/propertyController';

const router = express.Router();

// Get all published properties for buyers
router.get('/', propertyController.getAllPublishedProperties);

// Get specific property by ID
router.get('/:id', propertyController.getPropertyById);

export default router;
