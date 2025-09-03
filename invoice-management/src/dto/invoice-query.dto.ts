import { IsOptional, IsString, IsDateString } from 'class-validator';

export class InvoiceQueryDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  sortBy?: 'invoiceDate' | 'invoiceNumber' | 'totalAmount';

  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC';
}