"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore, selectMe } from "../lib/store";

// Подгружает данные из localStorage уже в браузере
export function Hydrate() {
  useEffect(() => {
    Promise.resolve(useStore.persist.rehydrate()).then(() =>
      useStore.setState({ ready: true }),
    );
  }, []);
  return null;
}

export function Avatar({ info, size = 36 }) {
  const style = { width: size, height: size, fontSize: size * 0.45 };
  if (info?.avatar)
    return <img src={info.avatar} alt="" className="avatar" style={style} />;
  return (
    <span className="avatar" style={style}>
      {(info?.name || "?")[0].toUpperCase()}
    </span>
  );
}

export function Icon({ d, flip }) {
  return (
    <span className="ico">
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={flip ? "flip" : ""}
      >
        <path d={d} />
      </svg>
    </span>
  );
}
export const UP =
  "M7 10v11H3V10h4zM7 10l4-8a2 2 0 0 1 2 2v4h6.5a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.1 21H7";
export const CHAT = "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z";

export function Header() {
  const user = useStore(selectMe);
  const ready = useStore((s) => s.ready);
  const setAuthOpen = useStore((s) => s.setAuthOpen);
  return (
    <header className="header">
      <div className="container header-row">
        <Link href="/" className="logo">
          SCAM
        </Link>
        {!ready ? null : user ? (
          <Link href="/profile" className="user">
            {user.username}
          </Link>
        ) : (
          <button className="user" onClick={() => setAuthOpen(true)}>
            Войти
          </button>
        )}
      </div>
    </header>
  );
}

export function AuthModal() {
  const authOpen = useStore((s) => s.authOpen);
  const setAuthOpen = useStore((s) => s.setAuthOpen);
  const auth = useStore((s) => s.auth);
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  if (!authOpen) return null;

  const close = () => {
    setAuthOpen(false);
    setError("");
    setPassword("");
  };
  const submit = async (e) => {
    e.preventDefault();
    try {
      await auth(mode, username, password);
      close();
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <div className="overlay" onClick={close}>
      <form
        className="modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <h2>{mode === "login" ? "Вход" : "Регистрация"}</h2>
        <label>
          Имя пользователя
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoFocus
            autoComplete="username"
          />
        </label>
        <label>
          Пароль
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={
              mode === "login" ? "current-password" : "new-password"
            }
          />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn primary" type="submit">
          {mode === "login" ? "Войти" : "Создать аккаунт"}
        </button>
        <button
          type="button"
          className="link"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError("");
          }}
        >
          {mode === "login"
            ? "Нет аккаунта? Зарегистрироваться"
            : "Уже есть аккаунт? Войти"}
        </button>
      </form>
    </div>
  );
}

export function Toast() {
  const toast = useStore((s) => s.toast);
  const showToast = useStore((s) => s.showToast);
  const setAuthOpen = useStore((s) => s.setAuthOpen);
  if (!toast) return null;
  return (
    <div className="toast" role="alert">
      {toast.msg}
      {toast.login && (
        <button
          className="link"
          onClick={() => {
            showToast(null);
            setAuthOpen(true);
          }}
        >
          Войти
        </button>
      )}
    </div>
  );
}
