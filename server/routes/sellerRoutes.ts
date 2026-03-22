import express from 'express';
import { sellerService } from '../services/sellerService';
import { propertyController } from '../controllers/propertyController';
import { upload } from '../lib/cloudinary';

const router = express.Router();

// Dashboard stats
router.get('/stats/:sellerId', async (req, res) => {
  try {
    const stats = await sellerService.getDashboardStats(req.params.sellerId);
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// My listings
router.get('/properties', propertyController.getSellerProperties);

// Add property (with multi-image upload)
router.post('/properties', upload.array('images', 10), propertyController.createProperty);

// Update property
router.patch('/properties/:id', async (req, res) => {
  try {
    const property = await sellerService.updateProperty(req.params.id, req.body);
    res.json(property);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete property
router.delete('/properties/:id', async (req, res) => {
  try {
    await sellerService.deleteProperty(req.params.id);
    res.status(204).send();
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Buyer requests
router.get('/requests/:sellerId', async (req, res) => {
  try {
    const requests = await sellerService.getBuyerRequests(req.params.sellerId);
    res.json(requests);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
