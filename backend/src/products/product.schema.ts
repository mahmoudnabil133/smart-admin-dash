import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Product {
  @Prop({ required: true })
  name: string;

  @Prop()
  description: string;

  @Prop({ unique: true, required: true })
  sku: string;

  @Prop()
  barcode: string;

  @Prop({ required: true })
  category: string;

  @Prop()
  brand: string;

  @Prop({ required: true })
  price: number;

  @Prop({ default: 0 })
  discount: number;

  @Prop()
  cost: number;

  @Prop({ default: 'USD' })
  currency: string;

  @Prop({ required: true })
  stock: number;

  @Prop({ default: 5 })
  minStock: number;

  @Prop({ default: 'active', enum: ['active', 'inactive', 'archived', 'discontinued'] })
  status: string;

  @Prop({ default: 0, min: 0, max: 5 })
  rating: number;

  @Prop({ type: [String], default: [] })
  tags: string[];
}

export type ProductDocument = Product & Document;
export const ProductSchema = SchemaFactory.createForClass(Product);
