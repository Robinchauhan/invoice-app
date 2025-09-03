import { Component, OnInit, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { Router } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Invoice, InvoiceQuery } from '../models/invoice';
import { InvoiceService } from '../services/invoice';



@Component({
  selector: 'app-invoice-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatTooltipModule,
    MatCardModule,
    MatFormFieldModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './invoice-list.html',
  styleUrl: './invoice-list.css'
})
export class InvoiceList {
  private readonly invoiceService = inject(InvoiceService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  displayedColumns: string[] = ['invoiceNumber', 'invoiceDate', 'fromName', 'toName', 'totalAmount', 'actions'];
  dataSource = new MatTableDataSource<Invoice>();
  isLoading = signal(true);
  searchTerm = '';
  private searchSubject = new Subject<string>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit(): void {
    this.loadInvoices();
    this.setupSearch();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  setupSearch(): void {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(searchTerm => {
      this.performSearch(searchTerm);
    });
  }

  onSearchChange(searchTerm: string): void {
    this.searchSubject.next(searchTerm);
  }

  performSearch(searchTerm: string): void {
    const query: InvoiceQuery = {
      search: searchTerm || undefined,
      sortBy: 'invoiceDate',
      sortOrder: 'DESC'
    };

    this.isLoading.set(true);
    this.invoiceService.getAllInvoices(query).subscribe({
      next: (response) => {
        this.dataSource.data = response.data;
        this.isLoading.set(false);
      },
      error: (error) => {
        this.snackBar.open('Failed to load invoices', 'Close', {
          duration: 3000
        });
        this.isLoading.set(false);
      }
    });
  }

  loadInvoices(): void {
    const query: InvoiceQuery = {
      sortBy: 'invoiceDate',
      sortOrder: 'DESC'
    };

    this.invoiceService.getAllInvoices(query).subscribe({
      next: (response) => {
        this.dataSource.data = response.data;
        this.isLoading.set(false);
      },
      error: (error) => {
        this.snackBar.open('Failed to load invoices', 'Close', {
          duration: 3000
        });
        this.isLoading.set(false);
      }
    });
  }

  viewInvoice(invoice: Invoice): void {
    this.router.navigate(['/invoices', invoice.id]);
  }

  createNewInvoice(): void {
    this.router.navigate(['/invoices/create']);
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.searchSubject.next('');
  }

  formatDate(date: string | Date): string {
    return new Date(date).toLocaleDateString('en-US');
  }
}
