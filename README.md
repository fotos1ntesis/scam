# SCAM — небольшая соцсеть (Next.js + Zustand)

    npm install
    npm run dev   # http://localhost:3000

Всё состояние в одном хранилище Zustand — `lib/store.js` (пользователи, посты, сессия, окно входа, уведомления).
Данные сохраняются в localStorage браузера (middleware `persist`), сервера и базы данных нет.
Пароли хранятся открытым текстом — это демо.
