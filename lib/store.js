import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

let toastTimer;

// Текущий пользователь (или null)
export const selectMe = (s) =>
  s.users.find((u) => u.username === s.session) || null;

export const useStore = create(
  persist(
    (set, get) => {
      const patchPost = (id, fn) =>
        set((s) => ({ posts: s.posts.map((p) => (p.id === id ? fn(p) : p)) }));
      const needLogin = (msg) => {
        get().showToast({ msg, login: true });
        return null;
      };

      return {
        // данные (сохраняются)
        users: [], // {username, password, name, bio, avatar}
        posts: [], // {id, author, text, createdAt, likes[], dislikes[], comments[]}
        session: null,
        // интерфейс (не сохраняются)
        ready: false,
        authOpen: false,
        toast: null,

        setAuthOpen: (authOpen) => set({ authOpen }),
        showToast: (toast) => {
          clearTimeout(toastTimer);
          set({ toast });
          if (toast) toastTimer = setTimeout(() => set({ toast: null }), 3500);
        },

        auth: async (mode, username, password) => {
          const name = username.trim();
          const { users } = get();
          if (mode === "register") {
            if (name.length < 3)
              throw new Error("Имя должно быть не короче 3 символов");
            if (password.length < 4)
              throw new Error("Пароль должен быть не короче 4 символов");
            if (
              users.some((u) => u.username.toLowerCase() === name.toLowerCase())
            )
              throw new Error("Это имя уже занято");
            set({
              users: [
                ...users,
                { username: name, password, name, bio: "", avatar: "" },
              ],
              session: name,
            });
          } else {
            const u = users.find(
              (x) => x.username.toLowerCase() === name.toLowerCase(),
            );
            if (!u || u.password !== password)
              throw new Error("Неверное имя или пароль");
            set({ session: u.username });
          }
        },
        logout: () => set({ session: null }),

        saveProfile: async ({ name, bio, avatar }) => {
          if (!name.trim()) throw new Error("Укажите имя");
          set((s) => ({
            users: s.users.map((u) =>
              u.username === s.session
                ? { ...u, name: name.trim(), bio: bio.trim(), avatar }
                : u,
            ),
          }));
        },

        addPost: async (text) => {
          const me = selectMe(get());
          if (!me) throw new Error("Войдите в аккаунт, чтобы писать посты");
          if (!text.trim()) throw new Error("Пост не может быть пустым");
          set((s) => ({
            posts: [
              {
                id: String(Date.now()),
                author: me.username,
                text: text.trim(),
                createdAt: Date.now(),
                likes: [],
                dislikes: [],
                comments: [],
              },
              ...s.posts,
            ],
          }));
        },

        react: (id, kind) => {
          const me = selectMe(get());
          if (!me) return needLogin("Войдите в аккаунт, чтобы ставить реакции");
          const mine = kind === "like" ? "likes" : "dislikes";
          const other = kind === "like" ? "dislikes" : "likes";
          patchPost(id, (p) =>
            p[mine].includes(me.username)
              ? { ...p, [mine]: p[mine].filter((x) => x !== me.username) }
              : {
                  ...p,
                  [mine]: [...p[mine], me.username],
                  [other]: p[other].filter((x) => x !== me.username),
                },
          );
          return true;
        },

        comment: (id, text) => {
          const me = selectMe(get());
          if (!me) return needLogin("Войдите в аккаунт, чтобы комментировать");
          if (!text.trim()) return null;
          patchPost(id, (p) => ({
            ...p,
            comments: [
              ...p.comments,
              {
                id: String(Date.now()),
                author: me.username,
                text: text.trim(),
                createdAt: Date.now(),
              },
            ],
          }));
          return true;
        },
      };
    },
    {
      name: "scam",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true, // подгружаем вручную в <Hydrate/>, чтобы не ломать SSR
      partialize: (s) => ({
        users: s.users,
        posts: s.posts,
        session: s.session,
      }),
    },
  ),
);
