import { SchemaType } from '@google/generative-ai';
export declare const TOOL_DEFINITIONS: {
    functionDeclarations: ({
        name: string;
        description: string;
        parameters: {
            type: SchemaType;
            properties: {
                category: {
                    type: SchemaType;
                    description: string;
                };
                brand: {
                    type: SchemaType;
                    description: string;
                };
                status: {
                    type: SchemaType;
                    enum: string[];
                    description: string;
                };
                minPrice: {
                    type: SchemaType;
                    description: string;
                };
                maxPrice: {
                    type: SchemaType;
                    description: string;
                };
                minStock: {
                    type: SchemaType;
                    description: string;
                };
                maxStock: {
                    type: SchemaType;
                    description: string;
                };
                search: {
                    type: SchemaType;
                    description: string;
                };
                name?: undefined;
                description?: undefined;
                price?: undefined;
                cost?: undefined;
                stock?: undefined;
                sku?: undefined;
                filter?: undefined;
                updates?: undefined;
                bulk?: undefined;
                type?: undefined;
                format?: undefined;
            };
            required?: undefined;
        };
    } | {
        name: string;
        description: string;
        parameters: {
            type: SchemaType;
            properties: {
                name: {
                    type: SchemaType;
                    description: string;
                };
                description: {
                    type: SchemaType;
                    description: string;
                };
                category: {
                    type: SchemaType;
                    description: string;
                };
                brand: {
                    type: SchemaType;
                    description: string;
                };
                price: {
                    type: SchemaType;
                    description: string;
                };
                cost: {
                    type: SchemaType;
                    description: string;
                };
                stock: {
                    type: SchemaType;
                    description: string;
                };
                minStock: {
                    type: SchemaType;
                    description: string;
                };
                status: {
                    type: SchemaType;
                    enum: string[];
                    description: string;
                };
                sku: {
                    type: SchemaType;
                    description: string;
                };
                minPrice?: undefined;
                maxPrice?: undefined;
                maxStock?: undefined;
                search?: undefined;
                filter?: undefined;
                updates?: undefined;
                bulk?: undefined;
                type?: undefined;
                format?: undefined;
            };
            required: string[];
        };
    } | {
        name: string;
        description: string;
        parameters: {
            type: SchemaType;
            properties: {
                filter: {
                    type: SchemaType;
                    properties: {
                        id: {
                            type: SchemaType;
                            description: string;
                        };
                        category: {
                            type: SchemaType;
                            description: string;
                        };
                        status: {
                            type: SchemaType;
                            enum: string[];
                            description: string;
                        };
                        brand: {
                            type: SchemaType;
                            description: string;
                        };
                    };
                    description: string;
                };
                updates: {
                    type: SchemaType;
                    properties: {
                        name: {
                            type: SchemaType;
                        };
                        price: {
                            type: SchemaType;
                        };
                        stock: {
                            type: SchemaType;
                        };
                        status: {
                            type: SchemaType;
                            enum: string[];
                        };
                        category: {
                            type: SchemaType;
                        };
                        brand: {
                            type: SchemaType;
                        };
                        description: {
                            type: SchemaType;
                        };
                        discount: {
                            type: SchemaType;
                        };
                    };
                    description: string;
                };
                category?: undefined;
                brand?: undefined;
                status?: undefined;
                minPrice?: undefined;
                maxPrice?: undefined;
                minStock?: undefined;
                maxStock?: undefined;
                search?: undefined;
                name?: undefined;
                description?: undefined;
                price?: undefined;
                cost?: undefined;
                stock?: undefined;
                sku?: undefined;
                bulk?: undefined;
                type?: undefined;
                format?: undefined;
            };
            required: string[];
        };
    } | {
        name: string;
        description: string;
        parameters: {
            type: SchemaType;
            properties: {
                filter: {
                    type: SchemaType;
                    properties: {
                        id: {
                            type: SchemaType;
                            description: string;
                        };
                        category: {
                            type: SchemaType;
                            description: string;
                        };
                        status: {
                            type: SchemaType;
                            enum: string[];
                            description: string;
                        };
                        brand?: undefined;
                    };
                    description: string;
                };
                bulk: {
                    type: SchemaType;
                    description: string;
                };
                category?: undefined;
                brand?: undefined;
                status?: undefined;
                minPrice?: undefined;
                maxPrice?: undefined;
                minStock?: undefined;
                maxStock?: undefined;
                search?: undefined;
                name?: undefined;
                description?: undefined;
                price?: undefined;
                cost?: undefined;
                stock?: undefined;
                sku?: undefined;
                updates?: undefined;
                type?: undefined;
                format?: undefined;
            };
            required: string[];
        };
    } | {
        name: string;
        description: string;
        parameters: {
            type: SchemaType;
            properties: {
                type: {
                    type: SchemaType;
                    enum: string[];
                    description: string;
                };
                category?: undefined;
                brand?: undefined;
                status?: undefined;
                minPrice?: undefined;
                maxPrice?: undefined;
                minStock?: undefined;
                maxStock?: undefined;
                search?: undefined;
                name?: undefined;
                description?: undefined;
                price?: undefined;
                cost?: undefined;
                stock?: undefined;
                sku?: undefined;
                filter?: undefined;
                updates?: undefined;
                bulk?: undefined;
                format?: undefined;
            };
            required: string[];
        };
    } | {
        name: string;
        description: string;
        parameters: {
            type: SchemaType;
            properties: {
                format: {
                    type: SchemaType;
                    enum: string[];
                    description: string;
                };
                filter: {
                    type: SchemaType;
                    properties: {
                        category: {
                            type: SchemaType;
                            description?: undefined;
                        };
                        brand: {
                            type: SchemaType;
                            description?: undefined;
                        };
                        status: {
                            type: SchemaType;
                            enum?: undefined;
                            description?: undefined;
                        };
                        id?: undefined;
                    };
                    description: string;
                };
                category?: undefined;
                brand?: undefined;
                status?: undefined;
                minPrice?: undefined;
                maxPrice?: undefined;
                minStock?: undefined;
                maxStock?: undefined;
                search?: undefined;
                name?: undefined;
                description?: undefined;
                price?: undefined;
                cost?: undefined;
                stock?: undefined;
                sku?: undefined;
                updates?: undefined;
                bulk?: undefined;
                type?: undefined;
            };
            required: string[];
        };
    })[];
};
