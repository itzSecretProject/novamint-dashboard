# Novamint — Finance Dashboard

Dashboard financiero en modo oscuro hecho con **React + Vite**, recreado pixel a pixel a partir de un diseño de UI.

![Novamint dashboard](docs/screenshot.png)

## Características

- Layout calcado del diseño original (1100 px) que se **escala al ancho de la ventana**, así las proporciones son idénticas en cualquier pantalla de escritorio.
- Vista **móvil** apilada por debajo de 760 px.
- Interacciones:
  - Navegación con pestaña activa.
  - _Top spending_: pasa el cursor por un segmento del medidor o de la leyenda para resaltarlo.
  - _Budget_: selector de 3 / 6 / 9 meses con barras animadas.
  - _Transaction history_: filtros All / Income / Spending.
- Sin librerías de UI: componentes propios, SVG a mano y CSS plano.
- Tipografía **Google Sans** (Google Fonts) y logos de marcas de [simple-icons](https://simpleicons.org).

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
  App.jsx                # layout + escalado responsive
  data.js                # todos los datos del dashboard
  styles.css             # estilos
  components/
    Header.jsx           # logo, navegación, acciones
    Widgets.jsx          # tarjetas: balance, gastos, presupuesto, transacciones, tarjeta…
    icons.jsx            # iconos SVG
```

Para cambiar cifras, transacciones o avatares edita `src/data.js`.

---

Diseño de UI original usado como referencia; las fotos de avatar son de [randomuser.me](https://randomuser.me).
