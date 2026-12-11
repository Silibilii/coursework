import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, getErrorMessage, productsUrl } from "../api.js";

export default function ProductForm({ csrfToken }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const nextCharacteristicKey = useRef(0);

  useEffect(() => {
    let active = true;
    setForm(null);
    setError("");

    const item = id ? api.get(productsUrl, { params: { id } }) : Promise.resolve(null);
    Promise.all([api.get(productsUrl, { params: { categories: 1 } }), item])
      .then(([categoryResponse, productResponse]) => {
        if (!active) return;
        const product = productResponse?.data;
        const characteristics = (product?.characteristics ?? []).map((item, key) => ({ ...item, key }));
        nextCharacteristicKey.current = characteristics.length;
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
          characteristics,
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

  function addCharacteristic() {
    const item = { key: nextCharacteristicKey.current++, name: "", value: "" };
    setForm((current) => ({ ...current, characteristics: [...current.characteristics, item] }));
  }

  function changeCharacteristic(key, event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      characteristics: current.characteristics.map((item) => item.key === key ? { ...item, [name]: value } : item),
    }));
  }

  function removeCharacteristic(key) {
    setForm((current) => ({ ...current, characteristics: current.characteristics.filter((item) => item.key !== key) }));
  }

  // Преобразует значения формы в JSON и отправляет товар на сохранение.
  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setError("");
    setSaving(true);
    try {
      const { data } = await api.request({
        url: productsUrl,
        method: id ? "put" : "post",
        params: id ? { id } : undefined,
        headers: { "X-CSRF-Token": csrfToken },
        data: {
          ...form,
          inStock: form.inStock === "" ? null : form.inStock === "true",
          characteristics: form.characteristics.map(({ name, value }) => ({ name: name.trim(), value: value.trim() })),
        },
      });
      navigate(`/products/${data.id}`, { replace: true });
      window.scrollTo(0, 0);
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
          <fieldset className="characteristic-fields" disabled={saving}>
            <legend>Характеристики</legend>
            {form.characteristics.map(({ key, name, value }) => (
              <div className="characteristic-row" key={key}>
                <label>Название<input name="name" value={name} onChange={(event) => changeCharacteristic(key, event)} maxLength={80} required /></label>
                <label>Значение<input name="value" value={value} onChange={(event) => changeCharacteristic(key, event)} maxLength={120} required /></label>
                <button className="action-button danger-action" type="button" onClick={() => removeCharacteristic(key)}>Убрать</button>
              </div>
            ))}
            {form.characteristics.length < 20 && (
              <button className="action-button" type="button" onClick={addCharacteristic}>Добавить характеристику</button>
            )}
          </fieldset>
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
