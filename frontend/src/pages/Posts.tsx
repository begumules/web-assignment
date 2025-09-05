import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PostsApi } from "../api/jsonPlaceholder";
import type { Post } from "../types";

type PostForm = Omit<Post, "id">;

const emptyForm: PostForm = { userId: 1, title: "", body: "" };

export default function Posts() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<PostForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const initialUserId = searchParams.get("userId");
  const [userFilter, setUserFilter] = useState<number | "">(
    initialUserId ? Number(initialUserId) : ""
  );

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await PostsApi.list();
        setPosts(data);
      } catch {
        setError("Post listesi alınamadı.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // URL'deki ?userId= parametresi ile senkronize et
  useEffect(() => {
    if (userFilter === "") setSearchParams({});
    else setSearchParams({ userId: String(userFilter) });
  }, [userFilter, setSearchParams]);

  const filtered = useMemo(
    () => (userFilter === "" ? posts : posts.filter((p) => p.userId === Number(userFilter))),
    [posts, userFilter]
  );

  const isEditing = editingId !== null;

  const onCreate = async () => {
    if (!form.title || !form.userId) return;
    const created = await PostsApi.create(form);
    setPosts((prev) => [created, ...prev]); // optimistik ekleme
    setForm(emptyForm);
  };

  const onEdit = (p: Post) => {
    setEditingId(p.id);
    setForm({ userId: p.userId, title: p.title, body: p.body ?? "" });
  };

  const onUpdate = async () => {
    if (editingId === null) return;
    const updated = await PostsApi.update(editingId, form);
    setPosts((prev) => prev.map((p) => (p.id === editingId ? { ...p, ...updated } : p)));
    setEditingId(null);
    setForm(emptyForm);
  };

  const onDelete = async (id: number) => {
    await PostsApi.remove(id);
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  if (loading) return <div style={{ padding: 20 }}>Loading...</div>;
  if (error) return <div style={{ padding: 20, color: "crimson" }}>{error}</div>;

  return (
    <div style={{ padding: 20 }}>
      <h2>Posts</h2>

      {/* Filtre */}
      <div style={{ marginBottom: 12 }}>
        <label>
          Filter by userId:{" "}
          <input
            type="number"
            value={userFilter}
            onChange={(e) => setUserFilter(e.target.value === "" ? "" : Number(e.target.value))}
            placeholder="e.g. 1"
            style={{ width: 120 }}
          />
        </label>
        <button style={{ marginLeft: 8 }} onClick={() => setUserFilter("")}>Clear</button>
      </div>

      {/* Create/Update Form */}
      <div style={{ display: "grid", gridTemplateColumns: "120px 1fr 2fr auto", gap: 8, maxWidth: 1000 }}>
        <input
          type="number"
          placeholder="userId"
          value={form.userId}
          onChange={(e) => setForm((f) => ({ ...f, userId: Number(e.target.value) }))}
        />
        <input
          placeholder="title"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
        />
        <input
          placeholder="body (optional)"
          value={form.body ?? ""}
          onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
        />
        {isEditing ? (
          <button onClick={onUpdate}>Update</button>
        ) : (
          <button onClick={onCreate}>Create</button>
        )}
      </div>

      <hr style={{ margin: "16px 0" }} />

      <table style={{ borderCollapse: "collapse", width: "100%", maxWidth: 1000 }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>userId</th>
            <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>id</th>
            <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>title</th>
            <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((p) => (
            <tr key={p.id}>
              <td style={{ padding: 8 }}>{p.userId}</td>
              <td style={{ padding: 8 }}>{p.id}</td>
              <td style={{ padding: 8 }}>{p.title}</td>
              <td style={{ padding: 8, display: "flex", gap: 8 }}>
                <button onClick={() => onEdit(p)}>Edit</button>
                <button onClick={() => onDelete(p.id)}>Delete</button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && (
            <tr>
              <td colSpan={4} style={{ padding: 8 }}>No posts</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
