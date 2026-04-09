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
router.get('/stats/:sellerId', async (req, res) => {
    try {
        const stats = await sellerService_1.sellerService.getDashboardStats(req.params.sellerId);
        res.json(stats);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.get('/properties', propertyController_1.propertyController.getSellerProperties);
router.post('/properties', cloudinary_1.upload.array('images', 10), propertyController_1.propertyController.createProperty);
router.patch('/properties/:id', propertyController_1.propertyController.updateProperty);
router.delete('/properties/:id', propertyController_1.propertyController.deleteProperty);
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
