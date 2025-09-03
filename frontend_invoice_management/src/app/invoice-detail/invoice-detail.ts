import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { InvoiceService } from '../services/invoice';
import { Invoice } from '../models/invoice';
@Component({
  selector: 'app-invoice-detail',
   standalone: true,
  imports: [
    CommonModule,
   CommonModule,
  MatCardModule,
  MatIconModule,
  MatButtonModule,
  MatSnackBarModule, 
  MatProgressSpinnerModule,
  MatTooltipModule,
  MatTableModule
  ],
  templateUrl: './invoice-detail.html',
  styleUrl: './invoice-detail.css'
})
export class InvoiceDetail {
private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly invoiceService = inject(InvoiceService);
  private readonly snackBar = inject(MatSnackBar);

  invoice = signal<Invoice | null>(null);
  isLoading = signal(true);
  itemColumns: string[] = ['itemName', 'quantity', 'rate', 'total'];

  ngOnInit(): void {
    this.loadInvoice();
  }

  loadInvoice(): void {
    const invoiceId = Number(this.route.snapshot.paramMap.get('id'));
    
    if (!invoiceId) {
      this.snackBar.open('Invalid invoice ID', 'Close', { duration: 3000 });
      this.router.navigate(['/invoices']);
      return;
    }

    this.invoiceService.getInvoiceById(invoiceId).subscribe({
      next: (response) => {
        this.invoice.set(response.data);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.snackBar.open('Failed to load invoice details', 'Close', {
          duration: 3000
        });
        this.isLoading.set(false);
        this.router.navigate(['/invoices']);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/invoices']);
  }

  printInvoice(): void {
    window.print();
  }

  formatDate(date: string | Date | undefined): string {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}
