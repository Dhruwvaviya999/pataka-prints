import { useEffect, useRef } from 'react';
import { createBrowserRouter, Link, Outlet, RouterProvider, ScrollRestoration, useLocation } from 'react-router-dom';
import { StoreProvider } from './store/StoreProvider';
import { ToastProvider } from './components/Toast';
import { Footer, Header } from './components/Header';
import { ListingPage } from './pages/ListingPage';
import { BagPage } from './pages/BagPage';
import { CouponsPage } from './pages/CouponsPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { SuccessPage } from './pages/SuccessPage';

function Layout() {
  const { pathname } = useLocation();
  const calm = pathname.startsWith('/checkout');
  const isFirstRender = useRef(true);

  // After client-side navigation, move focus to the new page so screen readers announce it.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const heading = document.querySelector<HTMLElement>('main h1');
    (heading ?? document.getElementById('main'))?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header calm={calm} />
      <main id="main" tabIndex={-1} data-mood={calm ? 'calm' : 'loud'}>
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </>
  );
}

function NotFound() {
  return (
    <div className="container empty">
      <h1 tabIndex={-1}>Wrong wall</h1>
      <p>There's nothing hanging at this address.</p>
      <Link to="/" className="btn btn--primary">
        Back to the shop
      </Link>
    </div>
  );
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <ListingPage /> },
      { path: '/wishlist', element: <ListingPage wishlistOnly /> },
      { path: '/bag', element: <BagPage /> },
      { path: '/bag/coupons', element: <CouponsPage /> },
      { path: '/checkout', element: <CheckoutPage /> },
      { path: '/order/:orderId', element: <SuccessPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export function App() {
  return (
    <StoreProvider>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </StoreProvider>
  );
}
