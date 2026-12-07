import { useState } from "react";
import { Link } from "react-router-dom";
import { api, getErrorMessage, sessionUrl } from "../api.js";

export default function AdminLogin({ onLogin }) {
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    const fields = new FormData(event.currentTarget);
    setError("");
    setSending(true);

    try {
      const { data } = await api.post(sessionUrl, {
        username: fields.get("username"),
        password: fields.get("password"),
      });
      onLogin(data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Не удалось войти. Попробуйте ещё раз."));
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="admin-page">
      <Link className="back-link" to="/">{"<="} Назад в каталог</Link>
      <form className="admin-form login-form" onSubmit={submit}>
        <h1>Вход администратора</h1>
        <p className="form-note">В каталоге можно смотреть товары без входа.</p>
        <label>Логин<input name="username" autoComplete="username" required /></label>
        <label>Пароль<input name="password" type="password" autoComplete="current-password" required /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="action-button primary-button" type="submit" disabled={sending}>
          {sending ? "Входим…" : "Войти"}
        </button>
      </form>
    </section>
  );
}
