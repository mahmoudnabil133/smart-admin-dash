const Chat = {
  input: null,
  sendBtn: null,
  messagesEl: null,
  clearBtn: null,

  init() {
    this.input = document.getElementById('chatInput');
    this.sendBtn = document.getElementById('chatSend');
    this.messagesEl = document.getElementById('chatMessages');
    this.clearBtn = document.getElementById('chatClear');

    this.input.addEventListener('input', () => this.onInput());
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.send();
      }
    });
    this.sendBtn.addEventListener('click', () => this.send());
    this.clearBtn.addEventListener('click', () => this.clear());

    // Suggestion chips
    this.messagesEl.addEventListener('click', (e) => {
      if (e.target.classList.contains('suggestion-chip')) {
        this.input.value = e.target.textContent;
        this.send();
      }
    });
  },

  onInput() {
    this.input.style.height = 'auto';
    this.input.style.height = Math.min(this.input.scrollHeight, 120) + 'px';
    this.sendBtn.disabled = !this.input.value.trim();
  },

  async send() {
    const text = this.input.value.trim();
    if (!text) return;
    this.input.value = '';
    this.input.style.height = 'auto';
    this.sendBtn.disabled = true;

    this.appendMessage(text, 'user');
    this.showTyping();

    try {
      const response = await API.sendChatMessage(text);
      this.hideTyping();

      if (response.type === 'text') {
        this.appendMessage(response.content, 'ai');
      } else if (response.type === 'confirmation') {
        this.appendConfirmation(response);
      } else if (response.type === 'result') {
        this.appendMessage(response.content, 'ai');
        if (response.data) {
          this.handleResultData(response.data);
        }
      } else if (response.type === 'error') {
        this.appendMessage(response.content, 'ai');
      }
    } catch (err) {
      this.hideTyping();
      this.appendMessage(`Error: ${err.message}`, 'ai');
    }
  },

  appendMessage(text, sender) {
    const div = document.createElement('div');
    div.className = `message ${sender}`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    if (sender === 'ai') {
      avatar.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a4 4 0 014 4v2a4 4 0 01-8 0V6a4 4 0 014-4z"/><path d="M20 12a8 8 0 01-16 0"/></svg>';
    } else {
      avatar.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
    }

    const content = document.createElement('div');
    content.className = 'message-content';

    if (sender === 'ai' && marked) {
      content.innerHTML = marked.parse(text, { breaks: true });
      content.querySelectorAll('pre code').forEach((block) => {
        if (hljs) hljs.highlightElement(block);
      });
    } else {
      content.textContent = text;
    }

    div.appendChild(avatar);
    div.appendChild(content);
    this.messagesEl.appendChild(div);
    this.scrollToBottom();
  },

  appendConfirmation(response) {
    const div = document.createElement('div');
    div.className = 'message ai';

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a4 4 0 014 4v2a4 4 0 01-8 0V6a4 4 0 014-4z"/><path d="M20 12a8 8 0 01-16 0"/></svg>';

    const content = document.createElement('div');
    content.className = 'message-content';

    content.innerHTML = `
      <div class="confirmation-card">
        <div class="conf-safety ${response.safetyLevel}">${response.safetyLevel.toUpperCase()} — Confirmation Required</div>
        <div class="conf-plan">${marked ? marked.parse(response.plan) : response.plan}</div>
        <div class="conf-actions">
          <button class="btn btn-primary btn-sm conf-confirm" data-confirm-id="${response.confirmId}">Confirm</button>
          <button class="btn btn-outline btn-sm conf-cancel">Cancel</button>
        </div>
      </div>
    `;

    div.appendChild(avatar);
    div.appendChild(content);
    this.messagesEl.appendChild(div);
    this.scrollToBottom();

    content.querySelector('.conf-confirm').addEventListener('click', async () => {
      this.showTyping();
      try {
        const result = await API.sendChatMessage('', response.confirmId);
        this.hideTyping();
        div.remove();
        if (result.type === 'result') {
          this.appendMessage(result.content, 'ai');
          if (result.data) this.handleResultData(result.data);
        } else if (result.type === 'error') {
          this.appendMessage(result.content, 'ai');
        }
      } catch (err) {
        this.hideTyping();
        this.appendMessage(`Error: ${err.message}`, 'ai');
      }
    });

    content.querySelector('.conf-cancel').addEventListener('click', async () => {
      try {
        await API.cancelChatConfirmation(response.confirmId);
      } catch {}
      this.appendMessage('Operation cancelled.', 'ai');
      div.remove();
    });
  },

  showTyping() {
    const div = document.createElement('div');
    div.className = 'message ai';
    div.id = 'typingIndicator';
    div.innerHTML = `
      <div class="message-avatar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a4 4 0 014 4v2a4 4 0 01-8 0V6a4 4 0 014-4z"/><path d="M20 12a8 8 0 01-16 0"/></svg></div>
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>`;
    this.messagesEl.appendChild(div);
    this.scrollToBottom();
    document.querySelector('.chat-panel').classList.add('thinking');
  },

  hideTyping() {
    const el = document.getElementById('typingIndicator');
    if (el) el.remove();
    document.querySelector('.chat-panel').classList.remove('thinking');
  },

  scrollToBottom() {
    this.messagesEl.scrollTop = this.messagesEl.scrollHeight;
  },

  clear() {
    this.messagesEl.innerHTML = `
      <div class="message ai">
        <div class="message-avatar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a4 4 0 014 4v2a4 4 0 01-8 0V6a4 4 0 014-4z"/><path d="M20 12a8 8 0 01-16 0"/></svg></div>
        <div class="message-content">
          <p>Conversation cleared. How can I help you?</p>
          <div class="message-suggestions">
            <button class="suggestion-chip">Show me all products</button>
            <button class="suggestion-chip">Products under $100</button>
            <button class="suggestion-chip">Low stock items</button>
            <button class="suggestion-chip">Inventory summary</button>
          </div>
        </div>
      </div>`;
  },

  handleResultData(data) {
    if (!data || !data.length) return;
    let shouldRefresh = false;
    for (const item of data) {
      const name = item.name;
      if (name === 'get_analytics' || name === 'search_products' || name === 'create_product' || name === 'update_product' || name === 'delete_product') {
        shouldRefresh = true;
      }
    }
    if (shouldRefresh) {
      DashboardView.refreshStats();
    }
  },
};
