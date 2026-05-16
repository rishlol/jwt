const API = "http://localhost:3000/auth";

function getToken() {
  return localStorage.getItem("jwt");
}

function setToken(token) {
  localStorage.setItem("jwt", token);
}

function clearToken() {
  localStorage.removeItem("jwt");
}

function requireAuth() {
  const token = getToken();
  console.log("[requireAuth] token:", token);
  if (!token) {
    console.log("[requireAuth] no token, redirecting to login");
    window.location.href = "/login";
  }
}

function redirectIfAuthed() {
  const token = getToken();
  console.log("[redirectIfAuthed] token:", token);
  if (token) {
    console.log("[redirectIfAuthed] token found, redirecting to dashboard");
    window.location.href = "/dashboard";
  }
}

function authedHeaders() {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

async function post(endpoint, data) {
  const res = await fetch(`${API}/${endpoint}`, {
    method: "POST",
    headers: authedHeaders(),
    body: JSON.stringify(data),
  });
  return res.json();
}
