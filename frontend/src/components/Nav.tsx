import { NavLink } from "react-router-dom";

export default function Nav() {
  const styleFor = ({ isActive }: { isActive: boolean }) => ({
    textDecoration: isActive ? "underline" : "none",
    fontWeight: isActive ? 700 as const : 400 as const,
  });

  return (
    <nav
      style={{
        display: "flex",
        gap: 12,
        padding: 12,
        borderBottom: "1px solid #eee",
        marginBottom: 16,
      }}
    >
      <NavLink to="/" style={styleFor}>Home</NavLink>
      <NavLink to="/users" style={styleFor}>Users</NavLink>
      <NavLink to="/posts" style={styleFor}>Posts</NavLink>
    </nav>
  );
}
