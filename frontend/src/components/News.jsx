import { useEffect, useState } from "react";
import { api, getErrorMessage, newsUrl } from "../api.js";

const publicationDate = new Intl.DateTimeFormat("ru-RU", {
  dateStyle: "long",
  timeZone: "UTC",
});

export default function News({ csrfToken }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [editor, setEditor] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [actionError, setActionError] = useState("");
  const busy = saving || deletingId !== null;

  // Загружает опубликованные новости для ленты.
  useEffect(() => {
    const controller = new AbortController();
    api.get(newsUrl, { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setEntries(data); })
      .catch(() => { if (!controller.signal.aborted) setLoadError("Не удалось загрузить новости."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  function openEditor(entry) {
    setActionError("");
    setEditor(entry ? { id: entry.id, title: entry.title, body: entry.body } : { id: null, title: "", body: "" });
  }

  function changeField(event) {
    const { name, value } = event.target;
    setEditor((current) => ({ ...current, [name]: value }));
  }

  function cancelEditing() {
    setEditor(null);
    setActionError("");
  }

  // Сохраняет новость и обновляет её в ленте данными из ответа сервера.
  async function saveNews(event) {
    event.preventDefault();
    if (!csrfToken || !editor || busy) return;

    const { id, title, body } = editor;
    if (!title.trim() || !body.trim()) {
      setActionError("Введите заголовок и текст новости.");
      return;
    }

    setActionError("");
    setSaving(true);
    try {
      const { data } = await api.request({
        url: newsUrl,
        method: id === null ? "post" : "put",
        params: id === null ? undefined : { id },
        headers: { "X-CSRF-Token": csrfToken },
        data: { title, body },
      });
      setEntries((current) => id === null
        ? [data, ...current].sort((a, b) => b.publishedOn.localeCompare(a.publishedOn) || b.id - a.id)
        : current.map((entry) => entry.id === id ? data : entry));
      setEditor(null);
    } catch (error) {
      setActionError(getErrorMessage(error, "Не удалось сохранить новость."));
    } finally {
      setSaving(false);
    }
  }

  // Убирает новость из ленты после подтверждения удаления сервером.
  async function deleteNews(entry) {
    if (!csrfToken || busy || !window.confirm(`Удалить новость «${entry.title}»?`)) return;

    setActionError("");
    setDeletingId(entry.id);
    try {
      await api.delete(newsUrl, {
        params: { id: entry.id },
        headers: { "X-CSRF-Token": csrfToken },
      });
      setEntries((current) => current.filter(({ id }) => id !== entry.id));
    } catch (error) {
      setActionError(getErrorMessage(error, "Не удалось удалить новость."));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="news-feed" aria-labelledby="news-title">
      <div className="section-heading">
        <h1 id="news-title">Новости магазина</h1>
        {csrfToken && !editor && !loadError && (
          <button className="action-button primary-button" type="button" disabled={loading || busy} onClick={() => openEditor()}>
            Добавить новость
          </button>
        )}
      </div>
      {csrfToken && editor && (
        <form className="admin-form" aria-labelledby="news-editor-title" onSubmit={saveNews}>
          <h2 id="news-editor-title">{editor.id === null ? "Новая новость" : "Редактирование новости"}</h2>
          <label>
            Заголовок
            <input name="title" value={editor.title} onChange={changeField} maxLength={120} required disabled={saving} autoFocus />
          </label>
          <label>
            Текст новости
            <textarea name="body" value={editor.body} onChange={changeField} rows={5} maxLength={4000} required disabled={saving} />
          </label>
          {actionError && <p className="form-error" role="alert">{actionError}</p>}
          <div className="form-actions">
            <button className="action-button" type="button" disabled={saving} onClick={cancelEditing}>Отмена</button>
            <button className="action-button primary-button" type="submit" disabled={saving}>
              {saving ? "Сохраняем…" : "Сохранить новость"}
            </button>
          </div>
        </form>
      )}
      {csrfToken && !editor && actionError && <p className="form-error" role="alert">{actionError}</p>}
      {loading && <p className="status" role="status">Загружаем новости…</p>}
      {loadError && <p className="status" role="alert">{loadError}</p>}
      {!loading && !loadError && entries.length === 0 && <p className="status">Новостей пока нет.</p>}
      {entries.length > 0 && (
        <ol className="news-list">
          {entries.map((entry) => (
            <li key={entry.id}>
              <article className="news-entry">
                <time dateTime={entry.publishedOn}>{publicationDate.format(new Date(entry.publishedOn))}</time>
                <h2>{entry.title}</h2>
                <p>{entry.body}</p>
                {csrfToken && (
                  <div className="news-actions">
                    <button className="action-button" type="button" disabled={busy || editor !== null} onClick={() => openEditor(entry)}>
                      Редактировать
                    </button>
                    <button className="action-button danger-action" type="button" disabled={busy || editor !== null} onClick={() => deleteNews(entry)}>
                      {deletingId === entry.id ? "Удаляем…" : "Удалить"}
                    </button>
                  </div>
                )}
              </article>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
