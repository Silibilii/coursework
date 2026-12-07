import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import ProductList, { INITIAL_CATALOG_VIEW } from "./components/ProductList.jsx";
import ProductDetail from "./components/ProductDetail.jsx";
import AdminLogin from "./components/AdminLogin.jsx";
import ProductForm from "./components/ProductForm.jsx";
import { api, getErrorMessage, sessionUrl } from "./api.js";

export default function App() {
  const [session, setSession] = useState(null);
  const [catalogView, setCatalogView] = useState(INITIAL_CATALOG_VIEW);
  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const isAdmin = session?.authenticated === true;

  useEffect(() => {
    let active = true;
    api.get(sessionUrl)
      .then(({ data }) => { if (active) setSession(data); })
      .catch(() => { if (active) setSession({ authenticated: false }); });
    return () => { active = false; };
  }, []);

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError("");
    try {
      const { data } = await api.delete(sessionUrl, {
        headers: { "X-CSRF-Token": session.csrfToken },
      });
      setSession(data);
    } catch (error) {
      if (error.response?.status === 401) {
        setSession({ authenticated: false });
      } else {
        setLogoutError(getErrorMessage(error, "Не удалось выйти. Попробуйте ещё раз."));
      }
    } finally {
      setLoggingOut(false);
    }
  }

  const editor = session === null ? <p className="status">Проверяем вход…</p> : isAdmin
    ? <ProductForm csrfToken={session.csrfToken} />
    : <Navigate to="/admin/login" replace />;

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/">
            <span className="brand-mark" aria-hidden="true">М</span>Мастерская
          </Link>
          <div className="header-actions">
            {isAdmin ? (
              <>
                <span className="admin-badge">Администратор</span>
                <button className="action-button" type="button" onClick={logout} disabled={loggingOut}>Выйти</button>
              </>
            ) : (
              <>
                <span className="header-label">Строительные инструменты</span>
                <Link className="action-button" to="/admin/login">Войти</Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="page">
        {logoutError && <p className="form-error" role="alert">{logoutError}</p>}
        <Routes>
          <Route path="/" element={<ProductList csrfToken={session?.csrfToken} catalogView={catalogView} setCatalogView={setCatalogView} />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/admin/login" element={isAdmin ? <Navigate to="/" replace /> : <AdminLogin onLogin={setSession} />} />
          <Route path="/admin/products/new" element={editor} />
          <Route path="/admin/products/:id" element={editor} />
        </Routes>
      </main>
      <footer className="site-footer"><span>Мастерская · 2026</span><span>Сайт-витрина</span></footer>
    </>
  );
}
