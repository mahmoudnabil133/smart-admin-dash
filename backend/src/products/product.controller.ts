import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { ProductService } from './product.service';
import { Product } from './product.schema';

@Controller('api/products')
export class ProductController {
  constructor(private readonly service: ProductService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get('search')
  search(@Query() query: any) {
    return this.service.search(query);
  }

  @Get('analytics')
  analytics(@Query('type') type: string) {
    return this.service.getAnalytics(type);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findById(id);
  }

  @Post()
  create(@Body() data: Partial<Product>) {
    return this.service.create(data);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() data: Partial<Product>) {
    return this.service.update(id, data);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }

  @Post('bulk-update')
  bulkUpdate(@Body() body: { filter: any; updates: Partial<Product> }) {
    return this.service.bulkUpdate(body.filter, body.updates);
  }

  @Post('bulk-delete')
  bulkDelete(@Body() body: { filter: any }) {
    return this.service.bulkDelete(body.filter);
  }
}
