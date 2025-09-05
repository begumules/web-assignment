import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { UsersApi } from "../api/jsonPlaceholder";
import type { User } from "../types";

const emptyForm: Omit<User, "id"> = { name: "", username: "", email: "" };

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<User, "id">>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await UsersApi.list();
        setUsers(data);
      } catch {
        setError("Kullanıcı listesi alınamadı.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const isEditing = useMemo(() => editingId !== null, [editingId]);

  const onCreate = async () => {
    if (!form.name || !form.username || !form.email) return;
    const created = await UsersApi.create(form);
    setUsers((prev) => [created, ...prev]); // optimistik ekleme
    setForm(emptyForm);
  };

  const onEdit = (u: User) => {
    setEditingId(u.id);
    setForm({ name: u.name, username: u.username, email: u.email });
  };

  const onUpdate = async () => {
    if (editingId === null) return;
    const updated = await UsersApi.update(editingId, form);
    setUsers((prev) => prev.map((u) => (u.id === editingId ? { ...u, ...updated } : u)));
    setEditingId(null);
    setForm(emptyForm);
  };

  const onDelete = async (id: number) => {
    await UsersApi.remove(id);
    setUsers((prev) => prev.filter((u) => u.id !== id)); // optimistik silme
  };

  if (loading) return <div style={{ padding: 20 }}>Loading...</div>;
  if (error) return <div style={{ padding: 20, color: "crimson" }}>{error}</div>;

  return (
    <div style={{ padding: 20 }}>
      <h2>Users</h2>

      {/* Create/Update form */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: 8, maxWidth: 900 }}>
        <input
          placeholder="name"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
        />
        <input
          placeholder="username"
          value={form.username}
          onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
        />
        <input
          placeholder="email"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
        />
        {isEditing ? (
          <button onClick={onUpdate}>Update</button>
        ) : (
          <button onClick={onCreate}>Create</button>
        )}
      </div>

      <hr style={{ margin: "16px 0" }} />

      <table style={{ borderCollapse: "collapse", width: "100%", maxWidth: 900 }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>ID</th>
            <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>Name</th>
            <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>Username</th>
            <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>Email</th>
            <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td style={{ padding: 8 }}>{u.id}</td>
              <td style={{ padding: 8 }}>{u.name}</td>
              <td style={{ padding: 8 }}>{u.username}</td>
              <td style={{ padding: 8 }}>{u.email}</td>
              <td style={{ padding: 8, display: "flex", gap: 8 }}>
                <button onClick={() => onEdit(u)}>Edit</button>
                <button onClick={() => onDelete(u.id)}>Delete</button>
                <Link to={`/posts?userId=${u.id}`}>Posts</Link>
              </td>
            </tr>
          ))}
          {users.length === 0 && (
            <tr>
              <td colSpan={5} style={{ padding: 8 }}>No users</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

