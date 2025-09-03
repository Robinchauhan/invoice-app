import { Controller, Get, Post, Body, Param, Query, ValidationPipe, HttpCode, HttpStatus } from '@nestjs/common';
import { InvoiceService } from './invoice.service';
import { CreateInvoiceDto } from '../dto/create-invoice.dto';
import { InvoiceQueryDto } from '../dto/invoice-query.dto';

@Controller('api/invoices')
export class InvoiceController {
  constructor(private readonly invoiceService: InvoiceService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createInvoice(@Body(ValidationPipe) createInvoiceDto: CreateInvoiceDto) {
    const invoice = await this.invoiceService.createInvoice(createInvoiceDto);
    return {
      success: true,
      message: 'Invoice created successfully',
      data: invoice
    };
  }

  @Get()
  async getAllInvoices(@Query() query: InvoiceQueryDto) {
    const invoices = await this.invoiceService.getAllInvoices(query);
    return {
      success: true,
      data: invoices
    };
  }

  @Get(':id')
  async getInvoiceById(@Param('id') id: string) {
    const invoice = await this.invoiceService.getInvoiceById(+id);
    return {
      success: true,
      data: invoice
    };
  }
}
