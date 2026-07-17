import { Document } from 'mongoose';
export declare class AuditLog {
    prompt: string;
    intent: string;
    extractedParams: Record<string, any>;
    toolsCalled: string[];
    result: any;
    status: string;
    safetyLevel: string;
    confirmed: boolean;
}
export type AuditLogDocument = AuditLog & Document;
export declare const AuditLogSchema: import("mongoose").Schema<AuditLog, import("mongoose").Model<AuditLog, any, any, any, Document<unknown, any, AuditLog, any, {}> & AuditLog & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, AuditLog, Document<unknown, {}, import("mongoose").FlatRecord<AuditLog>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<AuditLog> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
