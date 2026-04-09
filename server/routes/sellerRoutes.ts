import express from 'express';
import { sellerService } from '../services/sellerService';
import { propertyController } from '../controllers/propertyController';
import { upload } from '../lib/cloudinary';

const router = express.Router();

router.get('/stats/:sellerId', async (req, res) => {
  try {
    const stats = await sellerService.getDashboardStats(req.params.sellerId);
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/properties', propertyController.getSellerProperties);
router.post('/properties', upload.array('images', 10), propertyController.createProperty);

router.patch('/properties/:id', propertyController.updateProperty);

router.delete('/properties/:id', propertyController.deleteProperty);

router.get('/requests/:sellerId', async (req, res) => {
  try {
    const requests = await sellerService.getBuyerRequests(req.params.sellerId);
    res.json(requests);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
