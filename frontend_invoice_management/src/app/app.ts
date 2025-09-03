import { Component,signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { InvoiceList } from './invoice-list/invoice-list';
import { CreateInvoice } from './create-invoice/create-invoice';

@Component({
  selector: 'app-root',
    standalone: true, 
  imports: [RouterOutlet, MatToolbarModule, MatIconModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = 'Invoice Management';
}
