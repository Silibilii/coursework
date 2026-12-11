import { useEffect, useState } from "react";
import { api, getErrorMessage, reviewsUrl } from "../api.js";

export default function Reviews({ productId, csrfToken }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [published, setPublished] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const isStore = productId === undefined;
  const Heading = isStore ? "h1" : "h2";

  // Загружает отзывы магазина или выбранного товара.
  useEffect(() => {
    const controller = new AbortController();
    api.get(reviewsUrl, { params: { productId }, signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setReviews(data); })
      .catch(() => {
        if (!controller.signal.aborted) setLoadError("Не удалось загрузить отзывы.");
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [productId]);

  // Отправляет отзыв и добавляет сохранённую запись в список.
  async function submit(event) {
    event.preventDefault();
    if (sending || loading) return;
    setSubmitError("");
    setPublished(false);
    if (!body.trim()) {
      setSubmitError("Введите текст отзыва.");
      return;
    }

    setSending(true);
    try {
      const { data } = await api.post(reviewsUrl, { body }, { params: { productId } });
      setReviews((current) => [data, ...current]);
      setBody("");
      setPublished(true);
    } catch (error) {
      setSubmitError(getErrorMessage(error, "Не удалось отправить отзыв. Попробуйте ещё раз."));
    } finally {
      setSending(false);
    }
  }

  async function deleteReview(id) {
    if (deletingId !== null || !window.confirm("Удалить этот отзыв?")) return;
    setDeleteError("");
    setDeletingId(id);
    try {
      await api.delete(reviewsUrl, {
        params: { productId, id },
        headers: { "X-CSRF-Token": csrfToken },
      });
      setReviews((current) => current.filter((review) => review.id !== id));
      setPublished(false);
    } catch (error) {
      setDeleteError(getErrorMessage(error, "Не удалось удалить отзыв."));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className={isStore ? "reviews-section store-reviews" : "reviews-section"} aria-labelledby="reviews-title">
      <Heading id="reviews-title">{isStore ? "Отзывы о магазине" : "Отзывы о товаре"}</Heading>
      <form className="review-form" onSubmit={submit}>
        <label htmlFor="review-body">Текст отзыва</label>
        <textarea id="review-body" value={body} onChange={(event) => setBody(event.target.value)} rows={4} maxLength={1000} required disabled={sending} />
        {submitError && <p className="form-error" role="alert">{submitError}</p>}
        <button className="action-button primary-button" type="submit" disabled={loading || sending}>
          {sending ? "Публикуем…" : "Оставить отзыв"}
        </button>
      </form>
      {published && <p role="status">Отзыв опубликован.</p>}
      {loading && <p role="status">Загружаем отзывы…</p>}
      {loadError && <p role="alert">{loadError}</p>}
      {!loading && !loadError && reviews.length === 0 && <p>Отзывов пока нет.</p>}
      {csrfToken && deleteError && <p className="form-error" role="alert">{deleteError}</p>}
      {reviews.length > 0 && (
        <ul className="review-list">
          {reviews.map((review) => (
            <li key={review.id}>
              <p>{review.body}</p>
              {csrfToken && (
                <button className="action-button danger-action" type="button" onClick={() => deleteReview(review.id)} disabled={deletingId !== null}>
                  {deletingId === review.id ? "Удаляем…" : "Удалить отзыв"}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
