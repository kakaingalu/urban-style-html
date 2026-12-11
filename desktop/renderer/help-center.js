(() => {
  const launcherId = "urban-pos-help-launcher";
  const dialogId = "urban-pos-help-dialog";
  if (document.getElementById(launcherId)) return;

  const style = document.createElement("style");
  style.id = "urban-pos-help-styles";
  style.textContent = [
    "#urban-pos-help-launcher{position:fixed;z-index:45;right:22px;bottom:22px;display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:46px;padding:0 17px;border:1px solid #E2C582;border-radius:999px;background:#D1AD6A;color:#17130F;font:700 12px/1.1 Arial,sans-serif;letter-spacing:.09em;text-transform:uppercase;cursor:pointer;box-shadow:0 8px 28px rgba(0,0,0,.28);transition:transform .16s ease,background .16s ease}",
    "#urban-pos-help-launcher:hover{background:#E2C582;transform:translateY(-2px)}",
    "#urban-pos-help-launcher:focus-visible{outline:3px solid #F4EEE5;outline-offset:3px}",
    "#urban-pos-help-launcher svg{width:18px;height:18px;flex:none}",
    "#urban-pos-help-dialog{width:min(1040px,94vw);height:min(860px,88vh);max-width:none;max-height:none;padding:0;border:1px solid #66543B;border-radius:14px;overflow:hidden;background:#17130F;color:#F4EEE5;box-shadow:0 28px 90px rgba(0,0,0,.6)}",
    "#urban-pos-help-dialog::backdrop{background:rgba(8,6,4,.78);backdrop-filter:blur(5px)}",
    "#urban-pos-help-dialog .urban-help-shell{display:flex;height:100%;min-height:0;flex-direction:column}",
    "#urban-pos-help-dialog .urban-help-head{display:flex;flex:none;align-items:center;justify-content:space-between;gap:16px;padding:14px 18px;border-bottom:1px solid #463A2B;background:#211C17}",
    "#urban-pos-help-dialog .urban-help-head h2{margin:0;color:#F4EEE5;font:500 21px/1.25 Georgia,serif}",
    "#urban-pos-help-dialog .urban-help-head p{margin:3px 0 0;color:#B7A990;font:11px/1.4 Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase}",
    "#urban-pos-help-dialog .urban-help-close{display:inline-flex;min-width:42px;min-height:42px;align-items:center;justify-content:center;border:1px solid #66543B;border-radius:7px;background:transparent;color:#F4EEE5;cursor:pointer}",
    "#urban-pos-help-dialog .urban-help-close:hover{border-color:#D1AD6A;color:#E2C582}",
    "#urban-pos-help-dialog iframe{display:block;flex:1;width:100%;min-height:0;border:0;background:#17130F}",
    "@media(max-width:1023px){#urban-pos-help-launcher{right:16px;bottom:126px;min-height:44px;padding:0 14px}#urban-pos-help-dialog{width:100vw;height:100dvh;border:0;border-radius:0}}",
    "@media(prefers-reduced-motion:reduce){#urban-pos-help-launcher{transition:none}}"
  ].join("\n");
  document.head.appendChild(style);

  const launcher = document.createElement("button");
  launcher.id = launcherId;
  launcher.type = "button";
  launcher.setAttribute("aria-label", "Open Help and user guide");
  launcher.setAttribute("aria-haspopup", "dialog");
  launcher.setAttribute("aria-controls", dialogId);
  launcher.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M9.7 9a2.35 2.35 0 1 1 3.9 1.75c-1.05.9-1.6 1.35-1.6 2.75"></path><path d="M12 17.2h.01"></path></svg><span>Help</span>';

  const dialog = document.createElement("dialog");
  dialog.id = dialogId;
  dialog.setAttribute("aria-label", "Urban Style POS help and user guide");
  dialog.innerHTML = '<div class="urban-help-shell"><header class="urban-help-head"><div><h2>Help &amp; user guide</h2><p>Urban Style by Mila · POS support</p></div><button type="button" class="urban-help-close" aria-label="Close help"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m18 6-12 12M6 6l12 12"></path></svg></button></header><iframe title="Urban Style POS user guide" src="/help/" loading="lazy"></iframe></div>';

  document.body.append(launcher, dialog);
  const closeButton = dialog.querySelector(".urban-help-close");

  launcher.addEventListener("click", () => dialog.showModal());
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => launcher.focus());

  function updatePlacement() {
    const path = window.location.pathname.replace(/\/+$/, "") || "/";
    const isRegister = path === "/pos";
    const salePanel = document.querySelector('aside[aria-label="Current sale"]');
    if (isRegister && salePanel && salePanel.getBoundingClientRect().width > 0 && window.innerWidth >= 1024) {
      const rect = salePanel.getBoundingClientRect();
      launcher.style.right = Math.max(22, window.innerWidth - rect.left + 14) + "px";
      launcher.style.bottom = "24px";
    } else if (window.innerWidth < 1024) {
      launcher.style.right = "16px";
      launcher.style.bottom = "126px";
    } else {
      launcher.style.right = "22px";
      launcher.style.bottom = "22px";
    }
  }

  updatePlacement();
  const observer = new MutationObserver(updatePlacement);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("resize", updatePlacement);
  window.addEventListener("popstate", updatePlacement);
})();