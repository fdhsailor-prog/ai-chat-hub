
(() => {
  const ID = "ai-hub-ultimate";
  if (document.getElementById(ID)) return;

  const host =
    document.querySelector(".main-content") ||
    document.querySelector("main") ||
    document.body;

  const style = document.createElement("style");
  style.textContent = `
    #${ID} {
      max-width: 950px;
      margin: 25px auto;
      padding: 20px;
      border-radius: 22px;
      background: var(--card, #fff);
      color: var(--text, #17243a);
      border: 1px solid #dce3ed;
      font-family: inherit;
    }
    #${ID} * { box-sizing: border-box; }
    #${ID} .uh-head {
      display:flex;
      justify-content:space-between;
      align-items:center;
      flex-wrap:wrap;
      gap:12px;
    }
    #${ID} h2 { margin:0; font-size:23px; }
    #${ID} p { line-height:1.6; }
    #${ID} select,
    #${ID} textarea,
    #${ID} button {
      font:inherit;
      border-radius:12px;
      padding:12px;
    }
    #${ID} select,
    #${ID} textarea {
      width:100%;
      border:1px solid #dce3ed;
      background:var(--card,#fff);
      color:inherit;
    }
    #${ID} button {
      border:0;
      background:#2563a6;
      color:white;
      cursor:pointer;
    }
    #${ID} .uh-grid {
      display:grid;
      grid-template-columns:repeat(2,minmax(0,1fr));
      gap:10px;
      margin:18px 0;
    }
    #${ID} .uh-card {
      padding:13px;
      border:1px solid #dce3ed;
      border-radius:14px;
    }
    #${ID} .uh-messages {
      min-height:180px;
      max-height:420px;
      overflow-y:auto;
      padding:12px;
      background:rgba(120,140,170,.07);
      border-radius:14px;
      margin:14px 0;
    }
    #${ID} .uh-msg {
      padding:12px;
      margin:8px 0;
      border-radius:12px;
      white-space:pre-wrap;
      overflow-wrap:anywhere;
    }
    #${ID} .user {
      background:#dceafe;
      color:#17243a;
      margin-left:12%;
    }
    #${ID} .assistant {
      background:rgba(120,140,170,.13);
      margin-right:12%;
    }
    #${ID} .uh-actions {
      display:flex;
      gap:10px;
      flex-wrap:wrap;
      margin-top:12px;
    }
    #${ID} .uh-actions button {
      flex:1;
    }
    #${ID} .uh-status {
      font-size:13px;
      color:#64748b;
    }
    @media(max-width:500px) {
      #${ID} { padding:13px; }
      #${ID} .uh-grid { grid-template-columns:1fr; }
    }
  `;
  document.head.appendChild(style);

  const app = document.createElement("section");
  app.id = ID;

  app.innerHTML = `
    <div class="uh-head">
      <div>
        <h2>AI CHAT HUB ULTIMATE</h2>
        <p>Une plateforme. Plusieurs intelligences.</p>
      </div>
      <button id="uh-new">+ Nouveau chat</button>
    </div>

    <div class="uh-grid">
      <div class="uh-card">
        <strong>Architecture</strong>
        <p>Hybrid AI</p>
      </div>
      <div class="uh-card">
        <strong>Consommation</strong>
        <p>Free First</p>
      </div>
      <div class="uh-card">
        <strong>Priorité</strong>
        <p>Claude</p>
      </div>
      <div class="uh-card">
        <strong>Routage</strong>
        <p>Intelligent</p>
      </div>
    </div>

    <label for="uh-provider"><strong>Choisir un modèle IA</strong></label>
    <select id="uh-provider">
      <option value="claude">Claude — Prioritaire</option>
      <option value="chatgpt">ChatGPT / OpenAI</option>
      <option value="gemini">Gemini — Google</option>
      <option value="grok">Grok — xAI</option>
      <option value="perplexity">Perplexity</option>
      <option value="deepseek">DeepSeek</option>
      <option value="auto">Hybrid — Choix automatique</option>
    </select>

    <p class="uh-status" id="uh-status">
      Interface installée — connexion IA à configurer.
    </p>

    <div class="uh-messages" id="uh-messages"></div>

    <label for="uh-input"><strong>Votre message</strong></label>
    <textarea id="uh-input" rows="3"
      placeholder="Posez votre question..."></textarea>

    <div class="uh-actions">
      <button id="uh-send">Envoyer</button>
      <button id="uh-clear">Effacer la conversation</button>
    </div>

    <p class="uh-status">
      Protection des clés API : connexion sécurisée côté serveur
      à configurer. Aucune clé ne doit être placée dans ce fichier.
    </p>
  `;

  host.appendChild(app);

  const messagesBox = app.querySelector("#uh-messages");
  const input = app.querySelector("#uh-input");
  const provider = app.querySelector("#uh-provider");
  const status = app.querySelector("#uh-status");

  const KEY = "ai-hub-ultimate-messages";
  let messages = [];

  try {
    messages = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(messages)) messages = [];
  } catch {
    messages = [];
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(messages));
    } catch {}
  }

  function render() {
    messagesBox.replaceChildren();

    messages.forEach(message => {
      const item = document.createElement("div");
      item.className = "uh-msg " + message.role;
      item.textContent = message.text;
      messagesBox.appendChild(item);
    });

    messagesBox.scrollTop = messagesBox.scrollHeight;
  }

  function addMessage(role, text) {
    messages.push({role, text});
    save();
    render();
  }

  app.querySelector("#uh-send").addEventListener("click", () => {
    const text = input.value.trim();
    if (!text) return;

    const selected = provider.value;
    addMessage("user", text);
    input.value = "";

    addMessage(
      "assistant",
      "Votre message est enregistré. Le fournisseur " +
      selected +
      " sera connecté à l'étape suivante via notre serveur sécurisé."
    );

    status.textContent =
      "Mode préparation — API IA non encore connectée.";
  });

  input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      app.querySelector("#uh-send").click();
    }
  });

  app.querySelector("#uh-new").addEventListener("click", () => {
    messages = [];
    save();
    render();
  });

  app.querySelector("#uh-clear").addEventListener("click", () => {
    messages = [];
    save();
    render();
  });

  provider.addEventListener("change", () => {
    status.textContent =
      "Modèle sélectionné : " + provider.value;
  });

  render();
})();
