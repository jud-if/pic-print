# PicPrint

Aplicación open source para acomodar e imprimir fotos en medidas exactas. Funciona en el navegador (PWA) y en Android (Capacitor). Las fotos se procesan en el dispositivo y no se suben a ningún servidor.

## Funciones
- Distribución por cantidad o por tamaño en mm, con marcas de corte
- A4, Carta, Oficio (216 × 330 mm) y 10×15 cm
- Exportación a PDF y JPEG a 300 DPI, e impresión directa

## Usar en Android

### Opción 1: Modo web / PWA (sin instalar APK)
1. Abre **https://jud-if.github.io/pic-print/** en Chrome desde tu celular.
2. Toca el menú **⋮** → **Instalar aplicación** (o *Agregar a la pantalla principal*).
3. Se abre a pantalla completa y funciona sin conexión después de la primera carga.

> En el navegador móvil, el botón **Imprimir ahora** descarga el PDF para que lo abras e imprimas al 100 %.

### Opción 2: Descargar e instalar el APK (con impresión nativa)
1. Ve a la pestaña [Actions](https://github.com/jud-if/pic-print/actions) → **Build Android APK**.
2. Entra en la última ejecución en verde (✓), baja hasta **Artifacts** y descarga **`pic-print-debug-apk`**.
3. Descomprime el archivo `.zip` en tu Android, abre `app-debug.apk` y permite instalar apps de orígenes desconocidos.

El APK incluye impresión directa con el diálogo del sistema (`PdfPrintPlugin`).

## Desarrollo
Requiere Node 24 o superior.

    npm ci
    npm run dev
    npm test

## Compilar Android localmente
Requiere Android Studio 2026.1.4 o superior.

    npm run android:sync
    npm run android:open

## Imprimir en tamaño real
Selecciona escala 100 % y desactiva "ajustar a la página".

## Licencia
MIT
