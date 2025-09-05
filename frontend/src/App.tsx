import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Nav from "./components/Nav";
import Homepage from "./components/Homepage";
import Users from "./pages/Users";
import Posts from "./pages/Posts";

export default function App() {
  return (
    <Router>
      <Nav />  {/* Router'ın içinde */}
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/users" element={<Users />} />
        <Route path="/posts" element={<Posts />} />
      </Routes>
    </Router>
  );
}
