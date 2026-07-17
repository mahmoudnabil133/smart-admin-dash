import { OnModuleInit } from '@nestjs/common';
import { ProductService } from '../products/product.service';
import { AuditService } from '../audit/audit.service';
export declare class AiService implements OnModuleInit {
    private readonly productService;
    private readonly auditService;
    private model;
    private chat;
    private pendingConfirmations;
    constructor(productService: ProductService, auditService: AuditService);
    private systemPrompt;
    onModuleInit(): void;
    processMessage(message: string, confirmId?: string): Promise<{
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
    private executeConfirmed;
    private auditGreenActions;
    cancelConfirmation(confirmId: string): void;
    private cleanupStaleConfirmations;
    private wrapResponse;
    private parseArgs;
    private determineSafetyLevel;
    private describePlan;
    private executeTool;
    private exportProducts;
    private generateSummary;
}
