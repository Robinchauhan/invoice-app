import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { InvoiceService } from '../services/invoice';
import { Invoice } from '../models/invoice';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'app-create-invoice',
  standalone: true,
  imports: [
    CommonModule,
    MatSnackBarModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    ReactiveFormsModule,
     MatFormFieldModule, 
    MatInputModule, 
  ],
  templateUrl: './create-invoice.html',
  styleUrl: './create-invoice.css'
})
export class CreateInvoice {
private readonly fb = inject(FormBuilder);
  private readonly invoiceService = inject(InvoiceService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  invoiceForm!: FormGroup;
  isSubmitting = signal(false);

  ngOnInit(): void {
    this.initializeForm();
    this.addItem(); // Add first item row
  }

  initializeForm(): void {
    this.invoiceForm = this.fb.group({
      fromName: ['', [Validators.required]],
      fromAddress: ['', [Validators.required]],
      toName: ['', [Validators.required]],
      toAddress: ['', [Validators.required]],
      items: this.fb.array([])
    });
  }

  get itemsFormArray(): FormArray {
    return this.invoiceForm.get('items') as FormArray;
  }

  createItemForm(): FormGroup {
    return this.fb.group({
      itemName: ['', [Validators.required]],
      quantity: [1, [Validators.required, Validators.min(1)]],
      rate: [0, [Validators.required, Validators.min(0.01)]],
      total: [{ value: 0, disabled: true }]
    });
  }

  addItem(): void {
    const itemForm = this.createItemForm();
    this.itemsFormArray.push(itemForm);
    
    const quantityControl = itemForm.get('quantity');
    const rateControl = itemForm.get('rate');
    const totalControl = itemForm.get('total');

    [quantityControl, rateControl].forEach(control => {
      control?.valueChanges.subscribe(() => {
        const qty = quantityControl?.value || 0;
        const rate = rateControl?.value || 0;
        totalControl?.setValue(qty * rate);
      });
    });
  }

  removeItem(index: number): void {
    if (this.itemsFormArray.length > 1) {
      this.itemsFormArray.removeAt(index);
    }
  }

  grandTotal(): number {
    return this.itemsFormArray.controls.reduce((total, item) => {
      return total + (item.get('total')?.value || 0);
    }, 0);
  }

  onSubmit(): void {
    if (this.invoiceForm.invalid) {
      this.markFormGroupTouched(this.invoiceForm);
      return;
    }

    this.isSubmitting.set(true);
    const formValue = this.invoiceForm.value;
    
    const invoice: Invoice = {
      ...formValue,
      items: formValue.items.map((item: any) => ({
        ...item,
        total: item.quantity * item.rate
      }))
    };

    this.invoiceService.createInvoice(invoice).subscribe({
      next: (response) => {
        this.snackBar.open('Invoice created successfully!', 'Close', {
          duration: 3000
        });
        this.router.navigate(['/invoices']);
      },
      error: (error) => {
        this.snackBar.open('Failed to create invoice. Please try again.', 'Close', {
          duration: 3000
        });
        this.isSubmitting.set(false);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/invoices']);
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      } else if (control instanceof FormArray) {
        control.controls.forEach(c => {
          if (c instanceof FormGroup) {
            this.markFormGroupTouched(c);
          }
        });
      } else {
        control?.markAsTouched();
      }
    });
  }
}
