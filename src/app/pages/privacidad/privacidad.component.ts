import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-privacidad',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-screen bg-background text-on-surface flex flex-col">
      <header class="sticky top-0 z-50 bg-surface/80 backdrop-blur-xl border-b border-white/10">
        <nav class="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <a routerLink="/" class="text-2xl font-bold tracking-tighter text-primary">MOVEX</a>
          <div class="flex items-center gap-6 text-sm">
            <a routerLink="/eliminar-cuenta" class="text-on-surface-variant hover:text-primary transition-colors">
              Eliminar Cuenta
            </a>
            <a routerLink="/" class="px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-primary font-semibold transition-colors">
              Volver al inicio
            </a>
          </div>
        </nav>
      </header>

      <main class="flex-1 max-w-4xl mx-auto w-full px-6 py-12 space-y-8">
        <div class="space-y-3 border-b border-white/10 pb-6">
          <span class="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-widest bg-primary/10 text-primary border border-primary/20">
            Documento Legal • Colombia
          </span>
          <h1 class="text-3xl md:text-4xl font-bold text-white">Política de Privacidad — MOVEX</h1>
          <p class="text-sm text-on-surface-variant">
            Aplicación móvil <strong class="text-white">MOVEX</strong> (<code class="text-primary">com.movexcolombia.app</code>) • Última actualización: diciembre de 2026
          </p>
        </div>

        <section class="glass-card rounded-2xl p-6 md:p-8 space-y-4 border border-white/10 bg-surface-container-low/60">
          <h2 class="text-xl font-bold text-primary">1. Responsable del Tratamiento</h2>
          <p class="text-sm md:text-base text-on-surface-variant leading-relaxed">
            <strong class="text-white">MOVEX Colombia</strong> opera la plataforma de movilidad y domicilios MOVEX en la República de Colombia, dando cumplimiento a la Ley Estatutaria 1581 de 2012, el Decreto 1377 de 2013 y las políticas vigentes de Google Play.
          </p>
          <ul class="text-sm text-on-surface-variant space-y-1">
            <li><strong class="text-white">Correo de soporte y privacidad:</strong> <a href="mailto:nicolastulcan28@gmail.com" class="text-primary underline">nicolastulcan28&#64;gmail.com</a></li>
            <li><strong class="text-white">Sitio web oficial:</strong> <a href="https://movexcolombia.netlify.app" class="text-primary underline">https://movexcolombia.netlify.app</a></li>
          </ul>
        </section>

        <section class="glass-card rounded-2xl p-6 md:p-8 space-y-4 border border-white/10 bg-surface-container-low/60">
          <h2 class="text-xl font-bold text-primary">2. Datos que Recopilamos</h2>
          <div class="space-y-3 text-sm md:text-base text-on-surface-variant leading-relaxed">
            <p><strong class="text-white">a) Información personal y de cuenta:</strong> nombre completo, correo electrónico, número de teléfono (+57), direcciones guardadas (casa, trabajo, favoritos), puntos de origen/destino e identificadores internos de usuario.</p>
            <p><strong class="text-white">b) Ubicación geográfica (en primer plano):</strong> recopilamos ubicación precisa y aproximada mediante GPS únicamente mientras la aplicación está abierta y en uso activo, con el fin de mostrar tu posición en el mapa, calcular rutas y tarifas, asignar conductores cercanos y permitir el seguimiento del viaje o domicilio en curso. <strong class="text-white">MOVEX no recopila ni rastrea tu ubicación en segundo plano cuando la aplicación está cerrada.</strong></p>
            <p><strong class="text-white">c) Fotos, archivos y documentos:</strong> fotografía de perfil, comprobantes de transferencia bancaria cargados por conductores para recarga de saldo de comisiones y documentos de verificación vehicular exigidos por la normativa de tránsito colombiana (SOAT, licencia de conducción, tarjeta de propiedad, revisión tecnomecánica o registro de bicicleta).</p>
            <p><strong class="text-white">d) Mensajes de soporte:</strong> solicitudes, descripciones y respuestas enviadas a través del módulo de Mesa de Ayuda / Tickets dentro de la aplicación.</p>
          </div>
        </section>

        <section class="glass-card rounded-2xl p-6 md:p-8 space-y-4 border border-white/10 bg-surface-container-low/60">
          <h2 class="text-xl font-bold text-primary">3. Finalidad del Tratamiento</h2>
          <ul class="list-disc list-inside space-y-2 text-sm md:text-base text-on-surface-variant">
            <li>Crear, autenticar y administrar cuentas de Clientes y Conductores.</li>
            <li>Gestionar solicitudes de transporte y envíos en tiempo real dentro de Colombia.</li>
            <li>Verificar la identidad y documentación habilitante de los conductores aliados.</li>
            <li>Procesar solicitudes de recarga de saldo y gestionar la billetera operativa del conductor.</li>
            <li>Brindar soporte técnico, atención de incidentes y seguridad durante los servicios.</li>
          </ul>
        </section>

        <section class="glass-card rounded-2xl p-6 md:p-8 space-y-4 border border-white/10 bg-surface-container-low/60">
          <h2 class="text-xl font-bold text-primary">4. Seguridad y Transferencia de Datos</h2>
          <p class="text-sm md:text-base text-on-surface-variant leading-relaxed">
            Toda la comunicación entre la aplicación MOVEX y nuestros servidores viaja cifrada mediante protocolos <strong class="text-white">HTTPS/TLS</strong>. MOVEX <strong class="text-white">no vende ni comparte datos personales con terceros</strong> con fines publicitarios ni utiliza SDKs de anuncios. Durante un servicio activo, únicamente se muestran entre el Cliente y el Conductor asignado los datos operativos indispensables (nombre, vehículo, calificación, ubicación de recogida/destino y contacto).
          </p>
        </section>

        <section class="glass-card rounded-2xl p-6 md:p-8 space-y-4 border border-white/10 bg-surface-container-low/60">
          <h2 class="text-xl font-bold text-primary">5. Derechos ARCO y Eliminación de Cuenta</h2>
          <p class="text-sm md:text-base text-on-surface-variant leading-relaxed">
            Como titular de los datos puedes conocer, actualizar, rectificar o solicitar la eliminación permanente de tu cuenta y datos personales en cualquier momento a través de nuestro portal dedicado o escribiendo a <a href="mailto:nicolastulcan28@gmail.com" class="text-primary underline">nicolastulcan28&#64;gmail.com</a>.
          </p>
          <div class="pt-2">
            <a routerLink="/eliminar-cuenta" class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-on-primary font-bold text-sm hover:opacity-90 transition-opacity">
              Ir al formulario de eliminación de cuenta
            </a>
          </div>
        </section>
      </main>

      <footer class="border-t border-white/10 py-6 text-center text-xs text-on-surface-variant">
        © 2026 MOVEX Colombia • <a routerLink="/privacidad" class="hover:text-primary">Privacidad</a> • <a routerLink="/eliminar-cuenta" class="hover:text-primary">Eliminar Cuenta</a>
      </footer>
    </div>
  `,
})
export class PrivacidadComponent {}
