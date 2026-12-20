"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore, selectMe } from "../../lib/store";
import { Avatar } from "../../components/ui";

export default function Profile() {
  const user = useStore(selectMe);
  const ready = useStore((s) => s.ready);
  const posts = useStore((s) => s.posts);
  const saveProfile = useStore((s) => s.saveProfile);
  const logout = useStore((s) => s.logout);
  const setAuthOpen = useStore((s) => s.setAuthOpen);
  const router = useRouter();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");
  const [msg, setMsg] = useState({ text: "", ok: false });

  useEffect(() => {
    if (user) {
      setName(user.name);
      setBio(user.bio);
      setAvatar(user.avatar);
    }
  }, [user?.username]);

  if (!ready) return null;
  if (!user)
    return (
      <div
        className="card form"
        style={{ maxWidth: 420, alignItems: "flex-start" }}
      >
        <p className="error">Войдите в аккаунт, чтобы открыть профиль</p>
        <button className="btn primary" onClick={() => setAuthOpen(true)}>
          Войти
        </button>
      </div>
    );

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 400 * 1024)
      return setMsg({
        text: "Файл больше 400 КБ — выберите изображение поменьше",
      });
    const r = new FileReader();
    r.onload = () => {
      setAvatar(r.result);
      setMsg({ text: "" });
    };
    r.readAsDataURL(f);
  };
  const save = async (e) => {
    e.preventDefault();
    try {
      await saveProfile({ name, bio, avatar });
      setMsg({ text: "Изменения сохранены", ok: true });
    } catch (err) {
      setMsg({ text: err.message });
    }
  };
  const mine = posts.filter((p) => p.author === user.username).length;

  return (
    <div className="layout">
      <form className="card form" onSubmit={save}>
        <h2>Редактирование профиля</h2>
        <label>
          Имя
          <input
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          О себе
          <textarea
            value={bio}
            maxLength={160}
            onChange={(e) => setBio(e.target.value)}
          />
        </label>
        <label>
          Фото
          <input type="file" accept="image/*" onChange={onFile} />
        </label>
        {avatar && (
          <button type="button" className="link" onClick={() => setAvatar("")}>
            Убрать фото
          </button>
        )}
        {msg.text && (
          <p className={msg.ok ? "ok" : "error"} role="status">
            {msg.text}
          </p>
        )}
        <div className="row">
          <button className="btn primary" type="submit">
            Сохранить изменения
          </button>
          <button
            type="button"
            className="btn navy"
            onClick={() => {
              logout();
              router.push("/");
            }}
          >
            Выйти
          </button>
        </div>
      </form>
      <aside className="card side">
        <Avatar info={{ name: name || user.username, avatar }} size={96} />
        <strong>{name || user.username}</strong>
        <span className="muted small">@{user.username}</span>
        {bio && <span className="small">{bio}</span>}
        <span className="muted small">Постов: {mine}</span>
      </aside>
    </div>
  );
}
