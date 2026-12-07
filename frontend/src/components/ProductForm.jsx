import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, getErrorMessage, productsUrl } from "../api.js";

export default function ProductForm({ csrfToken }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setForm(null);
    setError("");

    const item = id ? api.get(productsUrl, { params: { id } }) : Promise.resolve(null);
    Promise.all([api.get(productsUrl, { params: { categories: 1 } }), item])
      .then(([categoryResponse, productResponse]) => {
        if (!active) return;
        const product = productResponse?.data;
        setCategories(categoryResponse.data);
        setForm({
          title: product?.title ?? "",
          categoryId: product?.categoryId ?? "",
          price: product?.price ?? "",
          inStock: product ? String(product.inStock) : "",
          image: product?.image ?? "",
          imageAlt: product?.imageAlt ?? "",
          shortText: product?.shortText ?? "",
          fullText: product?.fullText.join("\n\n") ?? "",
        });
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError, "Не удалось загрузить форму."));
      });
    return () => { active = false; };
  }, [id]);

  function change(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setError("");
    setSaving(true);
    try {
      await api.request({
        url: productsUrl,
        method: id ? "put" : "post",
        params: id ? { id } : undefined,
        headers: { "X-CSRF-Token": csrfToken },
        data: { ...form, inStock: form.inStock === "" ? null : form.inStock === "true" },
      });
      navigate("/");
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Не удалось сохранить товар."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="admin-page">
      <Link className="back-link" to="/">{"<="} Назад в каталог</Link>
      {form === null && <p className={error ? "form-error" : "status"} role={error ? "alert" : "status"}>{error || "Загружаем форму…"}</p>}
      {form !== null && (
        <form className="admin-form" onSubmit={submit}>
          <h1>{id ? "Редактировать товар" : "Добавить товар"}</h1>
          <label>Название<input name="title" value={form.title} onChange={change} maxLength={120} required /></label>
          <label>
            Категория
            <select name="categoryId" value={form.categoryId} onChange={change} required>
              <option value="">Выберите категорию</option>
              {categories.map(({ id: categoryId, name }) => <option key={categoryId} value={categoryId}>{name}</option>)}
            </select>
          </label>
          <div className="form-row">
            <label>Цена, ₽<input name="price" type="number" min="0" max="99999999.99" step="0.01" value={form.price} onChange={change} required /></label>
            <label>
              Наличие
              <select name="inStock" value={form.inStock} onChange={change} required>
                <option value="" disabled>Выберите наличие</option>
                <option value="true">В наличии</option>
                <option value="false">Нет в наличии</option>
              </select>
            </label>
          </div>
          <label>
            Путь к фото
            <input name="image" value={form.image} onChange={change} placeholder="/images/tools/drill-catalog.jpg" maxLength={200} />
            <small>Можно оставить пустым или указать путь к фото из папки /images/tools/.</small>
          </label>
          <label>Описание фото<input name="imageAlt" value={form.imageAlt} onChange={change} maxLength={120} /></label>
          <label>Краткое описание<textarea name="shortText" value={form.shortText} onChange={change} rows={2} maxLength={300} required /></label>
          <label>Полное описание<textarea name="fullText" value={form.fullText} onChange={change} rows={5} maxLength={4000} required /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="form-actions">
            <Link className="action-button" to="/">Отмена</Link>
            <button className="action-button primary-button" type="submit" disabled={saving}>{saving ? "Сохраняем…" : "Сохранить товар"}</button>
          </div>
        </form>
      )}
    </section>
  );
}
