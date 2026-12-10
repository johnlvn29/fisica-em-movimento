import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { app, db } from "./firebase-config.js";

const auth = getAuth(app);
let autenticacaoPendente = null;

async function garantirAutenticacaoAnonima() {
  if (auth.currentUser) return auth.currentUser;
  if (!autenticacaoPendente) {
    autenticacaoPendente = signInAnonymously(auth).catch(erro => {
      autenticacaoPendente = null;
      throw erro;
    });
  }
  const credencial = await autenticacaoPendente;
  return credencial.user;
}

const COLLECTION = "respostas_alunos";

function obterDialogo() {
  let dialog = document.getElementById("firebase-identificacao-dialog");
  if (dialog) return dialog;

  dialog = document.createElement("dialog");
  dialog.id = "firebase-identificacao-dialog";
  dialog.innerHTML = `
    <form id="firebase-identificacao-form" class="firebase-identificacao-form">
      <h2>Identificação do estudante</h2>
      <p>Esta atividade é individual. Informe seu nome e sua turma.</p>
      <label>Nome completo<input name="nomeAluno" autocomplete="name" maxlength="120" required></label>
      <label>Série / turma<input name="turma" value="1ª Série B" placeholder="Ex.: 1ª Série B" maxlength="40" required></label>
      <div class="firebase-dialog-actions">
        <button type="button" data-cancelar>Cancelar</button>
        <button type="submit">Enviar atividade</button>
      </div>
      <p class="firebase-status" aria-live="polite"></p>
    </form>`;
  document.body.appendChild(dialog);

  const form = dialog.querySelector("form");
  dialog.querySelector("[data-cancelar]").addEventListener("click", () => dialog.close("cancel"));
  form.addEventListener("submit", event => {
    event.preventDefault();
    dialog.close("confirm");
  });
  return dialog;
}

function solicitarIdentificacao() {
  const dialog = obterDialogo();
  const form = dialog.querySelector("form");
  const status = dialog.querySelector(".firebase-status");
  status.textContent = "";
  form.querySelector('[name="nomeAluno"]').value = sessionStorage.getItem("fisica_nome") || "";
  form.querySelector('[name="turma"]').value = sessionStorage.getItem("fisica_turma") || "";
  dialog.showModal();

  return new Promise(resolve => {
    dialog.addEventListener("close", function fechar() {
      dialog.removeEventListener("close", fechar);
      if (dialog.returnValue !== "confirm") return resolve(null);
      const dados = new FormData(form);
      const nomeAluno = String(dados.get("nomeAluno") || "").trim();
      const turma = String(dados.get("turma") || "").trim();
      if (!nomeAluno || !turma) return resolve(null);
      sessionStorage.setItem("fisica_nome", nomeAluno);
      sessionStorage.setItem("fisica_turma", turma);
      resolve({ nomeAluno, turma });
    });
  });
}

async function registrarAtividade({ tipo, atividade, respostas, acertos, totalQuestoes }) {
  const identificacao = await solicitarIdentificacao();
  if (!identificacao) return { cancelado: true };

  const registro = {
    ...identificacao,
    tipo_atividade: tipo,
    atividade,
    respostas,
    data_envio: serverTimestamp()
  };
  if (Number.isInteger(acertos)) registro.acertos = acertos;
  if (Number.isInteger(totalQuestoes)) registro.total_questoes = totalQuestoes;

  try {
    await garantirAutenticacaoAnonima();
    await addDoc(collection(db, COLLECTION), registro);
    return { sucesso: true };
  } catch (erro) {
    console.error("Falha ao registrar atividade no Firestore:", erro);
    return { sucesso: false, erro };
  }
}

function prepararLaboratorio() {
  document.querySelectorAll(".lab-quiz").forEach(atividade => {
    if (atividade.dataset.firebaseReady) return;
    atividade.dataset.firebaseReady = "true";
    const button = atividade.querySelector(".lab-quiz-submit");
    const feedback = atividade.querySelector(".lab-quiz-feedback");
    button?.addEventListener("click", async () => {
      const campos = [...atividade.querySelectorAll(".lab-quiz-answer")];
      const respostas = {};
      campos.forEach((campo, i) => {
        respostas[`questao_${i + 1}`] = campo.value.trim();
      });
      const vazias = campos.filter(campo => !campo.value.trim());
      if (vazias.length) {
        feedback.textContent = `Ainda faltam ${vazias.length} resposta(s). Complete as questões antes de enviar.`;
        vazias[0].focus();
        return;
      }
      button.disabled = true;
      feedback.textContent = "Preparando seu envio...";
      const resultado = await registrarAtividade({
        tipo: "experimento",
        atividade: atividade.dataset.activity || "Atividade do laboratório",
        respostas
      });
      button.disabled = false;
      feedback.textContent = resultado.sucesso
        ? "Respostas enviadas com sucesso! Sua atividade foi registrada."
        : resultado.cancelado ? "Envio cancelado." : "Não foi possível enviar. Verifique sua conexão e tente novamente.";
    });
  });
}

function prepararQuizzes() {
  document.addEventListener("fisica:quiz-concluido", async event => {
    const detalhe = event.detail || {};
    const feedback = document.getElementById("firebase-quiz-feedback");
    if (!detalhe.atividade || !detalhe.respostas) return;
    let status = feedback;
    if (!status) {
      status = document.createElement("p");
      status.id = "firebase-quiz-feedback";
      status.className = "firebase-submit-feedback";
      (document.querySelector(".quiz-panel, .energy-quiz") || document.querySelector("main")).appendChild(status);
    }
    status.textContent = "Resultado pronto para ser registrado.";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "firebase-submit-button";
    button.textContent = "Salvar meu resultado";
    status.replaceChildren(document.createTextNode("Resultado pronto. "), button);
    button.addEventListener("click", async () => {
      button.disabled = true;
      const result = await registrarAtividade({
        tipo: "quiz",
        atividade: detalhe.atividade,
        respostas: detalhe.respostas,
        acertos: detalhe.acertos,
        totalQuestoes: detalhe.totalQuestoes
      });
      status.textContent = result.sucesso
        ? "Resultado salvo com sucesso! Obrigado."
        : result.cancelado ? "Envio cancelado." : "Não foi possível salvar. Tente novamente.";
    });
  });
}

const style = document.createElement("style");
style.textContent = `
#firebase-identificacao-dialog{width:min(92vw,440px);border:0;border-radius:16px;padding:0;box-shadow:0 18px 60px #10233b44}
#firebase-identificacao-dialog::backdrop{background:#10233b99}
.firebase-identificacao-form{display:grid;gap:13px;padding:25px;font-family:inherit;color:#203858}
.firebase-identificacao-form h2{margin:0;font-size:21px}
.firebase-identificacao-form p{margin:0;color:#68788e;font-size:13px}
.firebase-identificacao-form label{display:grid;gap:6px;font-size:13px;font-weight:700}
.firebase-identificacao-form input{width:100%;box-sizing:border-box;border:1px solid #ccd6e4;border-radius:8px;padding:11px;font:inherit}
.firebase-dialog-actions{display:flex;justify-content:flex-end;gap:9px;margin-top:5px}
.firebase-dialog-actions button,.firebase-submit-button{border:0;border-radius:8px;padding:11px 15px;background:#2864d7;color:white;font-weight:800;cursor:pointer}
.firebase-dialog-actions [data-cancelar]{background:#e9eef6;color:#30445f}
.firebase-submit-button{margin-top:12px}
.firebase-submit-button:disabled{opacity:.6;cursor:wait}
.firebase-answer{display:block;box-sizing:border-box;width:100%;min-height:82px;margin:8px 0 18px;padding:11px;border:1px solid #d9e1eb;border-radius:8px;font:inherit;resize:vertical}
.firebase-submit-feedback{font-size:13px;color:#2864a0;margin-top:12px}
`;
style.textContent += "\n.lab-quiz{display:grid;gap:14px;margin-top:24px;padding:clamp(17px,3vw,28px);border:1px solid #e2eaf5;border-radius:16px;background:#f8faff}\n.lab-quiz-intro{padding-bottom:8px}\n.lab-quiz-intro h3{font:800 21px 'Nunito Sans',sans-serif;color:#17365d;margin:8px 0}\n.lab-quiz-intro p{font-size:13px;line-height:1.7;color:#68788e}\n.lab-quiz-question{padding:17px 18px;border:1px solid #e3eaf4;border-radius:12px;background:white}\n.lab-quiz-question>span{font-size:10px;font-weight:900;letter-spacing:.08em;color:#3471df}\n.lab-quiz-question>p{font-size:14px;line-height:1.7;color:#263f5f;font-weight:700;margin:8px 0 13px}\n.lab-quiz-answer{display:block;box-sizing:border-box;width:100%;min-height:86px;padding:12px;border:1px solid #d5dfec;border-radius:9px;background:#fbfdff;font:13px/1.6 inherit;color:#263f5f;resize:vertical}\n.lab-quiz-answer:focus{outline:2px solid #9bbaf0;border-color:#3471df}\n.lab-quiz-submit{justify-self:start;border:0;border-radius:9px;padding:13px 20px;background:#2864d7;color:white;font-size:12px;font-weight:900;cursor:pointer}\n.lab-quiz-submit:disabled{opacity:.6;cursor:wait}\n.lab-quiz-feedback{min-height:18px;margin:0;color:#2864a0;font-size:13px;font-weight:700}\n@media(max-width:600px){.lab-quiz{padding:14px}.lab-quiz-question{padding:14px}.lab-quiz-submit{width:100%}}\n";
document.head.appendChild(style);

prepararLaboratorio();
prepararQuizzes();
window.FisicaFirebase = { registrarAtividade };
