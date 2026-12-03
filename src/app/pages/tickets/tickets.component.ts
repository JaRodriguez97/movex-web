import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  SupportService,
  SupportTicket,
} from '../../core/services/support.service';

@Component({
  selector: 'app-tickets',
  templateUrl: './tickets.component.html',
  styleUrls: ['./tickets.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule],
})
export class TicketsComponent implements OnInit {
  private supportService = inject(SupportService);
  private cdr = inject(ChangeDetectorRef);

  tickets: SupportTicket[] = [];
  selectedTicket: SupportTicket | null = null;
  loading: boolean = true;

  // Stats
  openTicketsCount: number = 0;
  inProgressTicketsCount: number = 0;
  closedTicketsCount: number = 0;

  ngOnInit() {
    this.loadTickets();
  }

  loadTickets() {
    this.loading = true;
    this.supportService.getTickets().subscribe({
      next: (data) => {
        this.tickets = data || [];
        this.calculateStats();
        this.loading = false;

        // Auto select first ticket if none selected and lists exist
        if (this.tickets.length > 0 && !this.selectedTicket) {
          this.selectTicket(this.tickets[0]);
        } else if (this.selectedTicket) {
          const updated = this.tickets.find(
            (t) => t.id === this.selectedTicket!.id,
          );
          if (updated) this.selectTicket(updated);
        }

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading admin support tickets:', err);
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  selectTicket(ticket: SupportTicket) {
    this.supportService.getTicketById(ticket.id).subscribe({
      next: (fullTicket) => {
        this.selectedTicket = fullTicket;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error fetching ticket detail:', err);
        this.selectedTicket = ticket;
        this.cdr.detectChanges();
      },
    });
  }

  calculateStats() {
    this.openTicketsCount = this.tickets.filter(
      (t) => t.status === 'OPEN',
    ).length;
    this.inProgressTicketsCount = this.tickets.filter(
      (t) => t.status === 'IN_PROGRESS',
    ).length;
    this.closedTicketsCount = this.tickets.filter(
      (t) => t.status === 'CLOSED' || t.status === 'RESOLVED',
    ).length;
  }

  changeStatus(status: 'IN_PROGRESS' | 'CLOSED') {
    if (!this.selectedTicket) return;

    const obs =
      status === 'CLOSED'
        ? 'Ticket cerrado y resuelto por el administrador.'
        : 'Ticket escalado a soporte de nivel 3.';
    this.supportService
      .updateTicketStatus(this.selectedTicket.id, status, obs)
      .subscribe({
        next: () => {
          alert(`Ticket actualizado a estado: ${status}`);
          this.loadTickets();
        },
        error: (err) => {
          console.error('Error updating ticket status:', err);
          alert(err?.error?.message || 'Error al actualizar el ticket.');
        },
      });
  }

  replyMessage: string = '';
  sendingReply: boolean = false;

  onSendReply() {
    if (!this.selectedTicket || !this.replyMessage.trim() || this.sendingReply)
      return;

    this.sendingReply = true;
    const msg = this.replyMessage.trim();

    this.supportService.addMessage(this.selectedTicket.id, msg).subscribe({
      next: (created) => {
        if (!this.selectedTicket!.messages) {
          this.selectedTicket!.messages = [];
        }
        this.selectedTicket!.messages.push(created);
        if (this.selectedTicket!.status === 'OPEN') {
          this.selectedTicket!.status = 'IN_PROGRESS';
        }
        this.replyMessage = '';
        this.sendingReply = false;
        this.calculateStats();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error sending reply to ticket:', err);
        alert(err?.error?.message || 'Error al enviar respuesta');
        this.sendingReply = false;
        this.cdr.detectChanges();
      },
    });
  }
}
