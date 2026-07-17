import { Model } from 'mongoose';
import { AuditLog, AuditLogDocument } from './audit.schema';
export declare class AuditService {
    private model;
    constructor(model: Model<AuditLogDocument>);
    log(data: Partial<AuditLog>): Promise<AuditLog>;
    findAll(limit?: number): Promise<AuditLog[]>;
}
