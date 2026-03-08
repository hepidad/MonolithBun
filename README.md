# MonolithBun

A modern monolithic web application built with the **Bun** ecosystem. This project demonstrates how to build a Server-Side Rendered (SSR) CRUD application using Bun, Elysia, Nunjucks, and SQLite, replicating the architecture of [c003-monolith](https://github.com/hepidad/c003-monolith).

## 🚀 Tech Stack

*   **Runtime**: [Bun](https://bun.sh) - A fast all-in-one JavaScript runtime.
*   **Framework**: [ElysiaJS](https://elysiajs.com) - A high-performance web framework for Bun.
*   **Database**: [Bun:SQLite](https://bun.sh/docs/api/sqlite) - Native, high-performance SQLite driver built into Bun.
*   **Templating**: [Nunjucks](https://mozilla.github.io/nunjucks/) - A powerful templating engine for JavaScript (similar to Jinja2 in Python).
*   **Styling**: Bootstrap (via static assets).

## 📂 Project Structure

```
MonolithBun/
├── index.ts          # Main application entry point (Server, DB, Routes)
├── templates/        # HTML templates (Nunjucks)
│   ├── index.html
│   ├── readcar.html
│   ├── createcar.html
│   └── ...
├── static/           # Static assets (CSS, JS, Fonts)
├── cars.db           # SQLite database (auto-generated)
├── package.json      # Dependencies
└── README.md         # Project documentation
```

## 🛠️ Installation & Setup

1.  **Install Bun**:
    If you don't have Bun installed, run:
    ```bash
    curl -fsSL https://bun.sh/install | bash
    ```

2.  **Clone the Repository**:
    ```bash
    git clone https://github.com/YOUR_USERNAME/MonolithBun.git
    cd MonolithBun
    ```

3.  **Install Dependencies**:
    ```bash
    bun install
    ```

## ▶️ Running the App

Start the development server:

```bash
bun run index.ts
```

The application will be available at **http://localhost:3001**.

## 📚 Learning Goals

This project is designed for students to understand:
1.  **Monolithic Architecture**: Handling routing, database logic, and view rendering in a single application.
2.  **Bun Ecosystem**: Using modern tools like Elysia and native SQLite.
3.  **CRUD Operations**: Implementing Create, Read, Update, and Delete features.
4.  **Templating**: Passing data from the backend to the frontend using a template engine.

## 📝 License

MIT
