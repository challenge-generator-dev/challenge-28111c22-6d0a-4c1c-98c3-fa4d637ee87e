import type { ComponentType, ReactNode } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
} from 'react-router-dom';

import * as OrderEditPageModule from '../features/orders/pages/OrderEditPage';
import * as OrdersPageModule from '../features/orders/pages/OrdersPage';

/**
 * Resuelve las páginas tanto si se publican con exportación nombrada como
 * predeterminada. Así el enrutador conserva un único punto de composición sin
 * acoplarse al detalle de exportación de cada feature.
 */
function resolvePage(
  moduleExports: object,
  exportName: string,
): ComponentType {
  const exportsRecord = moduleExports as Record<string, unknown>;
  const candidate = exportsRecord[exportName] ?? exportsRecord.default;

  if (
    candidate !== null &&
    (typeof candidate === 'function' || typeof candidate === 'object')
  ) {
    return candidate as ComponentType;
  }

  return function UnavailablePage() {
    return (
      <section className="route-state route-state--error" role="alert">
        <p className="route-state__eyebrow">Navegación no disponible</p>
        <h1>No fue posible cargar la página solicitada</h1>
        <p>
          La ruta está registrada, pero el módulo {exportName} no expone un
          componente React válido. Revisa la compilación antes de continuar.
        </p>
        <Link className="button button--primary" to="/orders">
          Volver al listado
        </Link>
      </section>
    );
  };
}

const OrdersPage = resolvePage(OrdersPageModule, 'OrdersPage');
const OrderEditPage = resolvePage(OrderEditPageModule, 'OrderEditPage');

function navigationClassName(isActive: boolean): string {
  return `app-nav__link${isActive ? ' app-nav__link--active' : ''}`;
}

function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#contenido-principal">
        Saltar al contenido principal
      </a>

      <header className="app-header">
        <div className="app-header__content">
          <Link
            className="app-brand"
            to="/orders"
            aria-label="Ir al listado de órdenes"
          >
            <span className="app-brand__mark" aria-hidden="true">
              O
            </span>
            <span className="app-brand__text">
              <strong>Order Desk</strong>
              <small>Consola de operaciones</small>
            </span>
          </Link>

          <nav className="app-nav" aria-label="Navegación principal">
            <NavLink
              to="/orders"
              end
              className={({ isActive }) => navigationClassName(isActive)}
            >
              Órdenes
            </NavLink>
            <NavLink
              to="/orders/new"
              className={({ isActive }) => navigationClassName(isActive)}
            >
              Nueva orden
            </NavLink>
          </nav>
        </div>
      </header>

      <main
        id="contenido-principal"
        className="app-main"
        tabIndex={-1}
      >
        {children}
      </main>
    </div>
  );
}

function NotFoundPage() {
  return (
    <section
      className="route-state"
      aria-labelledby="not-found-title"
    >
      <p className="route-state__eyebrow">Error 404</p>
      <h1 id="not-found-title">La ruta solicitada no existe</h1>
      <p>
        Comprueba la dirección o regresa al listado para consultar las órdenes
        disponibles.
      </p>
      <div className="route-state__actions">
        <Link className="button button--primary" to="/orders">
          Ver órdenes
        </Link>
        <Link className="button button--secondary" to="/orders/new">
          Crear una orden
        </Link>
      </div>
    </section>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route
            path="/"
            element={<Navigate to="/orders" replace />}
          />

          <Route path="/orders" element={<OrdersPage />} />
          <Route
            path="/orders/new"
            element={<OrdersPage key="create-order" />}
          />
          <Route
            path="/orders/create"
            element={<Navigate to="/orders/new" replace />}
          />

          <Route
            path="/orders/:orderId/edit"
            element={<OrderEditPage />}
          />
          <Route
            path="/orders/:orderId"
            element={<OrderEditPage />}
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}

export default App;