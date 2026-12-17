// The account forms, shown in place of the settings panel: create an account, sign in, verify the email and reset a password.
import { CONFIG } from "../core/config";
import type { Account, Result } from "../core/account";
import { NAME_MAX } from "../net/protocol";
import { el } from "./dom";

const A = CONFIG.account;

/** onDone runs once the player is signed in. */
export function buildSignIn(account: Account, onDone: () => void): HTMLElement {
  const card = el("div", "auth");
  const logo = el("img", "auth-logo", "", card);
  logo.src = "/favicon.png";
  logo.alt = "";
  const body = el("div", "", "", card);
  let address = ""; // kept while moving between the pages

  const button = (parent: HTMLElement, cls: string, text: string, on?: () => void): HTMLButtonElement => {
    const b = el("button", cls, text, parent);
    b.type = on ? "button" : "submit";
    if (on) b.onclick = on;
    return b;
  };
  const heading = (title: string, sub: string): void => {
    el("h2", "auth-title", title, body);
    el("p", "auth-sub", sub, body);
  };
  const field = (form: HTMLElement, id: string, label: string, type: string, autocomplete: string, placeholder = ""): HTMLInputElement => {
    const box = el("div", "auth-field", "", form), row = el("div", "auth-labelrow", "", box);
    el("label", "auth-label", label, row).htmlFor = id;
    const input = el("input", "auth-input", "", box);
    input.id = id; input.type = type; input.placeholder = placeholder; input.setAttribute("autocomplete", autocomplete);
    return input;
  };
  const emailField = (form: HTMLElement): HTMLInputElement => {
    const input = field(form, "account-email", "Vanderbilt Email", "email", "username", `you@${A.emailDomain}`);
    input.value = address;
    input.addEventListener("input", () => { address = input.value.trim(); });
    return input;
  };
  /** A password box with a Show button. A new password also gets its rule, ticked once met. */
  const passwordField = (form: HTMLElement, isNew: boolean, label = "Password"): HTMLInputElement => {
    const input = field(form, "account-password", label, "password", isNew ? "new-password" : "current-password");
    const box = input.parentElement!, wrap = el("div", "auth-pass", "", box);
    wrap.appendChild(input);
    const show = button(wrap, "auth-show", "Show", () => {
      const hidden = input.type === "password";
      input.type = hidden ? "text" : "password";
      show.textContent = hidden ? "Hide" : "Show";
    });
    if (isNew) {
      const rule = el("div", "auth-hint auth-rule", `At least ${A.passwordMin} characters`, box);
      input.addEventListener("input", () => rule.classList.toggle("met", input.value.length >= A.passwordMin));
    }
    return input;
  };
  /** One square per digit, drawn behind a single invisible input, so typing, pasting, backspace and autofill work as usual. */
  const codeField = (form: HTMLElement): HTMLInputElement => {
    const input = field(form, "account-code", "Verification code", "text", "one-time-code");
    const boxes = el("div", "auth-code", "", input.parentElement!);
    boxes.appendChild(input);
    const squares = Array.from({ length: A.codeLength }, () => el("span", "auth-digit", "", boxes));
    input.inputMode = "numeric";
    const paint = (): void => {
      const digits = input.value.replace(/\D/g, "").slice(0, A.codeLength);
      if (digits !== input.value) input.value = digits;
      squares.forEach((square, i) => {
        square.textContent = digits[i] ?? "";
        square.classList.toggle("on", i === Math.min(digits.length, A.codeLength - 1));
      });
    };
    const toEnd = (): void => { if (input.selectionStart === input.selectionEnd) input.setSelectionRange(input.value.length, input.value.length); };
    input.addEventListener("input", paint);
    input.addEventListener("paste", () => input.select()); // a pasted code replaces whatever is in the squares
    input.addEventListener("click", toEnd);
    input.addEventListener("keyup", toEnd); // typing always carries on from the last digit
    paint();
    return input;
  };
  /** A form with one main button. One request at a time, and what went wrong is shown above the button. */
  const form = (label: string, fields: (f: HTMLFormElement) => () => Promise<Result>, then: (result: Result, message: HTMLElement) => void): void => {
    const f = el("form", "", "", body);
    const run = fields(f);
    const message = el("div", "auth-msg", "", f);
    message.setAttribute("role", "status");
    const go = button(f, "auth-primary", label);
    f.noValidate = true;
    f.oninput = () => { message.textContent = ""; message.classList.remove("ok"); }; // an old message goes once they start typing again
    f.onsubmit = async (event) => {
      event.preventDefault();
      if (go.disabled) return;
      go.disabled = true;
      go.textContent = "Please wait...";
      const result = await run();
      go.disabled = false;
      go.textContent = label;
      message.textContent = result.ok ? "" : result.message;
      if (f.isConnected) then(result, message);
    };
  };
  const switchLine = (question: string, action: string, go: () => void): void => {
    const p = el("p", "auth-switch", question ? `${question} ` : "", body);
    button(p, "auth-link", action, go);
  };
  /** Send another code, then make them wait before the next one. */
  const resendLine = (send: () => Promise<Result>): void => {
    const p = el("p", "auth-switch", "Did not get it? ", body);
    const b = button(p, "auth-link", "Resend code", async () => {
      b.disabled = true;
      const result = await send();
      if (!result.ok) { b.textContent = result.message; b.disabled = false; return; }
      wait(A.resendSec);
    });
    const wait = (left: number): void => {
      b.disabled = left > 0;
      b.textContent = left > 0 ? `Sent. Try again in ${left}s` : "Resend code";
      if (left > 0) setTimeout(() => { if (b.isConnected) wait(left - 1); }, 1000);
    };
  };
  /** Clear the card and draw a page, with the cursor in its first empty box. */
  const page = (draw: () => void): void => {
    body.replaceChildren();
    draw();
    queueMicrotask(() => [...body.querySelectorAll("input")].find((i) => !i.value)?.focus());
  };

  const createPage = (): void => page(() => {
    heading("Create your account", "Use your Vanderbilt email to get started.");
    let name!: HTMLInputElement, password!: HTMLInputElement;
    form("Create account", (f) => {
      name = field(f, "account-name", "Name", "text", "nickname", "Your name");
      name.maxLength = NAME_MAX;
      el("div", "auth-hint", "You can change this later.", name.parentElement!);
      const email = emailField(f);
      password = passwordField(f, true);
      el("div", "auth-hint", "Chat is recorded with your account and kept for 30 days.", f);
      return () => account.signUp(name.value, email.value, password.value, location.origin);
    }, (result) => { if (result.ok) verifyPage(password.value, name.value); });
    switchLine("Already have an account?", "Sign in", signInPage);
  });

  const signInPage = (): void => page(() => {
    heading("Welcome back", "Sign in to Vanderbilt Simulator");
    let password!: HTMLInputElement;
    form("Sign in", (f) => {
      const email = emailField(f);
      password = passwordField(f, false);
      button(password.closest(".auth-field")!.querySelector<HTMLElement>(".auth-labelrow")!, "auth-link", "Forgot password?", forgotPage);
      return () => account.signIn(email.value, password.value);
    }, (result) => {
      if (result.ok) onDone();
      else if (result.confirm) verifyPage(password.value, "");
    });
    switchLine("New here?", "Create an account", createPage);
  });

  const verifyPage = (password: string, name: string): void => page(() => {
    heading("Check your email", `Enter the ${A.codeLength} digit code we sent to ${address}. Check junk too.`);
    form("Verify email", (f) => {
      const code = codeField(f);
      return () => account.confirm(address, code.value, password, name);
    }, (result) => { if (result.ok) onDone(); });
    resendLine(() => account.resendSignUp(address));
  });

  const forgotPage = (): void => page(() => {
    heading("Reset your password", "We will email you a code.");
    form("Send code", (f) => {
      const email = emailField(f);
      return () => account.sendResetCode(email.value);
    }, (result) => { if (result.ok) newPasswordPage(); });
    switchLine("", "Back to sign in", signInPage);
  });

  const newPasswordPage = (): void => page(() => {
    heading("Choose a new password", `Enter the code we sent to ${address}. Check junk too.`);
    form("Save password", (f) => {
      const code = codeField(f);
      const password = passwordField(f, true, "New password");
      return () => account.confirm(address, code.value, password.value);
    }, (result) => { if (result.ok) onDone(); });
    resendLine(() => account.sendResetCode(address));
    switchLine("", "Back to sign in", signInPage);
  });

  createPage();
  return card;
}
