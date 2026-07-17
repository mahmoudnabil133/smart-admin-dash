import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditLog, AuditLogDocument } from './audit.schema';

@Injectable()
export class AuditService {
  constructor(@InjectModel(AuditLog.name) private model: Model<AuditLogDocument>) {}

  async log(data: Partial<AuditLog>): Promise<AuditLog> {
    return this.model.create(data);
  }

  async findAll(limit = 50): Promise<AuditLog[]> {
    return this.model.find().sort({ createdAt: -1 }).limit(limit).exec();
  }
}
