import { AiService } from './ai.service';
import { AuditService } from '../audit/audit.service';
export declare class AiController {
    private readonly aiService;
    private readonly auditService;
    constructor(aiService: AiService, auditService: AuditService);
    chat(body: {
        message: string;
        confirmId?: string;
    }): Promise<{
        type: string;
        content: string;
        data: {
            name: string;
            result: any;
        }[];
        safetyLevel: string;
    } | {
        type: string;
        content: any;
        confirmId?: undefined;
        safetyLevel?: undefined;
        plan?: undefined;
        actions?: undefined;
    } | {
        type: string;
        confirmId: string;
        safetyLevel: string;
        plan: string;
        actions: any;
        content?: undefined;
    }>;
    cancelConfirmation(body: {
        confirmId: string;
    }): Promise<{
        type: string;
        content: string;
    }>;
    getAuditLogs(): Promise<import("../audit/audit.schema").AuditLog[]>;
}
