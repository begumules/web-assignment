import express, { Request, Response } from "express";
import cors from "cors";
import axios from "axios";

// -------------------- App --------------------
const app = express();
app.use(express.json());
app.use(
  cors({
    origin: true, // dev için gevşek; istersen "http://localhost:5173" yap
    credentials: true,
  })
);

// -------------------- Types --------------------
type User = { id: number; name: string; username: string; email: string };
type Post = { id: number; userId: number; title: string; body?: string };

// -------------------- In-memory stores --------------------
let users: User[] = [
  { id: 1, name: "Leanne Graham", username: "Bret", email: "Sincere@april.biz" },
  { id: 2, name: "Ervin Howell", username: "Antonette", email: "Shanna@melissa.tv" },
];

let posts: Post[] = [
  { id: 1, userId: 1, title: "Hello world", body: "First post" },
  { id: 2, userId: 2, title: "Another post", body: "Sample body" },
];

let userSeq = users.length ? Math.max(...users.map((u) => u.id)) : 0;
let postSeq = posts.length ? Math.max(...posts.map((p) => p.id)) : 0;
const nextUserId = () => ++userSeq;
const nextPostId = () => ++postSeq;

// -------------------- Seed (JSONPlaceholder) --------------------
async function seedIfEmpty() {
  if (users.length === 0) {
    const { data } = await axios.get<User[]>("https://jsonplaceholder.typicode.com/users");
    users = data.slice(0, 10);
    userSeq = Math.max(...users.map((u) => u.id));
    console.log(`[seed] users loaded: ${users.length}`);
  }
  if (posts.length === 0) {
    const { data } = await axios.get<Post[]>("https://jsonplaceholder.typicode.com/posts");
    posts = data.slice(0, 10);
    postSeq = Math.max(...posts.map((p) => p.id));
    console.log(`[seed] posts loaded: ${posts.length}`);
  }
}

// -------------------- Health --------------------
app.get("/api/health", (_req, res) => res.json({ ok: true }));

// -------------------- Users --------------------
app.get("/api/users", (_req: Request, res: Response) => {
  res.json(users);
});

app.post("/api/users", (req: Request, res: Response) => {
  const { name, username, email } = req.body as Omit<User, "id">;
  if (!name || !username || !email) {
    return res.status(400).json({ message: "Missing fields" });
  }
  const user: User = { id: nextUserId(), name, username, email };
  users = [user, ...users];
  res.status(201).json(user);
});

app.put("/api/users/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return res.status(404).json({ message: "User not found" });
  users[idx] = { ...users[idx], ...req.body, id };
  res.json(users[idx]);
});

app.delete("/api/users/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const exists = users.some((u) => u.id === id);
  if (!exists) return res.status(404).json({ message: "User not found" });
  users = users.filter((u) => u.id !== id);
  res.status(204).send();
});

// -------------------- Posts --------------------
app.get("/api/posts", (req: Request, res: Response) => {
  const userId = req.query.userId ? Number(req.query.userId) : undefined;
  const data = userId ? posts.filter((p) => p.userId === userId) : posts;
  res.json(data);
});

app.post("/api/posts", (req: Request, res: Response) => {
  const { userId, title, body } = req.body as Omit<Post, "id">;
  if (!userId || !title) {
    return res.status(400).json({ message: "Missing fields" });
  }
  const post: Post = { id: nextPostId(), userId, title, body };
  posts = [post, ...posts];
  res.status(201).json(post);
});

app.put("/api/posts/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const idx = posts.findIndex((p) => p.id === id);
  if (idx === -1) return res.status(404).json({ message: "Post not found" });
  posts[idx] = { ...posts[idx], ...req.body, id };
  res.json(posts[idx]);
});

app.delete("/api/posts/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const exists = posts.some((p) => p.id === id);
  if (!exists) return res.status(404).json({ message: "Post not found" });
  posts = posts.filter((p) => p.id !== id);
  res.status(204).send();
});

// -------------------- Start (IIFE) --------------------
(async () => {
  await seedIfEmpty(); // açılışta veriyi doldur
  const PORT = 10001;   // 3000 doluysa 4000 kullanalım; ihtiyaç olursa değiştir
  app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`);
  });
})();

