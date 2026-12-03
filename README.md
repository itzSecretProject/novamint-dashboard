# Novamint — Finance Dashboard

Dashboard financiero en modo oscuro hecho con **React + Vite**, recreado pixel a pixel a partir de un diseño de UI.

![Novamint dashboard](docs/screenshot.png)

## Características

- Layout calcado del diseño original (1100 px) que se **escala al ancho de la ventana**; vista **móvil** apilada por debajo de 760 px.
- **Animado**: tarjetas que entran escalonadas, cifras que cuentan, barras que crecen, medidor que se dibuja, degradado vivo en el balance y brillo en las tarjetas.
- **6 secciones** navegables (hash router, funciona en GitHub Pages):
  - **Home** – el dashboard del diseño; cada botón ↗ lleva a su sección.
  - **Analytics** – KPIs, cash flow interactivo (6M/12M con tooltip), categorías, gasto semanal, top comercios e insight.
  - **Transactions** – buscador, filtros por tipo y categoría, lista agrupada por día y panel de detalle.
  - **Payment** – contactos, teclado numérico (también con el teclado físico), envío con animación de éxito, facturas para pagar y transferencias recientes.
  - **Plan** – metas con aporte (+$100), presupuestos con límite ajustable y proyección de ahorro con slider.
  - **Cards** – carrusel de tarjetas con giro 3D (CVV), congelar, copiar número, límite mensual y ajustes con switches.
- **Estado compartido**: enviar dinero o pagar una factura actualiza el balance, el saldo de la tarjeta y el historial en todas las secciones.
- Notificaciones, ajustes y perfil en popovers.
- Sin librerías de UI: componentes propios, SVG a mano y CSS plano. Tipografía **Google Sans**, iconos de [lucide](https://lucide.dev) y logos de [simple-icons](https://simpleicons.org).

## Uso

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera dist/
```

## Deploy en GitHub Pages

El workflow `.github/workflows/deploy.yml` publica el sitio en cada push a `main`.
En el repo: **Settings → Pages → Source: GitHub Actions**.

## Estructura

```
src/
  App.jsx                # router + escalado responsive
  store.jsx              # estado compartido (balance, transacciones, tarjetas, metas…)
  data.js                # todos los datos de ejemplo
  styles.css             # estilos y animaciones
  lib/                   # formato de dinero/fechas y hooks (count-up, router, tamaño)
  components/            # Header, iconos, gráficos y piezas de UI
  pages/                 # Home, Analytics, Transactions, Payment, Plan, Cards
```

Para cambiar cifras, transacciones o avatares edita `src/data.js`.

---

Diseño de UI original usado como referencia; las fotos de avatar son de [randomuser.me](https://randomuser.me).
