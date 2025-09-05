import { Link } from "react-router-dom";

export default function Homepage() {
  return (
    <div style={{padding:20}}>
      <h1>Welcome!</h1>
      <nav style={{display:"flex", flexDirection:"column", gap:8}}>
        <Link to="/users">Users</Link>
        <Link to="/posts">Posts</Link>
      </nav>
    </div>
  );
}
