"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.propertyController = void 0;
const negotiationModels_1 = require("../models/negotiationModels");
const uuid_1 = require("uuid");
const mongoDb_1 = require("../lib/mongoDb");
const db_1 = require("../lib/db");
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400&h=300&fit=crop';
function parseJsonField(value, fallback) {
    if (!value)
        return fallback;
    if (typeof value !== 'string')
        return value;
    try {
        return JSON.parse(value);
    }
    catch {
        return fallback;
    }
}
function normalizeSqliteProperty(row) {
    return {
        id: row.id,
        title: row.title,
        price: row.price,
        numericPrice: Number(row.numericPrice ?? 0),
        location: parseJsonField(row.location, { city: '', state: '' }),
        beds: Number(row.beds ?? 0),
        baths: Number(row.baths ?? 0),
        sqft: String(row.sqft ?? ''),
        image: row.image,
        images: parseJsonField(row.images, row.image ? [row.image] : []),
        status: (row.status ?? 'draft'),
        seller_id: row.sellerId,
        description: row.description ?? '',
        amenities: parseJsonField(row.amenities, []),
        specs: parseJsonField(row.specs, undefined),
        legalInfo: row.legalInfo ?? undefined,
        views: Number(row.views ?? 0),
        saves: Number(row.saves ?? 0),
        inquiries: Number(row.inquiries ?? 0),
        createdAt: row.createdAt ?? undefined,
        updatedAt: row.updatedAt ?? undefined
    };
}
async function getFallbackProperties(whereClause = '', params = []) {
    const db = await (0, db_1.openDb)();
    const rows = await db.all(`SELECT * FROM properties ${whereClause} ORDER BY datetime(createdAt) DESC, id DESC`, params);
    return rows.map(normalizeSqliteProperty);
}
async function getFallbackPropertyById(id) {
    const db = await (0, db_1.openDb)();
    const row = await db.get('SELECT * FROM properties WHERE id = ?', [id]);
    return row ? normalizeSqliteProperty(row) : null;
}
async function deleteFallbackProperty(id) {
    const db = await (0, db_1.openDb)();
    const result = await db.run('DELETE FROM properties WHERE id = ?', [id]);
    return (result.changes ?? 0) > 0;
}
async function updateFallbackProperty(id, updates) {
    const db = await (0, db_1.openDb)();
    const existing = await getFallbackPropertyById(id);
    if (!existing) {
        return null;
    }
    const merged = {
        ...existing,
        ...updates,
        location: updates.location ?? existing.location,
        images: updates.images ?? existing.images,
        amenities: updates.amenities ?? existing.amenities,
        specs: updates.specs ?? existing.specs,
        updatedAt: new Date().toISOString()
    };
    await db.run(`UPDATE properties
     SET title = ?, price = ?, numericPrice = ?, location = ?, beds = ?, baths = ?, sqft = ?,
         image = ?, images = ?, status = ?, description = ?, amenities = ?, specs = ?,
         legalInfo = ?, views = ?, saves = ?, inquiries = ?, updatedAt = ?, sellerId = ?
     WHERE id = ?`, [
        merged.title,
        merged.price,
        merged.numericPrice,
        JSON.stringify(merged.location),
        merged.beds,
        merged.baths,
        merged.sqft,
        merged.image,
        JSON.stringify(merged.images),
        merged.status,
        merged.description,
        JSON.stringify(merged.amenities),
        merged.specs ? JSON.stringify(merged.specs) : null,
        merged.legalInfo ?? null,
        merged.views,
        merged.saves,
        merged.inquiries,
        merged.updatedAt,
        merged.seller_id,
        id
    ]);
    return merged;
}
function buildPropertyPayload(req) {
    const files = req.files ?? [];
    const rawLocation = parseJsonField(req.body.location, {});
    const numericPrice = Number(String(req.body.numericPrice ?? req.body.price ?? '').replace(/[^0-9.]/g, ''));
    const statusInput = String(req.body.status ?? 'draft').trim().toLowerCase();
    const imageUrls = files.map((file) => file.path || FALLBACK_IMAGE);
    const status = statusInput === 'published' || statusInput === 'sold' ? statusInput : 'draft';
    return {
        id: `prop-${(0, uuid_1.v4)().slice(0, 8)}`,
        title: String(req.body.title ?? '').trim(),
        price: String(req.body.price ?? '').trim() || `Rs. ${numericPrice.toLocaleString('en-IN')}`,
        numericPrice,
        location: {
            city: String(rawLocation.city ?? '').trim(),
            state: String(rawLocation.state ?? '').trim(),
            coordinates: rawLocation.coordinates
        },
        beds: Number(req.body.beds ?? 0),
        baths: Number(req.body.baths ?? 0),
        sqft: String(req.body.sqft ?? '').trim(),
        image: imageUrls[0] ?? FALLBACK_IMAGE,
        images: imageUrls,
        status,
        seller_id: String(req.body.seller_id ?? '').trim(),
        description: String(req.body.description ?? '').trim(),
        amenities: parseJsonField(req.body.amenities, []).filter(Boolean),
        specs: parseJsonField(req.body.specs, undefined),
        legalInfo: String(req.body.legalInfo ?? '').trim() || undefined,
        views: 0,
        saves: 0,
        inquiries: 0
    };
}
function validateProperty(payload) {
    if (!payload.title)
        return 'Title is required.';
    if (!payload.numericPrice || payload.numericPrice <= 0)
        return 'Price is required.';
    if (!payload.location.city || !payload.location.state)
        return 'Location is required.';
    if (payload.images.length === 0)
        return 'At least one image is required.';
    if (!payload.seller_id)
        return 'seller_id is required.';
    return null;
}
exports.propertyController = {
    async createProperty(req, res) {
        try {
            const propertyData = buildPropertyPayload(req);
            const validationError = validateProperty(propertyData);
            if (validationError) {
                return res.status(400).json({ success: false, error: validationError });
            }
            if (!mongoDb_1.isMongoConnected) {
                const db = await (0, db_1.openDb)();
                const now = new Date().toISOString();
                await db.run(`INSERT INTO properties (
            id, title, price, numericPrice, location, beds, baths, sqft, image, images, status,
            description, amenities, specs, legalInfo, views, saves, inquiries, createdAt, updatedAt, sellerId
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                    propertyData.id,
                    propertyData.title,
                    propertyData.price,
                    propertyData.numericPrice,
                    JSON.stringify(propertyData.location),
                    propertyData.beds,
                    propertyData.baths,
                    propertyData.sqft,
                    propertyData.image,
                    JSON.stringify(propertyData.images),
                    propertyData.status,
                    propertyData.description,
                    JSON.stringify(propertyData.amenities),
                    propertyData.specs ? JSON.stringify(propertyData.specs) : null,
                    propertyData.legalInfo ?? null,
                    propertyData.views,
                    propertyData.saves,
                    propertyData.inquiries,
                    now,
                    now,
                    propertyData.seller_id
                ]);
                return res.status(201).json({
                    success: true,
                    property: { ...propertyData, createdAt: now, updatedAt: now },
                    message: propertyData.status === 'published' ? 'Property published successfully.' : 'Property saved as draft.'
                });
            }
            const newProperty = new negotiationModels_1.Property(propertyData);
            await newProperty.save();
            return res.status(201).json({
                success: true,
                property: newProperty,
                message: propertyData.status === 'published' ? 'Property published successfully.' : 'Property saved as draft.'
            });
        }
        catch (error) {
            console.error('Error creating property:', error);
            return res.status(500).json({ success: false, error: error.message });
        }
    },
    async getSellerProperties(req, res) {
        try {
            const { sellerId } = req.query;
            if (!sellerId) {
                return res.status(400).json({ success: false, error: 'sellerId is required' });
            }
            if (!mongoDb_1.isMongoConnected) {
                const properties = await getFallbackProperties('WHERE sellerId = ?', [String(sellerId)]);
                return res.json(properties);
            }
            const properties = await negotiationModels_1.Property.find({ seller_id: sellerId }).sort({ createdAt: -1 });
            return res.json(properties);
        }
        catch (error) {
            return res.status(500).json({ success: false, error: error.message });
        }
    },
    async getAllPublishedProperties(_req, res) {
        try {
            if (!mongoDb_1.isMongoConnected) {
                const properties = await getFallbackProperties("WHERE status = 'published'");
                return res.json(properties);
            }
            const properties = await negotiationModels_1.Property.find({ status: 'published' }).sort({ createdAt: -1 });
            return res.json(properties);
        }
        catch (error) {
            return res.status(500).json({ success: false, error: error.message });
        }
    },
    async getPropertyById(req, res) {
        try {
            const { id } = req.params;
            if (!mongoDb_1.isMongoConnected) {
                const property = await getFallbackPropertyById(id);
                if (!property) {
                    return res.status(404).json({ success: false, error: 'Property not found' });
                }
                return res.json(property);
            }
            const property = await negotiationModels_1.Property.findOne({ id });
            if (!property) {
                return res.status(404).json({ success: false, error: 'Property not found' });
            }
            return res.json(property);
        }
        catch (error) {
            return res.status(500).json({ success: false, error: error.message });
        }
    },
    async updateProperty(req, res) {
        try {
            const { id } = req.params;
            if (!mongoDb_1.isMongoConnected) {
                const updates = {
                    ...req.body,
                    location: req.body.location ? parseJsonField(req.body.location, {}) : undefined,
                    amenities: req.body.amenities ? parseJsonField(req.body.amenities, []) : undefined,
                    specs: req.body.specs ? parseJsonField(req.body.specs, undefined) : undefined,
                    images: req.body.images ? parseJsonField(req.body.images, []) : undefined
                };
                const updated = await updateFallbackProperty(id, updates);
                if (!updated) {
                    return res.status(404).json({ success: false, error: 'Property not found' });
                }
                return res.json({ success: true, property: updated });
            }
            const updatedProperty = await negotiationModels_1.Property.findOneAndUpdate({ id }, req.body, { new: true });
            if (!updatedProperty) {
                return res.status(404).json({ success: false, error: 'Property not found' });
            }
            return res.json({ success: true, property: updatedProperty });
        }
        catch (error) {
            return res.status(500).json({ success: false, error: error.message });
        }
    },
    async deleteProperty(req, res) {
        try {
            const { id } = req.params;
            if (!mongoDb_1.isMongoConnected) {
                const deleted = await deleteFallbackProperty(id);
                if (!deleted) {
                    return res.status(404).json({ success: false, error: 'Property not found' });
                }
                return res.status(204).send();
            }
            const deletedProperty = await negotiationModels_1.Property.findOneAndDelete({ id });
            if (!deletedProperty) {
                return res.status(404).json({ success: false, error: 'Property not found' });
            }
            return res.status(204).send();
        }
        catch (error) {
            return res.status(500).json({ success: false, error: error.message });
        }
    }
};
