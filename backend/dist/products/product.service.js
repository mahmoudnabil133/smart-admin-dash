"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const product_schema_1 = require("./product.schema");
let ProductService = class ProductService {
    constructor(model) {
        this.model = model;
    }
    async findAll() {
        return this.model.find().sort({ createdAt: -1 }).exec();
    }
    async findById(id) {
        const product = await this.model.findById(id).exec();
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        return product;
    }
    async create(data) {
        if (!data.sku) {
            data.sku = `SKU-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
        }
        return this.model.create(data);
    }
    async update(id, data) {
        const product = await this.model.findByIdAndUpdate(id, data, { new: true }).exec();
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        return product;
    }
    async delete(id) {
        const result = await this.model.findByIdAndDelete(id).exec();
        if (!result)
            throw new common_1.NotFoundException('Product not found');
    }
    async search(query) {
        const filter = {};
        if (query.category)
            filter.category = query.category;
        if (query.brand)
            filter.brand = query.brand;
        if (query.status)
            filter.status = query.status;
        if (query.minPrice !== undefined || query.maxPrice !== undefined) {
            filter.price = {};
            if (query.minPrice !== undefined)
                filter.price.$gte = Number(query.minPrice);
            if (query.maxPrice !== undefined)
                filter.price.$lte = Number(query.maxPrice);
        }
        if (query.minStock !== undefined || query.maxStock !== undefined) {
            filter.stock = {};
            if (query.minStock !== undefined)
                filter.stock.$gte = Number(query.minStock);
            if (query.maxStock !== undefined)
                filter.stock.$lte = Number(query.maxStock);
        }
        if (query.search) {
            const regex = new RegExp(query.search, 'i');
            filter.$or = [{ name: regex }, { description: regex }, { sku: regex }];
        }
        return this.model.find(filter).sort({ createdAt: -1 }).exec();
    }
    async bulkUpdate(filter, updates) {
        const result = await this.model.updateMany(filter, updates).exec();
        return result.modifiedCount;
    }
    async bulkDelete(filter) {
        const result = await this.model.deleteMany(filter).exec();
        return result.deletedCount;
    }
    async getAnalytics(type) {
        switch (type) {
            case 'summary': {
                const [total, stats] = await Promise.all([
                    this.model.countDocuments(),
                    this.model.aggregate([
                        { $group: { _id: null, avgPrice: { $avg: '$price' }, totalValue: { $sum: { $multiply: ['$price', '$stock'] } }, categories: { $addToSet: '$category' } } }
                    ]).exec(),
                ]);
                const lowStock = await this.model.countDocuments({ $expr: { $lte: ['$stock', '$minStock'] } }).exec();
                return { total, avgPrice: Math.round(stats[0]?.avgPrice || 0), totalValue: Math.round(stats[0]?.totalValue || 0), categories: stats[0]?.categories?.length || 0, lowStock, ...stats[0] };
            }
            case 'by_category': {
                return this.model.aggregate([
                    { $group: { _id: '$category', count: { $sum: 1 }, avgPrice: { $avg: '$price' }, totalStock: { $sum: '$stock' }, totalValue: { $sum: { $multiply: ['$price', '$stock'] } } } },
                    { $sort: { count: -1 } }
                ]).exec();
            }
            case 'low_stock': {
                return this.model.find({ $expr: { $lte: ['$stock', '$minStock'] } }).sort({ stock: 1 }).exec();
            }
            case 'price_stats': {
                const stats = await this.model.aggregate([
                    { $group: { _id: null, min: { $min: '$price' }, max: { $max: '$price' }, avg: { $avg: '$price' }, median: { $avg: '$price' } } }
                ]).exec();
                return stats[0] || { min: 0, max: 0, avg: 0 };
            }
            default: {
                const products = await this.findAll();
                return { total: products.length, products };
            }
        }
    }
};
exports.ProductService = ProductService;
exports.ProductService = ProductService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], ProductService);
//# sourceMappingURL=product.service.js.map