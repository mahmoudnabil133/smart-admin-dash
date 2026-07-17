import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class AuditLog {
  @Prop({ required: true })
  prompt: string;

  @Prop()
  intent: string;

  @Prop({ type: Object })
  extractedParams: Record<string, any>;

  @Prop({ type: [String] })
  toolsCalled: string[];

  @Prop({ type: Object })
  result: any;

  @Prop({ default: 'success', enum: ['success', 'error', 'rejected'] })
  status: string;

  @Prop()
  safetyLevel: string;

  @Prop({ default: false })
  confirmed: boolean;
}

export type AuditLogDocument = AuditLog & Document;
export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
