const API = "/auth";

function handleForm(formId: string, endpoint: string, statusId: string) {
  const form = document.getElementById(formId) as HTMLFormElement;
  const status = document.getElementById(statusId)!;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    status.textContent = "...";

    try {
      const res = await fetch(`${API}/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      status.textContent = JSON.stringify(json);
    } catch (err) {
      status.textContent = `Error: ${err}`;
    }
  });
}

handleForm("register-form", "register", "register-status");
handleForm("login-form", "login", "login-status");
