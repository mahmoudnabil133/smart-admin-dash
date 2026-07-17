import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from './product.schema';

@Injectable()
export class ProductService {
  constructor(@InjectModel(Product.name) private model: Model<ProductDocument>) {}

  async findAll(): Promise<Product[]> {
    return this.model.find().sort({ createdAt: -1 }).exec();
  }

  async findById(id: string): Promise<Product> {
    const product = await this.model.findById(id).exec();
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async create(data: Partial<Product>): Promise<Product> {
    if (!data.sku) {
      data.sku = `SKU-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    }
    return this.model.create(data);
  }

  async update(id: string, data: Partial<Product>): Promise<Product> {
    const product = await this.model.findByIdAndUpdate(id, data, { new: true }).exec();
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async delete(id: string): Promise<void> {
    const result = await this.model.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException('Product not found');
  }

  async search(query: any): Promise<Product[]> {
    const filter: any = {};
    if (query.category) filter.category = query.category;
    if (query.brand) filter.brand = query.brand;
    if (query.status) filter.status = query.status;
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      filter.price = {};
      if (query.minPrice !== undefined) filter.price.$gte = Number(query.minPrice);
      if (query.maxPrice !== undefined) filter.price.$lte = Number(query.maxPrice);
    }
    if (query.minStock !== undefined || query.maxStock !== undefined) {
      filter.stock = {};
      if (query.minStock !== undefined) filter.stock.$gte = Number(query.minStock);
      if (query.maxStock !== undefined) filter.stock.$lte = Number(query.maxStock);
    }
    if (query.search) {
      const regex = new RegExp(query.search, 'i');
      filter.$or = [{ name: regex }, { description: regex }, { sku: regex }];
    }
    return this.model.find(filter).sort({ createdAt: -1 }).exec();
  }

  async bulkUpdate(filter: any, updates: Partial<Product>): Promise<number> {
    const result = await this.model.updateMany(filter, updates).exec();
    return result.modifiedCount;
  }

  async bulkDelete(filter: any): Promise<number> {
    const result = await this.model.deleteMany(filter).exec();
    return result.deletedCount;
  }

  async getAnalytics(type: string): Promise<any> {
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
}
