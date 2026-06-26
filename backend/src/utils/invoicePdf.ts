import PDFDocument from 'pdfkit';
import { Response } from 'express';
import { SettingsService } from '../services/settings.service';

interface InvoiceItem {
  productName: string;
  quantity: number;
  pricePerKg: number;
  totalPrice: number;
}

interface InvoiceData {
  orderNumber: string;
  createdAt: Date;
  customer: { name: string; phone: string; houseName?: string | null; street?: string | null; landmark?: string | null; pincode?: string | null };
  items: InvoiceItem[];
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  deliveryCharge: number;
  netAmount: number;
  notes?: string | null;
}

export async function generateInvoicePdf(order: InvoiceData, res: Response) {
  const settings = await SettingsService.get();

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=invoice-${order.orderNumber}.pdf`);

  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  doc.pipe(res);

  // Header
  doc.fontSize(20).font('Helvetica-Bold').text(settings.shopName, { align: 'center' });
  if (settings.address) doc.fontSize(9).font('Helvetica').text(settings.address, { align: 'center' });
  if (settings.phone) doc.text(`Phone: ${settings.phone}`, { align: 'center' });
  if (settings.gstNumber) doc.text(`GST: ${settings.gstNumber}`, { align: 'center' });

  doc.moveDown();
  doc.fontSize(14).font('Helvetica-Bold').text('TAX INVOICE', { align: 'center' });
  doc.moveDown(0.5);

  // Order info
  doc.fontSize(10).font('Helvetica');
  doc.text(`Invoice No: ${order.orderNumber}`);
  doc.text(`Date: ${order.createdAt.toLocaleString('en-IN')}`);
  doc.moveDown();

  // Customer
  doc.font('Helvetica-Bold').text('Bill To:');
  doc.font('Helvetica');
  doc.text(order.customer.name);
  doc.text(`Phone: ${order.customer.phone}`);
  const address = [order.customer.houseName, order.customer.street, order.customer.landmark, order.customer.pincode]
    .filter(Boolean)
    .join(', ');
  if (address) doc.text(address);
  doc.moveDown();

  // Table header
  const tableTop = doc.y;
  const col1 = 50;
  const col2 = 280;
  const col3 = 350;
  const col4 = 420;

  doc.font('Helvetica-Bold').fontSize(9);
  doc.text('Item', col1, tableTop);
  doc.text('Qty (Kg)', col2, tableTop);
  doc.text('Rate', col3, tableTop);
  doc.text('Amount', col4, tableTop);
  doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

  let y = tableTop + 25;
  doc.font('Helvetica').fontSize(9);

  for (const item of order.items) {
    if (y > 700) {
      doc.addPage();
      y = 50;
    }
    doc.text(item.productName, col1, y, { width: 220 });
    doc.text(item.quantity.toFixed(3), col2, y);
    doc.text(`₹${item.pricePerKg.toFixed(2)}`, col3, y);
    doc.text(`₹${item.totalPrice.toFixed(2)}`, col4, y);
    y += 20;
  }

  doc.moveTo(50, y).lineTo(550, y).stroke();
  y += 15;

  const summaryX = 350;
  const addLine = (label: string, value: number, bold = false) => {
    doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(10);
    doc.text(label, summaryX, y);
    doc.text(`₹${value.toFixed(2)}`, col4, y);
    y += 18;
  };

  addLine('Subtotal:', order.subtotal);
  if (order.discountAmount > 0) addLine('Discount:', -order.discountAmount);
  addLine(`Tax (${settings.taxRate}%):`, order.taxAmount);
  addLine('Delivery:', order.deliveryCharge);
  addLine('Net Amount:', order.netAmount, true);

  doc.moveDown(2);
  if (settings.billFooter) {
    doc.fontSize(9).font('Helvetica').text(settings.billFooter, { align: 'center' });
  }

  doc.end();
}
