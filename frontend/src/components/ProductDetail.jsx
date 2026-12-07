import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, getErrorMessage, productsUrl } from "../api.js";
import ProductOffer from "./ProductOffer.jsx";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setProduct(null);
    setError("");
    api.get(productsUrl, { params: { id } })
      .then((response) => setProduct(response.data))
      .catch((requestError) => {
        setError(getErrorMessage(requestError, "Не удалось загрузить инструмент."));
      })
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <section className="detail">
      <Link className="back-link" to="/">{"<="} Назад в каталог</Link>
      {loading && <p className="status" role="status">Загружаем инструмент…</p>}
      {!loading && error && <p className="status">{error}</p>}
      {!loading && product && (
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
            <p className="published">Добавлено <time>{product.date}</time></p>
          </div>
        </article>
      )}
    </section>
  );
}
