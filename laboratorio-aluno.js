(() => {
  const config = window.SUPABASE_CONFIG || {};
  const projectUrl = (config.url || "").replace(/\/$/, "");
  const publishableKey = config.publishableKey || "";
  const sessionKey = "fisicaEmMovimentoAluno";
  let studentSession = null;

  const styles = document.createElement("style");
  styles.textContent = `
    .student-access{max-width:1160px;margin:0 auto;padding:0 max(4vw,22px)}
    .student-access-card{padding:22px;border:1px solid #dce7f7;border-radius:14px;background:#f7faff;display:grid;grid-template-columns:1fr auto;gap:14px;align-items:end}
    .student-access-card h2{font:800 19px 'Nunito Sans',sans-serif;color:#17365d;margin:0 0 6px}
    .student-access-card p{font-size:11px;color:#718096;line-height:1.6;margin:0}
    .student-access-fields{display:flex;gap:9px;flex-wrap:wrap}
    .student-access-fields input{min-width:150px;padding:11px 12px;border:1px solid #d9e2ef;border-radius:8px;font:12px 'DM Sans',sans-serif}
    .student-access button,.worksheet-submit button{border:0;border-radius:8px;background:#2864d7;color:white;padding:12px 16px;font:800 11px 'DM Sans',sans-serif;cursor:pointer}
    .student-access button:disabled,.worksheet-submit button:disabled{opacity:.55;cursor:wait}
    .student-session{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
    .student-session strong{color:#1c6b4e;font-size:12px}
    .student-session button{background:#eaf1ff;color:#2864d7}
    .student-access-message,.worksheet-message{grid-column:1/-1;font-size:11px;color:#65758b;min-height:15px}
    .lab-worksheet .student-answer{display:block;width:100%;min-height:88px;margin:8px 0 18px;padding:11px 12px;border:1px solid #d9e2ef;border-radius:8px;background:#fcfdff;color:#24334a;font:12px/1.6 'DM Sans',sans-serif;resize:vertical}
    .lab-worksheet .student-answer:focus,.student-access-fields input:focus{outline:2px solid #b9cff7;border-color:#3471df}
    .worksheet-submit{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:20px;padding-top:16px;border-top:1px solid #e8edf4}
    .worksheet-submit p{margin:0}
    @media(max-width:700px){.student-access-card{grid-template-columns:1fr}.student-access-fields{display:grid;grid-template-columns:1fr}.student-access-fields input{width:100%}}
  `;
  document.head.appendChild(styles);

  function readSession() {
    try { return JSON.parse(sessionStorage.getItem(sessionKey) || "null"); }
    catch { return null; }
  }
  function saveSession(value) {
    studentSession = value;
    sessionStorage.setItem(sessionKey, JSON.stringify(value));
    renderAccess();
  }
  function clearSession() {
    studentSession = null;
    sessionStorage.removeItem(sessionKey);
    renderAccess();
  }
  function message(el, text, isError = false) {
    if (!el) return;
    el.textContent = text;
    el.style.color = isError ? "#a34d48" : "#65758b";
  }
  async function requestFunction(name, body, token = "") {
    const headers = { "Content-Type": "application/json", "apikey": publishableKey };
    if (token) headers.Authorization = "Bearer " + token;
    const response = await fetch(projectUrl + "/functions/v1/" + name, {
      method: "POST", headers, body: JSON.stringify(body)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.erro || data.error) {
      throw new Error(data.erro || data.error || "Não foi possível concluir a solicitação.");
    }
    return data;
  }
  async function refreshAccessToken() {
    if (!studentSession?.refresh_token) throw new Error("Sua sessão terminou. Entre novamente com seu código e PIN.");
    const response = await fetch(projectUrl + "/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      headers: { "Content-Type": "application/json", "apikey": publishableKey },
      body: JSON.stringify({ refresh_token: studentSession.refresh_token })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.access_token) {
      clearSession();
      throw new Error("Sua sessão terminou. Entre novamente com seu código e PIN.");
    }
    saveSession({
      ...studentSession,
      access_token: data.access_token,
      refresh_token: data.refresh_token || studentSession.refresh_token,
      expires_at: Date.now() + ((data.expires_in || 3600) * 1000)
    });
    return studentSession.access_token;
  }
  async function getAccessToken() {
    if (!studentSession?.access_token) throw new Error("Entre com seu código e PIN antes de enviar.");
    if (!studentSession.expires_at || studentSession.expires_at < Date.now() + 60000) {
      return await refreshAccessToken();
    }
    return studentSession.access_token;
  }

  const access = document.createElement("section");
  access.className = "student-access";
  access.innerHTML = `
    <div class="student-access-card">
      <div>
        <span class="eyebrow">ÁREA DO ESTUDANTE</span>
        <h2>Entre para registrar suas respostas</h2>
        <p>Use o código e o PIN recebidos do professor. Você poderá responder aos roteiros e enviar suas atividades por aqui.</p>
      </div>
      <div class="student-access-fields" id="studentLoginFields">
        <input id="studentCode" autocomplete="username" placeholder="Código de acesso" aria-label="Código de acesso">
        <input id="studentPin" type="password" autocomplete="current-password" placeholder="PIN" aria-label="PIN">
        <button id="studentLoginButton" type="button">Entrar</button>
      </div>
      <div class="student-session" id="studentSession" hidden>
        <strong id="studentWelcome"></strong>
        <button id="studentLogoutButton" type="button">Sair</button>
      </div>
      <div class="student-access-message" id="studentAccessMessage" role="status" aria-live="polite"></div>
    </div>`;
  const hero = document.querySelector(".lab-hub-hero");
  if (hero) hero.insertAdjacentElement("afterend", access);

  function renderAccess() {
    const fields = document.getElementById("studentLoginFields");
    const session = document.getElementById("studentSession");
    const welcome = document.getElementById("studentWelcome");
    if (!fields || !session) return;
    const loggedIn = Boolean(studentSession?.access_token);
    fields.hidden = loggedIn;
    session.hidden = !loggedIn;
    if (loggedIn) welcome.textContent = "Olá, " + (studentSession.nome || "estudante") + "!";
    document.querySelectorAll(".worksheet-submit button").forEach(button => {
      button.disabled = !loggedIn;
    });
  }

  async function login() {
    const code = document.getElementById("studentCode").value.trim().toUpperCase();
    const pin = document.getElementById("studentPin").value.trim();
    const button = document.getElementById("studentLoginButton");
    const info = document.getElementById("studentAccessMessage");
    if (!code || !pin) return message(info, "Informe seu código e PIN.", true);
    if (!projectUrl || !publishableKey || publishableKey.startsWith("COLE_AQUI")) {
      return message(info, "A configuração pública do Supabase ainda precisa ser concluída pelo professor.", true);
    }
    button.disabled = true;
    message(info, "Verificando seu acesso...");
    try {
      const data = await requestFunction("login-aluno", { codigo: code, pin });
      const accessToken = data.access_token || data.session?.access_token || data.data?.session?.access_token;
      const refreshToken = data.refresh_token || data.session?.refresh_token || data.data?.session?.refresh_token;
      if (!accessToken) throw new Error("O login não retornou uma sessão válida. Avise o professor.");
      const student = data.aluno || data.student || data;
      saveSession({
        access_token: accessToken,
        refresh_token: refreshToken,
        expires_at: Date.now() + ((data.expires_in || data.session?.expires_in || 3600) * 1000),
        nome: student.nome || student.name || data.nome || "estudante"
      });
      document.getElementById("studentPin").value = "";
      message(info, "Acesso realizado. Agora você pode preencher e enviar as atividades.");
    } catch (error) {
      message(info, error.message || "Não foi possível entrar.", true);
    } finally {
      button.disabled = false;
    }
  }

  function setupWorksheets() {
    document.querySelectorAll(".lab-experiment-section .lab-worksheet").forEach((worksheet, worksheetIndex) => {
      const section = worksheet.closest(".lab-experiment-section");
      const title = section?.querySelector(".lab-experiment-title h2")?.textContent.trim() || "Atividade " + (worksheetIndex + 1);
      const lines = [...worksheet.querySelectorAll(".answer-lines")];
      lines.forEach((line, index) => {
        const question = line.previousElementSibling?.textContent.trim() || "Questão " + (index + 1);
        const field = document.createElement("textarea");
        field.className = "student-answer";
        field.dataset.question = question;
        field.placeholder = "Digite sua resposta aqui...";
        field.setAttribute("aria-label", question);
        line.replaceWith(field);
      });
      const submit = document.createElement("div");
      submit.className = "worksheet-submit";
      submit.innerHTML = `<button type="button">Enviar minhas respostas</button><p class="worksheet-message" role="status" aria-live="polite"></p>`;
      worksheet.appendChild(submit);
      const button = submit.querySelector("button");
      button.disabled = !studentSession?.access_token;
      button.addEventListener("click", async () => {
        const fields = [...worksheet.querySelectorAll(".student-answer")];
        const respostas = {};
        fields.forEach((field, index) => {
          respostas["questao_" + (index + 1)] = {
            pergunta: field.dataset.question,
            resposta: field.value.trim()
          };
        });
        if (!fields.length || fields.every(field => !field.value.trim())) {
          return message(submit.querySelector(".worksheet-message"), "Preencha pelo menos uma resposta antes de enviar.", true);
        }
        button.disabled = true;
        message(submit.querySelector(".worksheet-message"), "Enviando suas respostas...");
        try {
          let token = await getAccessToken();
          let result;
          try {
            result = await requestFunction("enviar-respostas", { atividade: title, respostas }, token);
          } catch (error) {
            if (/sessão inválida|não autenticado|token|expirada/i.test(error.message)) {
              token = await refreshAccessToken();
              result = await requestFunction("enviar-respostas", { atividade: title, respostas }, token);
            } else throw error;
          }
          message(submit.querySelector(".worksheet-message"), result.mensagem || "Respostas enviadas com sucesso!");
        } catch (error) {
          message(submit.querySelector(".worksheet-message"), error.message || "Não foi possível enviar. Tente novamente.", true);
        } finally {
          button.disabled = !studentSession?.access_token;
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    studentSession = readSession();
    setupWorksheets();
    renderAccess();
    document.getElementById("studentLoginButton")?.addEventListener("click", login);
    document.getElementById("studentPin")?.addEventListener("keydown", event => {
      if (event.key === "Enter") login();
    });
    document.getElementById("studentCode")?.addEventListener("keydown", event => {
      if (event.key === "Enter") document.getElementById("studentPin").focus();
    });
    document.getElementById("studentLogoutButton")?.addEventListener("click", clearSession);
    if (!studentSession?.access_token) message(document.getElementById("studentAccessMessage"), "Entre com seu código e PIN para liberar o envio das respostas.");
  });
})(); 
