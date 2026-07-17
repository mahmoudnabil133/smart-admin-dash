"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TOOL_DEFINITIONS = void 0;
const generative_ai_1 = require("@google/generative-ai");
const S = generative_ai_1.SchemaType;
exports.TOOL_DEFINITIONS = {
    functionDeclarations: [
        {
            name: 'search_products',
            description: 'Search and filter products in the inventory. Use this for any read/search/list operation.',
            parameters: {
                type: S.OBJECT,
                properties: {
                    category: { type: S.STRING, description: 'Filter by product category (e.g. Electronics, Clothing)' },
                    brand: { type: S.STRING, description: 'Filter by brand name' },
                    status: { type: S.STRING, enum: ['active', 'inactive', 'archived', 'discontinued'], description: 'Filter by product status' },
                    minPrice: { type: S.NUMBER, description: 'Minimum price filter' },
                    maxPrice: { type: S.NUMBER, description: 'Maximum price filter' },
                    minStock: { type: S.NUMBER, description: 'Minimum stock level' },
                    maxStock: { type: S.NUMBER, description: 'Maximum stock level' },
                    search: { type: S.STRING, description: 'Text search across name and description' },
                },
            },
        },
        {
            name: 'create_product',
            description: 'Create a new product in the inventory',
            parameters: {
                type: S.OBJECT,
                properties: {
                    name: { type: S.STRING, description: 'Product name' },
                    description: { type: S.STRING, description: 'Product description' },
                    category: { type: S.STRING, description: 'Product category' },
                    brand: { type: S.STRING, description: 'Brand name' },
                    price: { type: S.NUMBER, description: 'Product price' },
                    cost: { type: S.NUMBER, description: 'Cost price' },
                    stock: { type: S.NUMBER, description: 'Stock quantity' },
                    minStock: { type: S.NUMBER, description: 'Minimum stock level before alert' },
                    status: { type: S.STRING, enum: ['active', 'inactive'], description: 'Product status' },
                    sku: { type: S.STRING, description: 'SKU code (auto-generated if not provided)' },
                },
                required: ['name', 'category', 'price', 'stock'],
            },
        },
        {
            name: 'update_product',
            description: 'Update one or more products matching the filter criteria',
            parameters: {
                type: S.OBJECT,
                properties: {
                    filter: {
                        type: S.OBJECT,
                        properties: {
                            id: { type: S.STRING, description: 'Specific product ID to update' },
                            category: { type: S.STRING, description: 'Update all products in this category' },
                            status: { type: S.STRING, enum: ['active', 'inactive', 'archived', 'discontinued'], description: 'Update products with this status' },
                            brand: { type: S.STRING, description: 'Update products of this brand' },
                        },
                        description: 'Filter to identify which product(s) to update',
                    },
                    updates: {
                        type: S.OBJECT,
                        properties: {
                            name: { type: S.STRING },
                            price: { type: S.NUMBER },
                            stock: { type: S.NUMBER },
                            status: { type: S.STRING, enum: ['active', 'inactive', 'archived', 'discontinued'] },
                            category: { type: S.STRING },
                            brand: { type: S.STRING },
                            description: { type: S.STRING },
                            discount: { type: S.NUMBER },
                        },
                        description: 'The fields to update',
                    },
                },
                required: ['filter', 'updates'],
            },
        },
        {
            name: 'delete_product',
            description: 'Delete one or more products. Use for deletion operations.',
            parameters: {
                type: S.OBJECT,
                properties: {
                    filter: {
                        type: S.OBJECT,
                        properties: {
                            id: { type: S.STRING, description: 'Specific product ID to delete' },
                            category: { type: S.STRING, description: 'Delete products in this category' },
                            status: { type: S.STRING, enum: ['active', 'inactive', 'archived', 'discontinued'], description: 'Delete products with this status' },
                        },
                        description: 'Filter to identify which product(s) to delete',
                    },
                    bulk: { type: S.BOOLEAN, description: 'Whether this is a bulk delete operation' },
                },
                required: ['filter'],
            },
        },
        {
            name: 'get_analytics',
            description: 'Get product analytics and statistics. Use for count, summary, statistics questions.',
            parameters: {
                type: S.OBJECT,
                properties: {
                    type: {
                        type: S.STRING,
                        enum: ['summary', 'by_category', 'low_stock', 'price_stats'],
                        description: 'Type of analytics to retrieve',
                    },
                },
                required: ['type'],
            },
        },
        {
            name: 'export_products',
            description: 'Export products data in a specified format',
            parameters: {
                type: S.OBJECT,
                properties: {
                    format: { type: S.STRING, enum: ['csv', 'excel', 'pdf'], description: 'Export format' },
                    filter: {
                        type: S.OBJECT,
                        properties: {
                            category: { type: S.STRING },
                            brand: { type: S.STRING },
                            status: { type: S.STRING },
                        },
                        description: 'Optional filter for which products to export',
                    },
                },
                required: ['format'],
            },
        },
    ],
};
//# sourceMappingURL=tool-definitions.js.map