import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, getErrorMessage, productsUrl } from "../api.js";
import ProductOffer from "./ProductOffer.jsx";
import Reviews from "./Reviews.jsx";

export default function ProductDetail({ csrfToken }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Загружает карточку по идентификатору из адреса страницы.
  useEffect(() => {
    let active = true;
    setLoading(true);
    setProduct(null);
    setError("");
    api.get(productsUrl, { params: { id } })
      .then((response) => { if (active) setProduct(response.data); })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError, "Не удалось загрузить инструмент."));
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const productLoaded = !loading && product?.id === Number(id);

  return (
    <section className="detail">
      <div className="detail-actions">
        <Link className="back-link" to="/">{"<="} Назад в каталог</Link>
        {productLoaded && csrfToken && (
          <Link className="action-button" to={`/admin/products/${product.id}`}>Редактировать</Link>
        )}
      </div>
      {loading && <p className="status" role="status">Загружаем инструмент…</p>}
      {!loading && error && <p className="status">{error}</p>}
      {productLoaded && (
        <>
          <article className="detail-grid">
            <div className="detail-image">
              {product.image ? <img src={product.image} alt={product.imageAlt} /> : <span className="photo-placeholder">Фото товара</span>}
            </div>
            <div className="detail-body">
              <p className="category">{product.category}</p>
              <h1>{product.title}</h1>
              <p className="detail-lead">{product.shortText}</p>
              <ProductOffer price={product.price} inStock={product.inStock} />
              <h2>Об инструменте</h2>
              {product.fullText.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              {product.characteristics?.length > 0 && (
                <section aria-labelledby="characteristics-title">
                  <h2 id="characteristics-title">Характеристики</h2>
                  <dl className="characteristics">
                    {product.characteristics.map(({ name, value }) => (
                      <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
                    ))}
                  </dl>
                </section>
              )}
              <p className="published">Добавлено <time>{product.date}</time></p>
            </div>
          </article>
          <Reviews key={product.id} productId={product.id} csrfToken={csrfToken} />
        </>
      )}
    </section>
  );
}
