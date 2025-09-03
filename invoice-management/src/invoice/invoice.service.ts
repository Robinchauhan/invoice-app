import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from '../entities/invoice.entity';
import { InvoiceItem } from '../entities/invoice-item.entity';
import { CreateInvoiceDto } from '../dto/create-invoice.dto';
import { InvoiceQueryDto } from '../dto/invoice-query.dto';

@Injectable()
export class InvoiceService {
  constructor(
    @InjectRepository(Invoice)
    private invoiceRepo: Repository<Invoice>,
    @InjectRepository(InvoiceItem)
    private invoiceItemRepo: Repository<InvoiceItem>,
  ) {}

  async createInvoice(createInvoiceDto: CreateInvoiceDto): Promise<Invoice> {
    const invoiceNumber = await this.generateInvoiceNumber();
    
    let totalAmount = 0;
    const items = createInvoiceDto.items.map(item => {
      const itemTotal = item.quantity * item.rate;
      totalAmount += itemTotal;
      
      return this.invoiceItemRepo.create({
        ...item,
        total: itemTotal
      });
    });

    const invoice = this.invoiceRepo.create({
      ...createInvoiceDto,
      invoiceNumber,
      totalAmount,
      items
    });

    return this.invoiceRepo.save(invoice);
  }

  async getAllInvoices(query: InvoiceQueryDto): Promise<Invoice[]> {
    const queryBuilder = this.invoiceRepo
      .createQueryBuilder('invoice')
      .leftJoinAndSelect('invoice.items', 'items');

    if (query.search) {
      queryBuilder.where(
        'invoice.invoiceNumber LIKE :search OR invoice.fromName LIKE :search OR invoice.toName LIKE :search',
        { search: `%${query.search}%` }
      );
    }

    const sortBy = query.sortBy || 'invoiceDate';
    const sortOrder = query.sortOrder || 'DESC';
    queryBuilder.orderBy(`invoice.${sortBy}`, sortOrder);

    return queryBuilder.getMany();
  }

  async getInvoiceById(id: number): Promise<Invoice> {
    const invoice = await this.invoiceRepo.findOne({
      where: { id },
      relations: ['items']
    });

    if (!invoice) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }

    return invoice;
  }


  private async generateInvoiceNumber(): Promise<string> {
  const currentYear = new Date().getFullYear();

  const lastInvoice = await this.invoiceRepo.findOne({
    where: {}, // ✅ required in TypeORM v0.3+
    order: { id: 'DESC' },
  });

  let sequence = 1;
  if (lastInvoice) {
    const lastSequence = parseInt(lastInvoice.invoiceNumber.split('-')[1]);
    sequence = lastSequence + 1;
  }

  return `INV-${sequence.toString().padStart(4, '0')}-${currentYear}`;
}
}
