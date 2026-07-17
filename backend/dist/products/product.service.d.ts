import { Model } from 'mongoose';
import { Product, ProductDocument } from './product.schema';
export declare class ProductService {
    private model;
    constructor(model: Model<ProductDocument>);
    findAll(): Promise<Product[]>;
    findById(id: string): Promise<Product>;
    create(data: Partial<Product>): Promise<Product>;
    update(id: string, data: Partial<Product>): Promise<Product>;
    delete(id: string): Promise<void>;
    search(query: any): Promise<Product[]>;
    bulkUpdate(filter: any, updates: Partial<Product>): Promise<number>;
    bulkDelete(filter: any): Promise<number>;
    getAnalytics(type: string): Promise<any>;
}
