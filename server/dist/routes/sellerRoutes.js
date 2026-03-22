"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const sellerService_1 = require("../services/sellerService");
const propertyController_1 = require("../controllers/propertyController");
const cloudinary_1 = require("../lib/cloudinary");
const router = express_1.default.Router();
// Dashboard stats
router.get('/stats/:sellerId', async (req, res) => {
    try {
        const stats = await sellerService_1.sellerService.getDashboardStats(req.params.sellerId);
        res.json(stats);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// My listings
router.get('/properties', propertyController_1.propertyController.getSellerProperties);
// Add property (with multi-image upload)
router.post('/properties', cloudinary_1.upload.array('images', 10), propertyController_1.propertyController.createProperty);
// Update property
router.patch('/properties/:id', async (req, res) => {
    try {
        const property = await sellerService_1.sellerService.updateProperty(req.params.id, req.body);
        res.json(property);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Delete property
router.delete('/properties/:id', async (req, res) => {
    try {
        await sellerService_1.sellerService.deleteProperty(req.params.id);
        res.status(204).send();
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Buyer requests
router.get('/requests/:sellerId', async (req, res) => {
    try {
        const requests = await sellerService_1.sellerService.getBuyerRequests(req.params.sellerId);
        res.json(requests);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
exports.default = router;
