"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const propertyController_1 = require("../controllers/propertyController");
const router = express_1.default.Router();
// Get all published properties for buyers
router.get('/', propertyController_1.propertyController.getAllPublishedProperties);
// Get specific property by ID
router.get('/:id', propertyController_1.propertyController.getPropertyById);
exports.default = router;
