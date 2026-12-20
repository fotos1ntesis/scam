"use client";
import { useState } from "react";
import { useStore, selectMe } from "../lib/store";
import { Avatar, Icon, UP, CHAT } from "./ui";

const fmt = (t) =>
  new Date(t).toLocaleString("ru-RU", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function PostCard({ post }) {
  const user = useStore(selectMe);
  const users = useStore((s) => s.users);
  const react = useStore((s) => s.react);
  const comment = useStore((s) => s.comment);
  const [fx, setFx] = useState(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const who = (name) => users.find((u) => u.username === name);
  const author = who(post.author);

  const press = (kind) => {
    if (user) {
      setFx(kind);
      setTimeout(() => setFx(null), 800);
    }
    react(post.id, kind);
  };
  const send = (e) => {
    e.preventDefault();
    if (comment(post.id, draft)) setDraft("");
  };

  const btn = (kind, list) => {
    const on = user && list.includes(user.username);
    return (
      <button
        type="button"
        aria-pressed={!!on}
        aria-label={kind === "like" ? "Нравится" : "Не нравится"}
        className={`react ${kind}${on ? " on" : ""}${fx === kind ? " fx" : ""}`}
        onClick={() => press(kind)}
      >
        <Icon d={UP} flip={kind === "dislike"} />
        <span>{list.length}</span>
        {fx === "like" && kind === "like" && (
          <span className="burst">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <i key={i} style={{ "--a": `${i * 51}deg` }} />
            ))}
          </span>
        )}
      </button>
    );
  };

  return (
    <article className="card post">
      <header>
        <Avatar info={author} />
        <div>
          <strong>{author?.name || post.author}</strong>
          <div className="muted small">
            @{post.author} · {fmt(post.createdAt)}
          </div>
        </div>
      </header>
      <p className="body">{post.text}</p>
      <div className="actions">
        {btn("like", post.likes)}
        {btn("dislike", post.dislikes)}
        <button
          type="button"
          className="react"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <Icon d={CHAT} />
          <span>{post.comments.length}</span>
        </button>
      </div>
      {open && (
        <div className="comments">
          {post.comments.length === 0 && (
            <span className="muted small">Комментариев пока нет.</span>
          )}
          {post.comments.map((c) => (
            <div className="comment" key={c.id}>
              <Avatar info={who(c.author)} size={30} />
              <div className="bubble">
                <b>{who(c.author)?.name || c.author}</b>
                {c.text}
              </div>
            </div>
          ))}
          <form className="cform" onSubmit={send}>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Написать комментарий"
              maxLength={300}
              aria-label="Комментарий"
              autoFocus
            />
            <button className="btn navy" type="submit">
              Отправить
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
