const API = "/auth";

function getToken(): string | null {
  return localStorage.getItem("jwt");
}

function setToken(token: string) {
  localStorage.setItem("jwt", token);
}

function authedHeaders(): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

async function post(endpoint: string, data: object) {
  const res = await fetch(`${API}/${endpoint}`, {
    method: "POST",
    headers: authedHeaders(),
    body: JSON.stringify(data),
  });
  return res.json();
}

function handleRegister() {
  const form = document.getElementById("register-form") as HTMLFormElement;
  const status = document.getElementById("register-status")!;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.textContent = "...";
    try {
      const json = await post("register", Object.fromEntries(new FormData(form)));
      status.textContent = JSON.stringify(json);
    } catch (err) {
      status.textContent = `Error: ${err}`;
    }
  });
}

function handleLogin() {
  const form = document.getElementById("login-form") as HTMLFormElement;
  const status = document.getElementById("login-status")!;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.textContent = "...";
    try {
      const json = await post("login", Object.fromEntries(new FormData(form)));
      if (json.token) {
        setToken(json.token);
        status.textContent = `Logged in. Token stored: ${json.token}`;
      } else {
        status.textContent = JSON.stringify(json);
      }
    } catch (err) {
      status.textContent = `Error: ${err}`;
    }
  });
}

handleRegister();
handleLogin();
