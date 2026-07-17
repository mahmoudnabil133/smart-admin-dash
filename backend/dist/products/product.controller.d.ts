import { ProductService } from './product.service';
import { Product } from './product.schema';
export declare class ProductController {
    private readonly service;
    constructor(service: ProductService);
    findAll(): Promise<Product[]>;
    search(query: any): Promise<Product[]>;
    analytics(type: string): Promise<any>;
    findOne(id: string): Promise<Product>;
    create(data: Partial<Product>): Promise<Product>;
    update(id: string, data: Partial<Product>): Promise<Product>;
    delete(id: string): Promise<void>;
    bulkUpdate(body: {
        filter: any;
        updates: Partial<Product>;
    }): Promise<number>;
    bulkDelete(body: {
        filter: any;
    }): Promise<number>;
}
