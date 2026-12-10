import { collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { app, db } from "./firebase-config.js";

const PROFESSOR_EMAIL = "johnlvn29@gmail.com";
const COLLECTION = "respostas_alunos";
const auth = getAuth(app);
const $ = id => document.getElementById(id);
const authBox = $("authBox");
const dashboardArea = $("dashboardArea");
const loginForm = $("teacherLoginForm");
const authStatus = $("authStatus");
const responsesList = $("responsesList");
const responsesCount = $("responsesCount");
const filterClass = $("filterClass");
const filterStudent = $("filterStudent");
const filterTopic = $("filterTopic");
let registros = [];

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function dataLegivel(timestamp) {
  return timestamp?.toDate ? timestamp.toDate().toLocaleString("pt-BR") : "Data indisponível";
}
function montarDetalhes(respostas) {
  if (Array.isArray(respostas)) {
    return respostas.map((r, i) => `<div class="response-item"><strong>${escapeHtml(r.questao ?? i + 1)}. ${escapeHtml(r.enunciado ?? "Questão")}</strong><p>${escapeHtml(r.resposta ?? r.respostaSelecionada ?? "")}</p>${r.correta === undefined ? "" : `<small class="${r.correta ? "correct" : "incorrect"}">${r.correta ? "Correta" : "Incorreta"}</small>`}</div>`).join("");
  }
  if (respostas && typeof respostas === "object") {
    return Object.entries(respostas).map(([chave, valor]) => `<div class="response-item"><strong>${escapeHtml(chave.replaceAll("_"," "))}</strong><p>${escapeHtml(typeof valor === "object" ? JSON.stringify(valor) : valor)}</p></div>`).join("");
  }
  return `<div class="response-item">${escapeHtml(respostas ?? "Sem respostas detalhadas.")}</div>`;
}
function filtrar() {
  const turma = filterClass.value;
  const aluno = filterStudent.value.trim().toLocaleLowerCase("pt-BR");
  const atividade = filterTopic.value;
  return registros.filter(r =>
    (turma === "TODAS" || r.turma === turma) &&
    (!aluno || String(r.nomeAluno || "").toLocaleLowerCase("pt-BR").includes(aluno)) &&
    (atividade === "TODAS" || r.atividade === atividade)
  );
}
function renderizar() {
  const lista = filtrar();
  responsesCount.textContent = `Exibindo ${lista.length} de ${registros.length} registro(s).`;
  if (!lista.length) {
    responsesList.innerHTML = '<div class="empty-state">Nenhuma resposta encontrada para os filtros selecionados.</div>';
    return;
  }
  responsesList.innerHTML = lista.map(r => `
    <article class="response-card">
      <header class="response-header"><div><h3>${escapeHtml(r.nomeAluno || "Estudante não identificado")}</h3><span>${escapeHtml(r.turma || "Turma não informada")}</span></div><time>${escapeHtml(dataLegivel(r.data_envio))}</time></header>
      <div class="response-meta"><span>${escapeHtml(r.tipo_atividade || "Atividade")}</span><strong>${escapeHtml(r.atividade || "Atividade sem título")}</strong>${Number.isInteger(r.acertos) ? `<span>${r.acertos} de ${r.total_questoes ?? "?"} acertos</span>` : ""}</div>
      <div class="response-details">${montarDetalhes(r.respostas)}</div>
    </article>`).join("");
}
function preencherFiltros() {
  const turmaAtual = filterClass.value;
  const atividadeAtual = filterTopic.value;
  const turmas = [...new Set(registros.map(r => r.turma).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"pt-BR"));
  const atividades = [...new Set(registros.map(r => r.atividade).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"pt-BR"));
  filterClass.innerHTML = '<option value="TODAS">Todas as turmas</option>' + turmas.map(v=>`<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join("");
  filterTopic.innerHTML = '<option value="TODAS">Todas as atividades</option>' + atividades.map(v=>`<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join("");
  filterClass.value = turmas.includes(turmaAtual) ? turmaAtual : "TODAS";
  filterTopic.value = atividades.includes(atividadeAtual) ? atividadeAtual : "TODAS";
}
async function carregarRespostas() {
  responsesList.innerHTML = "<p>Carregando respostas do Firestore...</p>";
  try {
    const snapshot = await getDocs(query(collection(db, COLLECTION), orderBy("data_envio", "desc")));
    registros = snapshot.docs.map(doc => ({id:doc.id, ...doc.data()}));
    preencherFiltros();
    renderizar();
  } catch (error) {
    console.error("Erro ao carregar respostas:", error);
    responsesList.innerHTML = '<div class="empty-state error">Não foi possível carregar as respostas. Confira as regras do Firestore e se você entrou com a conta autorizada.</div>';
  }
}
function exportarCsv() {
  const lista = filtrar();
  if (!lista.length) return;
  const headers = ["Data","Nome","Turma","Tipo de atividade","Atividade","Acertos","Total de questões","Respostas"];
  const rows = lista.map(r => [
    dataLegivel(r.data_envio), r.nomeAluno, r.turma, r.tipo_atividade, r.atividade,
    r.acertos ?? "", r.total_questoes ?? "",
    Array.isArray(r.respostas) ? r.respostas.map(a=>`${a.questao ?? ""}) ${a.resposta ?? a.respostaSelecionada ?? ""}`).join(" | ") :
      (typeof r.respostas === "object" ? JSON.stringify(r.respostas) : r.respostas)
  ]);
  const csv = "\uFEFF" + [headers,...rows].map(row=>row.map(v=>`"${String(v ?? "").replace(/"/g,'""')}"`).join(";")).join("\n");
  const url = URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8;"}));
  const a = document.createElement("a"); a.href=url; a.download="respostas-fisica-em-movimento.csv"; a.click(); URL.revokeObjectURL(url);
}

if (loginForm) {
  onAuthStateChanged(auth, async user => {
    if (user && user.email?.toLowerCase() === PROFESSOR_EMAIL) {
      authBox.hidden = true; dashboardArea.hidden = false; authStatus.textContent = "";
      await carregarRespostas();
    } else {
      dashboardArea.hidden = true; authBox.hidden = false;
      if (user) {
        authStatus.className = "form-feedback error";
        authStatus.textContent = "Esta conta não tem autorização para acessar o painel.";
        await signOut(auth);
      }
    }
  });
  loginForm.addEventListener("submit", async event => {
    event.preventDefault();
    const button = loginForm.querySelector('button[type="submit"]');
    button.disabled = true; button.textContent = "Entrando...";
    authStatus.className = "form-feedback"; authStatus.textContent = "";
    try {
      await signInWithEmailAndPassword(auth, $("teacherEmail").value.trim(), $("teacherPassword").value);
      $("teacherPassword").value = "";
    } catch (error) {
      const messages = {
        "auth/invalid-credential":"E-mail ou senha incorretos.",
        "auth/user-not-found":"Não encontramos uma conta com esse e-mail.",
        "auth/wrong-password":"Senha incorreta.",
        "auth/too-many-requests":"Muitas tentativas. Aguarde um pouco e tente novamente.",
        "auth/operation-not-allowed":"Ative E-mail/senha nos métodos de login do Firebase.",
        "auth/network-request-failed":"Falha de conexão. Verifique sua internet."
      };
      authStatus.className = "form-feedback error";
      authStatus.textContent = (messages[error.code] || "Não foi possível entrar.") + " Código: " + (error.code || "desconhecido");
    } finally { button.disabled = false; button.textContent = "Entrar"; }
  });
  $("refreshBtn").addEventListener("click", carregarRespostas);
  $("logoutBtn").addEventListener("click", ()=>signOut(auth));
  $("exportCsvBtn").addEventListener("click", exportarCsv);
  filterClass.addEventListener("change", renderizar);
  filterTopic.addEventListener("change", renderizar);
  filterStudent.addEventListener("input", renderizar);
}
