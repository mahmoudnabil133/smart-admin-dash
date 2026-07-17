import { Controller, Post, Body, Get } from '@nestjs/common';
import { AiService } from './ai.service';
import { AuditService } from '../audit/audit.service';

@Controller('api/ai')
export class AiController {
  constructor(
    private readonly aiService: AiService,
    private readonly auditService: AuditService,
  ) {}

  @Post('chat')
  async chat(@Body() body: { message: string; confirmId?: string }) {
    if (!body.message && !body.confirmId) {
      return { type: 'error', content: 'Message is required' };
    }
    return this.aiService.processMessage(body.message || '', body.confirmId);
  }

  @Post('chat/cancel')
  async cancelConfirmation(@Body() body: { confirmId: string }) {
    this.aiService.cancelConfirmation(body.confirmId);
    return { type: 'cancel', content: 'Operation cancelled.' };
  }

  @Get('audit')
  async getAuditLogs() {
    return this.auditService.findAll();
  }
}
