import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-eliminar-cuenta',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-background text-on-surface flex flex-col">
      <header class="sticky top-0 z-50 bg-surface/80 backdrop-blur-xl border-b border-white/10">
        <nav class="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <a routerLink="/" class="text-2xl font-bold tracking-tighter text-primary">MOVEX</a>
          <div class="flex items-center gap-6 text-sm">
            <a routerLink="/privacidad" class="text-on-surface-variant hover:text-primary transition-colors">
              Política de Privacidad
            </a>
            <a routerLink="/" class="px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-primary font-semibold transition-colors">
              Volver al inicio
            </a>
          </div>
        </nav>
      </header>

      <main class="flex-1 max-w-4xl mx-auto w-full px-6 py-12 space-y-8">
        <div class="space-y-3 border-b border-white/10 pb-6">
          <span class="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-widest bg-rose-500/10 text-rose-300 border border-rose-500/20">
            Gestión de Cuenta • MOVEX
          </span>
          <h1 class="text-3xl md:text-4xl font-bold text-white">
            MOVEX (com.movexcolombia.app) — Solicitud de Eliminación de Cuenta y Datos
          </h1>
          <p class="text-sm text-on-surface-variant">
            Si deseas eliminar tu cuenta de Cliente o Conductor en la aplicación <strong class="text-white">MOVEX</strong> y los datos asociados, sigue los pasos indicados a continuación o envía tu solicitud mediante este formulario.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section class="glass-card rounded-2xl p-6 space-y-4 border border-white/10 bg-surface-container-low/60">
            <h2 class="text-lg font-bold text-primary">Pasos para solicitar la eliminación</h2>
            <ol class="list-decimal list-inside space-y-2 text-sm text-on-surface-variant leading-relaxed">
              <li>Diligencia el formulario en esta página con el correo electrónico y número de teléfono (+57) registrados en MOVEX.</li>
              <li>Alternativamente, desde la app MOVEX ingresa a <strong class="text-white">Perfil → Solicitar eliminación de cuenta</strong>, o escribe directamente a <a href="mailto:nicolastulcan28@gmail.com" class="text-primary underline">nicolastulcan28&#64;gmail.com</a> desde tu correo registrado.</li>
              <li>Nuestro equipo verificará la titularidad de la cuenta y procesará la baja definitiva en un plazo máximo de <strong class="text-white">15 días hábiles</strong>.</li>
            </ol>
          </section>

          <section class="glass-card rounded-2xl p-6 space-y-4 border border-white/10 bg-surface-container-low/60">
            <h2 class="text-lg font-bold text-primary">Alcance y retención de datos</h2>
            <div class="space-y-3 text-sm text-on-surface-variant leading-relaxed">
              <p><strong class="text-white">Datos eliminados permanentemente:</strong> credenciales de acceso, nombre, correo electrónico, teléfono, foto de perfil, direcciones frecuentes guardadas, tokens de sesión y documentos vehiculares cargados.</p>
              <p><strong class="text-white">Datos conservados temporalmente:</strong> registros contables básicos de viajes completados, comisiones y comprobantes de recarga que la ley tributaria o comercial colombiana exige conservar para auditoría y prevención de fraude, los cuales quedan desvinculados del perfil activo.</p>
            </div>
          </section>
        </div>

        <section class="glass-card rounded-2xl p-6 md:p-8 border border-white/10 bg-surface-container-low/60">
          <h2 class="text-xl font-bold text-white mb-4">Formulario de solicitud de eliminación</h2>

          <div *ngIf="submitted" class="p-5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-3">
            <h3 class="font-bold text-emerald-300 text-base">Solicitud generada correctamente</h3>
            <p class="text-sm text-on-surface-variant">
              Hemos preparado los datos de tu solicitud para la cuenta <strong class="text-white">{{ email }}</strong> ({{ accountType }}). Para completar la verificación de identidad, pulsa el botón inferior para enviar el correo directo a soporte (<strong class="text-white">nicolastulcan28&#64;gmail.com</strong>):
            </p>
            <div class="flex flex-wrap gap-3 pt-1">
              <a [href]="mailtoHref"
                 class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-bold text-sm hover:opacity-90 transition-opacity">
                Enviar solicitud por correo ahora
              </a>
              <button type="button" (click)="resetForm()"
                      class="px-5 py-2.5 rounded-full border border-white/15 text-sm text-on-surface-variant hover:text-white transition-colors">
                Nueva solicitud
              </button>
            </div>
          </div>

          <form *ngIf="!submitted" (ngSubmit)="onSubmit()" class="space-y-4">
            <div *ngIf="errorMessage" class="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              {{ errorMessage }}
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-on-surface-variant mb-1.5">Correo registrado en MOVEX *</label>
                <input [(ngModel)]="email" name="email" type="email" required placeholder="usuario@correo.com"
                       class="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-on-surface-variant mb-1.5">Celular registrado (+57) *</label>
                <input [(ngModel)]="phone" name="phone" type="tel" required placeholder="300 000 0000"
                       class="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-primary" />
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-on-surface-variant mb-1.5">Tipo de cuenta *</label>
              <select [(ngModel)]="accountType" name="accountType"
                      class="w-full rounded-xl bg-[#1a1c20] border border-white/10 px-4 py-3 text-sm text-white focus:outline-none focus:border-primary">
                <option value="Cliente">Cliente</option>
                <option value="Conductor">Conductor</option>
                <option value="Ambos">Ambos</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-semibold text-on-surface-variant mb-1.5">Motivo (opcional)</label>
              <textarea [(ngModel)]="reason" name="reason" rows="3" placeholder="Cuéntanos si deseas eliminar todos tus datos..."
                        class="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-primary"></textarea>
            </div>

            <button type="submit"
                    class="w-full md:w-auto px-8 py-3.5 rounded-full bg-primary text-on-primary font-bold text-sm hover:opacity-90 transition-opacity">
              Solicitar eliminación de cuenta
            </button>
          </form>
        </section>
      </main>

      <footer class="border-t border-white/10 py-6 text-center text-xs text-on-surface-variant">
        © 2026 MOVEX Colombia • <a routerLink="/privacidad" class="hover:text-primary">Política de Privacidad</a> • <a href="mailto:nicolastulcan28@gmail.com" class="hover:text-primary">nicolastulcan28&#64;gmail.com</a>
      </footer>
    </div>
  `,
})
export class EliminarCuentaComponent {
  email = '';
  phone = '';
  accountType = 'Cliente';
  reason = '';
  submitted = false;
  errorMessage = '';

  get mailtoHref(): string {
    const subject = encodeURIComponent('Solicitud de eliminacion de cuenta MOVEX');
    const body = encodeURIComponent(
      `Hola equipo de MOVEX,\n\nSolicito la eliminacion definitiva de mi cuenta y datos personales asociados.\n\nCorreo registrado: ${this.email}\nTelefono: ${this.phone}\nTipo de cuenta: ${this.accountType}\nMotivo: ${this.reason || 'No especificado'}\n`
    );
    return `mailto:nicolastulcan28@gmail.com?subject=${subject}&body=${body}`;
  }

  onSubmit() {
    this.errorMessage = '';
    const trimmedEmail = this.email.trim();
    const trimmedPhone = this.phone.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      this.errorMessage = 'Ingresa un correo electrónico válido.';
      return;
    }
    if (!trimmedPhone || trimmedPhone.length < 7) {
      this.errorMessage = 'Ingresa el número de celular registrado.';
      return;
    }
    this.submitted = true;
  }

  resetForm() {
    this.submitted = false;
    this.errorMessage = '';
  }
}
