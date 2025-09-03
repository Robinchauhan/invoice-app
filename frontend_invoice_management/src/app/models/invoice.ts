
export interface InvoiceItem {
  id?: number;
  itemName: string;
  quantity: number;
  rate: number;
  total?: number;
}

export interface Invoice {
  id?: number;
  invoiceNumber?: string;
  invoiceDate?: Date;
  fromName: string;
  fromAddress: string;
  toName: string;
  toAddress: string;
  totalAmount?: number;
  items: InvoiceItem[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface InvoiceQuery {
  search?: string;
  sortBy?: 'invoiceDate' | 'invoiceNumber' | 'totalAmount';
  sortOrder?: 'ASC' | 'DESC';
}