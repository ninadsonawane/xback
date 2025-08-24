// content.ts — Xback (focus-based composer detection)

type Mode = 'insight' | 'shitpost' | 'news';
interface ReplySuggestion { text: string; mode: Mode; }

console.log('[CS] content script loaded. ext id:', chrome.runtime?.id);

// when composer gets focus (your focusin listener), do:
chrome.runtime.sendMessage({ type: 'PING' })
  .then(res => console.log('[CS] PING response:', res))
  .catch(err => console.warn('[CS] PING failed:', chrome.runtime.lastError || err));


/* -------------------- helpers -------------------- */

// checks currently focused and is tweet text box
function getFocusedComposer(): HTMLElement | null {
  const el = document.activeElement as HTMLElement | null;
  if (!el) return null;
  const isComposer =
    el.matches('div[role="textbox"][contenteditable="true"]') ||
    el.matches('div[contenteditable="true"][data-testid*="tweetTextarea"]');
  return isComposer ? el : null;
}

// fallback search 
function findComposer(): HTMLElement | null {
  return (
    getFocusedComposer() ||
    document.querySelector('div[role="dialog"] div[role="textbox"][contenteditable="true"]') ||
    document.querySelector('div[role="textbox"][contenteditable="true"][data-testid*="tweetTextarea"]') ||
    document.querySelector('div[role="textbox"][contenteditable="true"]')
  ) as HTMLElement | null;
}

// get tweet text
function getReplyTargetTextNear(el: HTMLElement | null): string {
  // Prefer tweet text inside the open reply dialog; fallback to nearest article
  const scope = el?.closest('div[role="dialog"], article') ?? document;
  const node = scope.querySelector('[data-testid="tweetText"]') as HTMLElement | null;
  return (node?.textContent ?? '').trim();
}

// not working
function insertIntoComposer(text: string) {
  const box = findComposer();
  if (!box) return;
  (box as HTMLElement).focus();

  // Best effort insert
  const didExec = document.execCommand && document.execCommand("insertText", false, text);
  if (!didExec) {
    (box as HTMLElement).innerText = text;
    box.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: text }));
  }
}


/* -------------------- controller -------------------- */

class XbackContent {
  // one suggestion box per composer element
  private boxByComposer = new WeakMap<HTMLElement, HTMLDivElement>();

  constructor() {
    // Show suggestions when a composer gains focus (clicks into "Post your reply")
    // document.addEventListener('focusin', (e) => {
    //   const target = e.target as HTMLElement;
    //   if (target?.matches('div[role="textbox"][contenteditable="true"]')) {
    //     this.mountForComposer(target);
    //   }
    // });

    document.addEventListener("focusin", () => {
      const composer = findComposer();
      console.log("[CS] focusin → composer:", composer);
      if (composer) {
        this.mountForComposer(composer);
      }
    });
    

    // SPA changes: if X swaps DOM under us, re-check for an active composer
    const mo = new MutationObserver(() => {
      const active = findComposer();
      if (active) this.mountForComposer(active);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // Handle messages from popup/background (optional but handy)
    chrome.runtime.onMessage.addListener((msg, _s, sendResponse) => {
      if (msg?.type === 'INSERT_REPLY' && typeof msg.text === 'string') {
        insertIntoComposer(msg.text);
        sendResponse({ ok: true });
        return true;
      }
      if (msg?.type === 'GET_ACTIVE_TWEET') {
        const text = getReplyTargetTextNear(findComposer());
        sendResponse({ tweetText: text });
        return true;
      }
    });
  }

  private mountForComposer(composer: HTMLElement) {
    if (this.boxByComposer.has(composer)) return;
  
    const box = document.createElement("div");
    box.style.position = "fixed";
    box.style.background = "yellow";
    box.style.padding = "6px";
    box.style.zIndex = "2147483647";
  
    document.body.appendChild(box);
    this.boxByComposer.set(composer, box);
  
    const place = () => {
      const r = composer.getBoundingClientRect();
      box.style.left = `${Math.max(8, r.left)}px`;
      box.style.top  = `${Math.min(window.innerHeight - 40, r.bottom + 8)}px`;
    };
    place();
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
  
    // 👇 This actually renders the suggestions UI and triggers GENERATE_REPLIES
    this.renderBox(box, composer, "insight");
  }
  

  private renderBox(box: HTMLDivElement, composer: HTMLElement, mode: Mode) {
    box.innerHTML = `
      <div style="margin-bottom:8px;font-weight:600;color:#333;">xback suggestions</div>
      <div style="display:flex;gap:8px;margin-bottom:12px;">
        ${(['insight','shitpost','news'] as Mode[]).map(m =>
          `<button data-mode="${m}" class="xback-mode"
            style="padding:4px 8px;border:1px solid #1da1f2;border-radius:4px;
                   ${m===mode ? 'background:#1da1f2;color:#fff' : 'background:#fff;color:#1da1f2'};
                   font-size:12px;cursor:pointer;">${m[0].toUpperCase()+m.slice(1)}</button>`
        ).join('')}
      </div>
      <div class="xback-list" style="font-size:14px;color:#444;">Loading…</div>
      <button class="xback-close" style="position:absolute;top:8px;right:8px;background:none;border:none;font-size:18px;cursor:pointer;color:#666;">×</button>
    `;

    // events
    box.querySelectorAll<HTMLButtonElement>('.xback-mode').forEach(btn => {
      btn.onclick = () => this.renderBox(box, composer, btn.dataset.mode as Mode);
    });
    box.querySelector<HTMLButtonElement>('.xback-close')!.onclick = () => box.remove();

    const tweetText = getReplyTargetTextNear(composer) || '';
    this.generate(tweetText, mode)
      .then(suggestions => {
        const list = box.querySelector('.xback-list') as HTMLDivElement;
        list.innerHTML = suggestions.map((s, i) => `
          <div style="margin-bottom:8px;padding:8px;border:1px solid #e1e8ed;border-radius:4px;background:#f8f9fa;">
            ${s.text}
            <button data-i="${i}" class="xback-use"
              style="float:right;background:#1da1f2;color:#fff;border:none;border-radius:4px;padding:2px 6px;font-size:12px;cursor:pointer;">
              Use
            </button>
          </div>`).join('');
        list.querySelectorAll<HTMLButtonElement>('.xback-use').forEach(btn => {
          btn.onclick = () => insertIntoComposer(suggestions[+btn.dataset.i!].text);
        });
      })
      .catch(err => {
        const list = box.querySelector('.xback-list') as HTMLDivElement;
        list.textContent = `Error: ${err?.message || err}`;
        list.style.color = '#e74c3c';
      });
  }
  
  // generate replies
  private async generate(tweetText: string, mode: Mode): Promise<ReplySuggestion[]> {
    const resp = await chrome.runtime.sendMessage({ type:'GENERATE_REPLIES', tweetText, mode });
    if (resp?.error) throw new Error(resp.error);
    return resp as ReplySuggestion[];
  }
}

// boot
new XbackContent();
