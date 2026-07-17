"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const mongoose_1 = require("mongoose");
const productSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    description: String,
    sku: { type: String, required: true, unique: true },
    barcode: String,
    category: { type: String, required: true },
    brand: String,
    price: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    cost: Number,
    currency: { type: String, default: 'USD' },
    stock: { type: Number, required: true },
    minStock: { type: Number, default: 5 },
    status: { type: String, default: 'active', enum: ['active', 'inactive', 'archived', 'discontinued'] },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    tags: { type: [String], default: [] },
}, { timestamps: true });
const Product = (0, mongoose_1.model)('Product', productSchema);
const products = [
    { name: 'MacBook Pro 16', description: 'Apple M3 Pro chip, 18GB RAM, 512GB SSD', sku: 'MBP-16-M3', barcode: '8806094532652', category: 'Electronics', brand: 'Apple', price: 2499, cost: 2100, stock: 15, minStock: 5, rating: 4.5, tags: ['laptop', 'premium'] },
    { name: 'Samsung Galaxy S24', description: '256GB, Phantom Black', sku: 'SGS-24-256', barcode: '8806094765438', category: 'Electronics', brand: 'Samsung', price: 999, cost: 800, stock: 42, minStock: 10, rating: 4.3, tags: ['phone', 'android'] },
    { name: 'Sony WH-1000XM5', description: 'Wireless Noise Cancelling Headphones', sku: 'SONY-WH1000XM5', barcode: '8876543210987', category: 'Electronics', brand: 'Sony', price: 349, cost: 280, stock: 28, minStock: 8, rating: 4.7, tags: ['audio', 'wireless'] },
    { name: 'Nike Air Max 270', description: 'Mens Lifestyle Shoes', sku: 'NK-AM270-M', barcode: '8876543210123', category: 'Clothing', brand: 'Nike', price: 150, cost: 100, stock: 85, minStock: 20, rating: 4.2, tags: ['shoes', 'sportswear'] },
    { name: 'Levi\'s 501 Original', description: 'Classic Straight Fit Jeans', sku: 'LV-501-ORIG', barcode: '8876543210345', category: 'Clothing', brand: 'Levi\'s', price: 69.50, cost: 42, stock: 120, minStock: 30, rating: 4.0, tags: ['jeans', 'classic'] },
    { name: 'Adidas Ultraboost 23', description: 'Running Shoes', sku: 'AD-UB23-RUN', barcode: '8876543210567', category: 'Clothing', brand: 'Adidas', price: 190, cost: 130, stock: 55, minStock: 15, rating: 4.4, tags: ['shoes', 'running'] },
    { name: 'Dyson V15 Detect', description: 'Cordless Vacuum Cleaner', sku: 'DY-V15-DET', barcode: '8876543210789', category: 'Home & Kitchen', brand: 'Dyson', price: 749, cost: 600, stock: 12, minStock: 5, rating: 4.6, tags: ['vacuum', 'cleaning'] },
    { name: 'KitchenAid Artisan Stand Mixer', description: '5-Quart, Lake Blue', sku: 'KA-ART-5QT', barcode: '8876543210901', category: 'Home & Kitchen', brand: 'KitchenAid', price: 449, cost: 350, stock: 8, minStock: 3, rating: 4.8, tags: ['kitchen', 'appliance'] },
    { name: 'Instant Pot Duo Plus', description: '6-Quart, 9-in-1 Pressure Cooker', sku: 'IP-DUO-PLUS6', barcode: '8876543210124', category: 'Home & Kitchen', brand: 'Instant Pot', price: 89.99, cost: 60, stock: 200, minStock: 50, rating: 4.3, tags: ['cooking', 'appliance'] },
    { name: 'Logitech MX Master 3S', description: 'Wireless Performance Mouse', sku: 'LOG-MX3S', barcode: '8876543210346', category: 'Electronics', brand: 'Logitech', price: 99.99, cost: 70, stock: 65, minStock: 15, rating: 4.6, tags: ['mouse', 'productivity'] },
    { name: 'The Alchemist', description: 'Paulo Coelho, Paperback', sku: 'BK-ALCHMST', barcode: '9780062315007', category: 'Books', brand: 'HarperOne', price: 13.99, cost: 8, stock: 300, minStock: 50, rating: 4.5, tags: ['fiction', 'bestseller'] },
    { name: 'Atomic Habits', description: 'James Clear, An Easy & Proven Way to Build Good Habits', sku: 'BK-ATOMIC', barcode: '9780735211292', category: 'Books', brand: 'Avery', price: 16.99, cost: 10, stock: 250, minStock: 40, rating: 4.8, tags: ['self-help', 'bestseller'] },
    { name: 'Bose QuietComfort Earbuds II', description: 'Immersive Audio Noise Cancelling Earbuds', sku: 'BOSE-QCE2', barcode: '8876543210568', category: 'Electronics', brand: 'Bose', price: 279, cost: 220, stock: 0, minStock: 10, rating: 4.1, tags: ['audio', 'earbuds'] },
    { name: 'Samsung 65" OLED 4K TV', description: 'S95C Series, Smart TV', sku: 'SS-65OLED-S95C', barcode: '8876543210780', category: 'Electronics', brand: 'Samsung', price: 2299, cost: 1900, stock: 5, minStock: 2, rating: 4.7, tags: ['tv', 'home-theater'] },
    { name: 'Patagonia Better Sweater', description: 'Men\'s Fleece Jacket', sku: 'PTG-BS-M', barcode: '8876543210902', category: 'Clothing', brand: 'Patagonia', price: 139, cost: 90, stock: 35, minStock: 10, rating: 4.3, tags: ['outdoor', 'fleece'] },
    { name: 'Vitamix E310 Explorian', description: 'Blender, 48 oz Container', sku: 'VTX-E310', barcode: '8876543210125', category: 'Home & Kitchen', brand: 'Vitamix', price: 349, cost: 260, stock: 3, minStock: 5, rating: 4.6, tags: ['blender', 'kitchen'] },
    { name: 'Herman Miller Aeron', description: 'Ergonomic Office Chair, Size B', sku: 'HM-AERON-B', barcode: '8876543210347', category: 'Furniture', brand: 'Herman Miller', price: 1395, cost: 1000, stock: 0, minStock: 2, rating: 4.9, tags: ['office', 'ergonomic'] },
    { name: 'Nintendo Switch OLED', description: 'Neon Red/Neon Blue', sku: 'NIN-SW-OLED', barcode: '8876543210569', category: 'Electronics', brand: 'Nintendo', price: 349, cost: 280, stock: 22, minStock: 10, rating: 4.5, tags: ['gaming', 'console'] },
    { name: 'Ray-Ban Aviator Classic', description: 'Gold/Brown Gradient Lens', sku: 'RB-AVIATOR-GLD', barcode: '8876543210781', category: 'Accessories', brand: 'Ray-Ban', price: 163, cost: 100, stock: 18, minStock: 5, rating: 4.2, tags: ['sunglasses', 'classic'] },
    { name: 'YETI Rambler 26oz', description: 'Stainless Steel Water Bottle', sku: 'YETI-R26', barcode: '8876543210903', category: 'Accessories', brand: 'YETI', price: 40, cost: 25, stock: 150, minStock: 30, rating: 4.4, tags: ['drinkware', 'outdoor'] },
    { name: 'iPad Air M2', description: '11-inch, 128GB, Space Gray', sku: 'APL-IPA-M2-128', barcode: '8806094776543', category: 'Electronics', brand: 'Apple', price: 599, cost: 480, stock: 0, minStock: 15, rating: 4.4, tags: ['tablet', 'apple'] },
    { name: 'North Face Thermoball Eco', description: 'Insulated Jacket', sku: 'TNF-THERMO-M', barcode: '8876543210988', category: 'Clothing', brand: 'The North Face', price: 230, cost: 160, stock: 2, minStock: 10, rating: 4.1, tags: ['outdoor', 'jacket'] },
];
async function seed() {
    try {
        await (0, mongoose_1.connect)(process.env.MONGO_URI || '');
        console.log('Connected to MongoDB');
        await Product.deleteMany({});
        console.log('Cleared existing products');
        await Product.insertMany(products.map((p, i) => ({ ...p, sku: p.sku + '-' + i })));
        console.log(`Seeded ${products.length} products`);
        await (0, mongoose_1.disconnect)();
        console.log('Done');
    }
    catch (err) {
        console.error('Seed error:', err);
        process.exit(1);
    }
}
seed();
//# sourceMappingURL=seed.js.map