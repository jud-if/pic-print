# PicPrint

Aplicación open source para acomodar e imprimir fotos en medidas exactas. Funciona en el navegador (PWA) y en Android (Capacitor). Las fotos se procesan en el dispositivo y no se suben a ningún servidor.

## Funciones
- Distribución por cantidad o por tamaño en mm, con marcas de corte
- A4, Carta, Oficio (216 × 330 mm) y 10×15 cm
- Exportación a PDF y JPEG a 300 DPI, e impresión directa

## Desarrollo
Requiere Node 24 o superior.

    npm ci
    npm run dev
    npm test

## Android
Requiere Android Studio 2026.1.4 o superior.

    npm run android:sync
    npm run android:open

## Imprimir en tamaño real
Selecciona escala 100 % y desactiva "ajustar a la página".

## Licencia
MIT
