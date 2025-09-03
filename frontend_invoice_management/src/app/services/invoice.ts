import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Invoice, ApiResponse, InvoiceQuery } from '../models/invoice';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root', // still valid in Angular 20
})
export class InvoiceService {
  private readonly http = inject(HttpClient); // ✅ new style
  private readonly baseUrl = `${environment.apiUrl}/api/invoices`;

  createInvoice(invoice: Invoice): Observable<ApiResponse<Invoice>> {
    return this.http.post<ApiResponse<Invoice>>(this.baseUrl, invoice);
  }

  getAllInvoices(query?: InvoiceQuery): Observable<ApiResponse<Invoice[]>> {
    let params = new HttpParams();

    if (query?.search) {
      params = params.set('search', query.search);
    }
    if (query?.sortBy) {
      params = params.set('sortBy', query.sortBy);
    }
    if (query?.sortOrder) {
      params = params.set('sortOrder', query.sortOrder);
    }
    

    return this.http.get<ApiResponse<Invoice[]>>(this.baseUrl, { params });
  }

  getInvoiceById(id: number): Observable<ApiResponse<Invoice>> {
    return this.http.get<ApiResponse<Invoice>>(`${this.baseUrl}/${id}`);
  }
}
