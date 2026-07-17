import { Injectable, OnModuleInit } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ProductService } from '../products/product.service';
import { AuditService } from '../audit/audit.service';
import { TOOL_DEFINITIONS } from './tool-definitions';
import * as ExcelJS from 'exceljs';
import PDFKit from 'pdfkit';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuid } from 'uuid';

const SAFETY_LEVELS = {
  search_products: 'green',
  get_analytics: 'green',
  create_product: 'yellow',
  update_product: 'yellow',
  bulk_update: 'yellow',
  delete_product: 'red',
  export_products: 'green',
};

interface PendingAction {
  confirmId: string;
  message: string;
  actions: { name: string; args: any }[];
  safetyLevel: string;
  timestamp: number;
}

@Injectable()
export class AiService implements OnModuleInit {
  private model: any;
  private chat: any;
  private pendingConfirmations = new Map<string, PendingAction>();

  constructor(
    private readonly productService: ProductService,
    private readonly auditService: AuditService,
  ) {}

  private systemPrompt: string;

  onModuleInit() {
    const apiKey = process.env.GEMINI_API_KEY || '';
    const genAI = new GoogleGenerativeAI(apiKey);
    this.model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });
    setInterval(() => this.cleanupStaleConfirmations(), 60_000);
    this.systemPrompt = `You are an AI admin assistant for a product management system. Help administrators manage products using natural language.

Available actions:
- search_products: Search/filter/read products
- create_product: Create a new product
- update_product: Update existing products
- delete_product: Delete products (requires user confirmation)
- get_analytics: Get product statistics and summaries
- export_products: Export data in CSV/Excel/PDF

Rules:
- Always use the available tools to fulfill requests
- For creating/updating, be explicit about what will be done
- For deleting, clearly state what will be deleted
- Default currency is USD
- Be concise and professional
- Current date: ${new Date().toISOString().split('T')[0]}`;

    this.chat = this.model.startChat({
      tools: [TOOL_DEFINITIONS],
      history: [
        { role: 'user', parts: [{ text: this.systemPrompt }] },
        { role: 'model', parts: [{ text: 'Understood. I will follow these guidelines.' }] },
      ],
    });
  }

  async processMessage(message: string, confirmId?: string) {
    if (confirmId) {
      return this.executeConfirmed(confirmId);
    }

    const allToolResults: { name: string; result: any }[] = [];
    let response;

    try {
      const result = await this.chat.sendMessage(message);
      response = result.response;
    } catch (e: any) {
      return { type: 'error', content: `AI service error: ${e.message || 'Unknown error'}` };
    }

    for (let turn = 0; turn < 10; turn++) {
      const functionCalls = response.functionCalls();

      if (!functionCalls || functionCalls.length === 0) {
        this.auditGreenActions(message, allToolResults);
        return { type: 'text', content: response.text() || 'Done.' };
      }

      const actions = functionCalls.map((fc) => ({
        name: fc.name,
        args: this.parseArgs(fc.args),
      }));

      const safetyLevel = this.determineSafetyLevel(actions);

      if (safetyLevel !== 'green') {
        this.auditGreenActions(message, allToolResults);
        const plan = this.describePlan(actions);
        const confirmIdVal = uuid();
        this.pendingConfirmations.set(confirmIdVal, {
          confirmId: confirmIdVal,
          message,
          actions,
          safetyLevel,
          timestamp: Date.now(),
        });
        return {
          type: 'confirmation',
          confirmId: confirmIdVal,
          safetyLevel,
          plan,
          actions: actions.map((a) => ({ name: a.name, args: a.args })),
        };
      }

      const toolResults: { name: string; result: any }[] = [];
      try {
        for (const action of actions) {
          const r = await this.executeTool(action.name, action.args);
          toolResults.push({ name: action.name, result: r });
        }
      } catch (e: any) {
        return { type: 'error', content: `Operation error: ${e.message || 'Unknown error'}` };
      }

      allToolResults.push(...toolResults);

      const functionResponseParts = functionCalls.map((fc, i) => ({
        functionResponse: {
          name: fc.name,
          response: this.wrapResponse(toolResults[i].result),
        },
      }));

      try {
        const followUp = await this.chat.sendMessage(functionResponseParts);
        response = followUp.response;
      } catch (e: any) {
        return { type: 'error', content: `AI service error: ${e.message || 'Unknown error'}` };
      }
    }

    this.auditGreenActions(message, allToolResults);
    return { type: 'text', content: response.text() || 'Done.' };
  }

  private async executeConfirmed(confirmId: string) {
    const pending = this.pendingConfirmations.get(confirmId);
    if (!pending) {
      return { type: 'error', content: 'Confirmation expired or invalid. Please retry your request.' };
    }
    this.pendingConfirmations.delete(confirmId);

    const toolResults: { name: string; result: any }[] = [];
    try {
      for (const action of pending.actions) {
        const r = await this.executeTool(action.name, action.args);
        toolResults.push({ name: action.name, result: r });
      }
    } catch (e: any) {
      return { type: 'error', content: `Operation error: ${e.message || 'Unknown error'}` };
    }

    const responseParts = pending.actions.map((action, i) => ({
      functionResponse: { name: action.name, response: this.wrapResponse(toolResults[i].result) },
    }));
    try {
      await this.chat.sendMessage(responseParts);
    } catch {
    }

    await this.auditService.log({
      prompt: pending.message,
      intent: pending.actions.map((a) => a.name).join(', '),
      toolsCalled: pending.actions.map((a) => a.name),
      result: toolResults,
      status: 'success',
      safetyLevel: pending.safetyLevel,
      confirmed: true,
    });

    const summary = this.generateSummary(pending.message, toolResults);
    return { type: 'result', content: summary, data: toolResults, safetyLevel: pending.safetyLevel };
  }

  private async auditGreenActions(message: string, toolResults: { name: string; result: any }[]) {
    if (!toolResults.length) return;
    await this.auditService.log({
      prompt: message,
      intent: toolResults.map((t) => t.name).join(', '),
      toolsCalled: toolResults.map((t) => t.name),
      result: toolResults,
      status: 'success',
      safetyLevel: 'green',
      confirmed: true,
    });
  }

  cancelConfirmation(confirmId: string) {
    this.pendingConfirmations.delete(confirmId);
  }

  private cleanupStaleConfirmations() {
    const now = Date.now();
    for (const [id, pending] of this.pendingConfirmations.entries()) {
      if (now - pending.timestamp > 300_000) {
        this.pendingConfirmations.delete(id);
      }
    }
  }

  private wrapResponse(result: any): object {
    if (result === null || result === undefined) return {};
    if (Array.isArray(result)) return { items: result };
    if (typeof result === 'object') return result;
    return { value: result };
  }

  private parseArgs(args: any): any {
    if (typeof args === 'string') {
      try {
        return JSON.parse(args);
      } catch {
        return { value: args };
      }
    }
    return args;
  }

  private determineSafetyLevel(actions: { name: string }[]): string {
    let level = 'green';
    for (const action of actions) {
      const actionLevel = SAFETY_LEVELS[action.name] || 'green';
      if (actionLevel === 'red') return 'red';
      if (actionLevel === 'yellow' && level !== 'red') level = 'yellow';
    }
    return level;
  }

  private describePlan(actions: { name: string; args: any }[]): string {
    return actions
      .map((a) => {
        switch (a.name) {
          case 'search_products':
            return `Search products${a.args.search ? ` matching "${a.args.search}"` : ''}${a.args.category ? ` in ${a.args.category}` : ''}`;
          case 'create_product':
            return `Create product "${a.args.name}" (${a.args.category}, $${a.args.price})`;
          case 'update_product':
            return `Update ${a.args.filter.id ? `product ${a.args.filter.id}` : `products matching ${JSON.stringify(a.args.filter)}`} with ${JSON.stringify(a.args.updates)}`;
          case 'delete_product':
            return `Delete ${a.args.bulk ? 'multiple' : ''} products matching ${JSON.stringify(a.args.filter)}`;
          case 'get_analytics':
            return `Get ${a.args.type} analytics`;
          case 'export_products':
            return `Export products as ${a.args.format.toUpperCase()}`;
          default:
            return `${a.name}: ${JSON.stringify(a.args)}`;
        }
      })
      .join('\n');
  }

  private async executeTool(name: string, args: any): Promise<any> {
    switch (name) {
      case 'search_products':
        return this.productService.search(args);
      case 'create_product':
        return this.productService.create(args);
      case 'update_product':
        if (args.filter.id) {
          return this.productService.update(args.filter.id, args.updates);
        }
        return { modifiedCount: await this.productService.bulkUpdate(args.filter, args.updates) };
      case 'delete_product':
        if (args.filter.id) {
          await this.productService.delete(args.filter.id);
          return { deleted: 1 };
        }
        return { deletedCount: await this.productService.bulkDelete(args.filter) };
      case 'get_analytics':
        return this.productService.getAnalytics(args.type);
      case 'export_products': {
        const products = args.filter
          ? await this.productService.search(args.filter)
          : await this.productService.findAll();
        return this.exportProducts(products, args.format);
      }
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  }

  private async exportProducts(products: any[], format: string): Promise<any> {
    const exportDir = path.join(__dirname, '../../exports');
    if (!fs.existsSync(exportDir)) fs.mkdirSync(exportDir, { recursive: true });
    const filename = `products-${Date.now()}`;

    if (format === 'csv') {
      const headers = ['name', 'sku', 'category', 'brand', 'price', 'stock', 'status'];
      const csv = [headers.join(','), ...products.map((p) => headers.map((h) => `"${p[h] || ''}"`).join(','))].join('\n');
      const filepath = path.join(exportDir, `${filename}.csv`);
      fs.writeFileSync(filepath, csv);
      return { format: 'csv', filename: `${filename}.csv`, count: products.length, url: `/exports/${filename}.csv` };
    }

    if (format === 'excel') {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet('Products');
      sheet.columns = [
        { header: 'Name', key: 'name', width: 30 },
        { header: 'SKU', key: 'sku', width: 20 },
        { header: 'Category', key: 'category', width: 15 },
        { header: 'Brand', key: 'brand', width: 15 },
        { header: 'Price', key: 'price', width: 10 },
        { header: 'Stock', key: 'stock', width: 10 },
        { header: 'Status', key: 'status', width: 12 },
      ];
      products.forEach((p) => sheet.addRow(p));
      const filepath = path.join(exportDir, `${filename}.xlsx`);
      await workbook.xlsx.writeFile(filepath);
      return { format: 'excel', filename: `${filename}.xlsx`, count: products.length, url: `/exports/${filename}.xlsx` };
    }

    if (format === 'pdf') {
      const doc = new PDFKit({ margin: 30, size: 'A4' });
      const filepath = path.join(exportDir, `${filename}.pdf`);
      const stream = fs.createWriteStream(filepath);
      doc.pipe(stream);
      doc.fontSize(18).text('Products Report', { align: 'center' });
      doc.moveDown();
      doc.fontSize(10).text(`Generated: ${new Date().toLocaleDateString()} | Total: ${products.length} products`, { align: 'center' });
      doc.moveDown();
      products.forEach((p, i) => {
        if (i > 0 && i % 30 === 0) doc.addPage();
        doc.fontSize(11).text(`${p.name}`, { continued: true });
        doc.fillColor('gray').fontSize(9).text(`  $${p.price}  Stock: ${p.stock}  ${p.category}`);
      });
      doc.end();
      await new Promise<void>((resolve) => stream.on('finish', () => resolve()));
      return { format: 'pdf', filename: `${filename}.pdf`, count: products.length, url: `/exports/${filename}.pdf` };
    }

    return { format, count: products.length, products };
  }

  private generateSummary(message: string, toolResults: { name: string; result: any }[]): string {
    const lines: string[] = [];
    for (const tr of toolResults) {
      const r = tr.result;
      switch (tr.name) {
        case 'get_analytics':
          if (r.total !== undefined) lines.push(`Total products: **${r.total}**, Total value: **$${Math.round(r.totalValue).toLocaleString()}**, Categories: **${r.categories}**, Low stock items: **${r.lowStock}**`);
          else if (Array.isArray(r)) lines.push(`Found **${r.length}** product(s)`);
          else lines.push(`Analytics retrieved.`);
          break;
        case 'search_products':
          lines.push(`Found **${r.length || 0}** product(s) matching your query.`);
          break;
        case 'create_product':
          lines.push(`Created product **${r.name}** (${r.category}, $${r.price}).`);
          break;
        case 'update_product':
          if (r.modifiedCount !== undefined) lines.push(`Updated **${r.modifiedCount}** product(s).`);
          else lines.push(`Product updated successfully.`);
          break;
        case 'delete_product':
          if (r.deletedCount !== undefined) lines.push(`Deleted **${r.deletedCount}** product(s).`);
          else if (r.deleted !== undefined) lines.push(`Deleted **${r.deleted}** product(s).`);
          else lines.push(`Product(s) deleted successfully.`);
          break;
        case 'export_products':
          lines.push(`Exported **${r.count || 0}** products as ${(r.format || '').toUpperCase()}.`);
          break;
        default:
          lines.push(`Operation completed: ${JSON.stringify(r).substring(0, 100)}`);
      }
    }
    return lines.join('\n') || 'Operation completed successfully.';
  }
}
