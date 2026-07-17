import { Document } from 'mongoose';
export declare class Product {
    name: string;
    description: string;
    sku: string;
    barcode: string;
    category: string;
    brand: string;
    price: number;
    discount: number;
    cost: number;
    currency: string;
    stock: number;
    minStock: number;
    status: string;
    rating: number;
    tags: string[];
}
export type ProductDocument = Product & Document;
export declare const ProductSchema: import("mongoose").Schema<Product, import("mongoose").Model<Product, any, any, any, Document<unknown, any, Product, any, {}> & Product & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Product, Document<unknown, {}, import("mongoose").FlatRecord<Product>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Product> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
