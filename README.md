# TODO App

A small TODO list app: view items, add, mark done, delete. The header shows a `done / total` counter, the list can be sorted by date or by done status, rendered as a list or as cards, and the page supports a light / dark theme (toggle is remembered in `localStorage`).

- **Backend:** ASP.NET Core Web API (.NET 10), in-memory storage, layered architecture (Controller → Service → Repository).
- **Frontend:** Angular 21 (standalone components, signals), Tailwind CSS v4 (class-based dark mode), reactive forms.
- **Tests:** xUnit on the backend, Vitest (Angular 21 default) on the frontend.

## Prerequisites

- **.NET 10 SDK** (`dotnet --version` → `10.x`)
- **Node.js 22+** and npm 10+
- The Angular CLI is **not** required globally — `npm start` uses the local copy from `ui/`.

## Project layout

```
todo_app_global360/
├── api/            # .NET solution (TodoApi.slnx)
│   ├── TodoApi/        # Web API project
│   └── TodoApi.Tests/  # xUnit tests
└── ui/             # Angular workspace
```

## Run the app

Open two terminals.

**Terminal 1 — backend** (serves on `http://localhost:5000`):

```bash
cd api
dotnet run --project TodoApi
```

**Terminal 2 — frontend** (serves on `http://localhost:4200`):

```bash
cd ui
npm install
npm start
```

Then open <http://localhost:4200> in a browser.

> Data lives in process memory — it is reset whenever the API restarts.

## Run the tests

**Backend:**

```bash
cd api
dotnet test
```

**Frontend** (headless single run):

```bash
cd ui
npm test -- --watch=false
```

## API

Base URL: `http://localhost:5000/api`

| Method | Path           | Body                  | Response                    |
|--------|----------------|-----------------------|-----------------------------|
| GET    | `/todos`       | —                     | `200` — `TodoItem[]` (newest first) |
| POST   | `/todos`       | `{ "title": "..." }`  | `201` — created `TodoItem` (`400` on empty/long title) |
| PATCH  | `/todos/{id}`  | `{ "isDone": bool }`  | `200` — updated `TodoItem` (`400` if body missing, `404` if id unknown) |
| DELETE | `/todos/{id}`  | —                     | `204` — deleted (`404` if id unknown) |

`TodoItem` shape: `{ id: GUID, title: string, createdAt: ISO-8601 timestamp, isDone: boolean }`.

## Notes on architecture

- **Backend layers.** `TodosController` is thin (HTTP concerns only) → `TodoService` (business logic, ID + timestamp assignment, trimming/validation) → `ITodoRepository` (data access). The repository is a singleton `ConcurrentDictionary` so the in-memory store survives the request scope and is safe under parallel requests. `TimeProvider` is injected so the service is deterministic in tests (`FakeTimeProvider`).
- **CORS** is locked to `http://localhost:4200` (the Angular dev origin).
- **Frontend state.** `TodoService` exposes a read-only `signal<Todo[]>`; components consume it directly so change detection is automatic and no global state library is needed for this size of app.
- **UI preferences.** Theme (light/dark), sort order (date / done status), and layout (list / cards) live in a `PreferencesService` that exposes signals and persists changes to `localStorage`. Theme initialisation honours the OS-level `prefers-color-scheme` when no preference is stored.
- **Out of scope (by design).** No auth, no database, no item-text editing — keeps scope minimal.

## Special instructions

None beyond `npm install` in `ui/` and `dotnet restore` (automatic on `dotnet run`/`dotnet test`) in `api/`. HTTPS is configured but **not** required — the frontend talks to the API over plain HTTP on port 5000, so you do not need to trust the dev certificate.
