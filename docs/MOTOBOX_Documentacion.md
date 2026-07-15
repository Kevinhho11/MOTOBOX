# Documentación del proyecto MOTOBOX 🏍️✨

## Resumen
MOTOBOX es una aplicación Next.js para gestión de reservas y presentación de servicios de lavado de motos. Esta documentación explica qué se puede hacer con el proyecto, cómo ejecutarlo, estructura de archivos, componentes principales, rutas API, y pautas para personalización y despliegue.

---

## Contenido
- **Resumen**
- **Requisitos**
- **Instalación y ejecución**
- **Estructura del proyecto**
- **Componentes y funcionalidades**
- **APIs**
- **Datos y assets**
- **Cómo cambiar imágenes y favicon**
- **Notas de despliegue**
- **Contacto / Soporte**

---

## Requisitos ⚙️
- Node.js (recomendado 18+)
- pnpm (o npm/yarn) 
- Windows / macOS / Linux


## Instalación y ejecución 🚀
1. Instala dependencias:

```bash
pnpm install
```

2. Inicia servidor de desarrollo:

```bash
pnpm dev
```

- Puerto por defecto: `3000`. Si está ocupado, Next intentará otro puerto (ej. `3001`).

3. Build para producción:

```bash
pnpm build
pnpm start
```

---

## Estructura del proyecto 📁

| Ruta | Descripción |
|---|---|
| `app/` | Rutas y layout principal de Next.js (servidor y componentes). |
| `components/` | Componentes React reutilizables (UI, booking, services, etc.). |
| `lib/` | Utilidades y lógica compartida (`pricing.ts`, `utils.ts`). |
| `data/` | Datos estáticos de ejemplo (`reservations.json`). |
| `public/` | Imágenes y assets públicos (`icon.svg`, `moto_espuma_neon.png`, ...). |
| `app/api/` | Endpoints API (ej. `reservations/route.ts`). |


## Componentes principales y qué hacen 🧩

| Componente | Archivo | Descripción |
|---|---:|---|
| Services | `components/services.tsx` | Muestra los servicios (Lavado Básico, Premium, etc.), imágenes y botones de selección. |
| Booking | `components/booking.tsx` | Formulario para reservar, gestión de estados, envío a la API y envío a WhatsApp. |
| Navbar | `components/navbar.tsx` | Navegación principal. |
| Hero | `components/hero.tsx` | Encabezado principal con imagen. |
| Gallery | `components/gallery.tsx` | Galería de imágenes. |
| Footer | `components/footer.tsx` | Pie de página y enlaces. |
| Loader | `components/loader.tsx` | Animación de carga. |

> Nota: revisa la carpeta `components/` para una lista completa de archivos.


## Funciones importantes (resumen técnico) 🔍

- `handleSelectService(title: string)` (en `components/services.tsx`): guarda el servicio seleccionado en `localStorage` y dispara un evento `motobox-service-selected`.
- En `components/booking.tsx`:
  - `getStoredSelectedService()` y `setStoredSelectedService(...)`: sincronizan el servicio seleccionado.
  - `loadAvailability(date, washer, mode)`: consume la API `/api/reservations` con `?availability=1` para obtener horarios disponibles.
  - `handleSubmit(event)`: crea reserva POST `/api/reservations`, maneja respuesta y abre WhatsApp para notificación.
  - `sendToWhatsApp(...)`: construye el mensaje con emojis y abre `https://api.whatsapp.com/send?...` (encodeURIComponent + normalización NFC para preservar emojis).


## Rutas/API 🛰️

- `POST /api/reservations` — crear una reserva (usa `app/api/reservations/route.ts`).
- `GET /api/reservations?availability=1&date=YYYY-MM-DD&washer=name` — obtener disponibilidad.

Revisa: [app/api/reservations/route.ts](app/api/reservations/route.ts#L1)


## Datos y assets 📦
- Datos de ejemplo: `data/reservations.json`
- Imágenes y favicons: carpeta `public/` incluyendo `moto_espuma_neon.png`, `icon.svg`, `icon-light-32x32.png`, `icon-dark-32x32.png`, etc.

Tabla rápida de imágenes usadas:

| Uso | Archivo en `public/` |
|---|---|
| Imagen Lavado Básico | `moto_espuma_neon.png` |
| Favicon principal | `icon.svg` |


## Cómo cambiar la foto de un servicio (ejemplo: Lavado Básico) 🖼️
1. Reemplaza la imagen en `public/` o añade una nueva.
2. Actualiza la ruta en `components/services.tsx` en el objeto del servicio (prop `image`).

Ejemplo: `image: '/moto_espuma_neon.png'`.


## Cómo cambiar el favicon 🪪
- Favicon configurado en `app/layout.tsx` a través de la constante `metadata.icons`.
- Para usar `icon.svg` ya está actualizado: `icons: { icon: '/icon.svg', apple: '/apple-icon.png' }`.

Revisar: [app/layout.tsx](app/layout.tsx#L1)


## Emojis en WhatsApp ✅
- Se normaliza el mensaje con `message.normalize('NFC')` y luego `encodeURIComponent()` antes de abrir `https://api.whatsapp.com/send?phone=...&text=...`.
- Si aún ves `?` en lugar de emojis, puede deberse al cliente o a un emoji no soportado por la fuente/dispositivo. Prueba con estos emojis seguros: ✅, 🛵, 📅, ⏰.


## Buenas prácticas y notas de desarrollo 🛠️
- Mantén imágenes en `public/` y referencias relativas desde componentes.
- Para pruebas locales de WhatsApp, asegúrate que el navegador permita abrir `https://api.whatsapp.com`.
- Para producción, configura variables de entorno pertinentes en `.env` (si agregas claves o servicios externos).


## Despliegue 📦
- Build y start con `pnpm build` y `pnpm start`.
- Deploy sugerido: Vercel (Next.js nativo) o cualquier plataforma que soporte Node.js.


## Contacto / Soporte 📬
Si necesitas cambios adicionales (ej. generar un `.docx` nativo, exportar PDF optimizado para impresión, cambios de copy o nuevas secciones), dime y lo genero.

---

*Archivo generado automáticamente por el equipo de desarrollo.*
