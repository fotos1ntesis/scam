"use client";
import { useState } from "react";
import { useStore, selectMe } from "../lib/store";
import PostCard from "../components/PostCard";

export default function Home() {
  const user = useStore(selectMe);
  const posts = useStore((s) => s.posts);
  const ready = useStore((s) => s.ready);
  const addPost = useStore((s) => s.addPost);
  const setAuthOpen = useStore((s) => s.setAuthOpen);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    try {
      await addPost(text);
      setText("");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="feed">
      <form className="card composer" onSubmit={submit}>
        <textarea
          placeholder="О чём думаете?"
          value={text}
          maxLength={500}
          aria-label="Текст поста"
          onChange={(e) => {
            setText(e.target.value);
            setError("");
          }}
        />
        {error && (
          <p className="error" role="alert">
            {error}
            {!user && (
              <>
                {" "}
                —{" "}
                <button
                  type="button"
                  className="link"
                  onClick={() => setAuthOpen(true)}
                >
                  войти
                </button>
              </>
            )}
          </p>
        )}
        <div className="composer-foot">
          <span className="muted">{text.length}/500</span>
          <button className="btn primary" type="submit">
            Добавить пост
          </button>
        </div>
      </form>
      {ready && posts.length === 0 && (
        <p className="muted empty">Пока нет постов. Напишите первый.</p>
      )}
      {posts.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
    </section>
  );
}
