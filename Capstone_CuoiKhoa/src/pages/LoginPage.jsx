import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";

export default function LoginPage() {
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });
  const navigate = useNavigate();

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setLoginForm({ ...loginForm, [name]: value });
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    const response = await loginUser(loginForm);
    localStorage.setItem("userInfo", JSON.stringify(response.data.content));
    navigate("/");
  };

  return (
    <form onSubmit={handleLoginSubmit}>
      <h2>Đăng nhập</h2>
      <input name="email" type="email" placeholder="Email" onChange={handleInputChange} required />
      <input name="password" type="password" placeholder="Password" onChange={handleInputChange} required />
      <button type="submit">Đăng nhập</button>
    </form>
  );
}