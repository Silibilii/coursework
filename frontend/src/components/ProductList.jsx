import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, getErrorMessage, productsUrl } from "../api.js";
import ProductOffer from "./ProductOffer.jsx";

const PAGE_SIZE = 9;
export const INITIAL_CATALOG_VIEW = { categoryId: "", priceFrom: "", priceTo: "", visibleCount: PAGE_SIZE, filtersOpen: true };

export default function ProductList({ csrfToken, catalogView, setCatalogView }) {
  const { categoryId, priceFrom, priceTo, visibleCount, filtersOpen } = catalogView;
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [actionError, setActionError] = useState("");

  // Загружает каталог при открытии страницы.
  useEffect(() => {
    api.get(productsUrl)
      .then((response) => setProducts(response.data))
      .catch(() => setError("Не удалось загрузить каталог. Обновите страницу."))
      .finally(() => setLoading(false));
  }, []);

  const categories = [...new Map(products.map((product) => [String(product.categoryId), product.category]))]
    .sort(([, first], [, second]) => first.localeCompare(second, "ru"));
  const activeCategory = categories.some(([id]) => id === categoryId) ? categoryId : "";
  const minPrice = priceFrom === "" ? null : Number(priceFrom);
  const maxPrice = priceTo === "" ? null : Number(priceTo);
  const invalidPriceRange = (minPrice ?? 0) < 0 || (maxPrice ?? 0) < 0
    || (minPrice !== null && maxPrice !== null && minPrice > maxPrice);
  // Фильтрует загруженные товары по категории и границам цены.
  const filteredProducts = products.filter((product) => {
    if (invalidPriceRange || (activeCategory && String(product.categoryId) !== activeCategory)) return false;

    const price = Number(product.price);
    return (minPrice === null || price >= minPrice) && (maxPrice === null || price <= maxPrice);
  });
  const visibleProducts = filteredProducts.slice(0, visibleCount);

  function changeFilter(event) {
    const { name, value } = event.target;
    setCatalogView((current) => ({ ...current, [name]: value, visibleCount: PAGE_SIZE }));
  }

  function resetFilters() {
    setCatalogView(INITIAL_CATALOG_VIEW);
  }

  function toggleFilters() {
    setCatalogView((current) => ({ ...current, filtersOpen: !current.filtersOpen }));
  }

  function showMore() {
    setCatalogView((current) => ({ ...current, visibleCount: current.visibleCount + PAGE_SIZE }));
  }

  async function deleteProduct(product) {
    if (deletingId !== null || !window.confirm(`Удалить товар «${product.title}» из каталога?`)) return;
    setActionError("");
    setDeletingId(product.id);
    try {
      await api.delete(productsUrl, {
        params: { id: product.id },
        headers: { "X-CSRF-Token": csrfToken },
      });
      setProducts((current) => current.filter(({ id }) => id !== product.id));
    } catch (requestError) {
      setActionError(getErrorMessage(requestError, "Не удалось удалить товар."));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <aside className="store-location" aria-label="Где нас найти">
        <strong>Где нас найти</strong>
        <address>Муром, Ремесленный проезд, 12</address>
      </aside>
      <section aria-labelledby="list-title">
        <div className="section-heading">
          <h1 id="list-title">Каталог инструментов</h1>
          {csrfToken && <Link className="action-button primary-button" to="/admin/products/new">+ Добавить товар</Link>}
        </div>
        {actionError && <p className="form-error" role="alert">{actionError}</p>}
        {!loading && categories.length > 0 && (
          <section className="catalog-filters" aria-labelledby="filters-title">
            <h2 id="filters-title">
              <button className="filter-toggle" type="button" aria-expanded={filtersOpen} aria-controls="filter-fields" onClick={toggleFilters}>
                Фильтры
              </button>
            </h2>
            <div id="filter-fields" className="filter-fields" hidden={!filtersOpen}>
              <label className="type-filter">
                Тип инструмента
                <select name="categoryId" value={activeCategory} onChange={changeFilter}>
                  <option value="">Все типы</option>
                  {categories.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                </select>
              </label>
              <fieldset className="price-filter">
                <legend>Цена, ₽</legend>
                <div className="price-fields">
                  <label className="price-input">
                    <span>От</span>
                    <input type="number" name="priceFrom" min="0" step="0.01" value={priceFrom} onChange={changeFilter} aria-label="Цена от, ₽" aria-invalid={invalidPriceRange} aria-describedby={invalidPriceRange ? "price-error" : undefined} />
                  </label>
                  <label className="price-input">
                    <span>До</span>
                    <input type="number" name="priceTo" min="0" step="0.01" value={priceTo} onChange={changeFilter} aria-label="Цена до, ₽" aria-invalid={invalidPriceRange} aria-describedby={invalidPriceRange ? "price-error" : undefined} />
                  </label>
                </div>
              </fieldset>
              <button className="action-button reset-filters" type="button" onClick={resetFilters}>Сбросить</button>
            </div>
            {invalidPriceRange && (
              <p id="price-error" className="filter-error" role="alert">Укажите цены от нуля. Цена «от» должна быть не выше цены «до».</p>
            )}
          </section>
        )}
        {loading && <p className="status" role="status">Загружаем инструменты…</p>}
        {!loading && (error || products.length === 0) && (
          <p className="status">{error || "В каталоге пока нет инструментов."}</p>
        )}
        {!loading && products.length > 0 && filteredProducts.length === 0 && !invalidPriceRange && (
          <p className="status" role="status">По этим фильтрам ничего не найдено.</p>
        )}
        {!loading && visibleProducts.length > 0 && (
          <div className="product-grid">
            {visibleProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <Link className="product-card-link" to={`/products/${product.id}`} aria-labelledby={`product-title-${product.id}`}>
                  <div className="product-image">
                    {product.image ? <img src={product.image} alt={product.imageAlt} loading="lazy" /> : <span className="photo-placeholder">Фото товара</span>}
                  </div>
                  <div className="product-body">
                    <p className="category">{product.category}</p>
                    <h2 className="product-title" id={`product-title-${product.id}`}>{product.title}</h2>
                    <p className="short-text">{product.shortText}</p>
                    <ProductOffer price={product.price} inStock={product.inStock} />
                  </div>
                </Link>
                {csrfToken && (
                  <div className="card-actions">
                    <Link className="icon-action" to={`/admin/products/${product.id}`} title="Редактировать" aria-label={`Редактировать: ${product.title}`}>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5 4 4M4 20l4-1 12-12-4-4L4 15l-1 5Z" /></svg>
                    </Link>
                    <button className="icon-action danger-action" type="button" onClick={() => deleteProduct(product)} disabled={deletingId !== null} title="Удалить" aria-label={`Удалить: ${product.title}`}>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" /></svg>
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
        {!loading && filteredProducts.length > 0 && (
          <div className="catalog-more">
            <p aria-live="polite">Показано {visibleProducts.length} из {filteredProducts.length}</p>
            {visibleCount < filteredProducts.length && (
              <button className="action-button" type="button" onClick={showMore}>Показать ещё</button>
            )}
          </div>
        )}
      </section>
    </>
  );
}
