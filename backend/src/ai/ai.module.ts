import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { ProductsModule } from '../products/products.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [ProductsModule, AuditModule],
  controllers: [AiController],
  providers: [AiService],
})
export class AiModule {}
