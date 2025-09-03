import { Routes } from '@angular/router';
import { InvoiceList } from './invoice-list/invoice-list';
import { CreateInvoice } from './create-invoice/create-invoice';
import { InvoiceDetail } from './invoice-detail/invoice-detail';

export const routes: Routes = [
  { path: '', redirectTo: '/invoices', pathMatch: 'full' },  // ✅ fixed
    {path:'invoices',component:InvoiceList},
    {path:'invoices/create',component:CreateInvoice},
    {path:'invoices/:id',component:InvoiceDetail},
    {path:'**',redirectTo:'/invoices'}
];
