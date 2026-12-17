// Pure checks on what the player types when signing in. The database enforces the domain too (supabase/migrations).

/** The address in the form accounts are stored under, or null when it is not exactly name@domain. */
export function accountEmail(raw: string, domain: string): string | null {
  const email = raw.trim().toLowerCase(), at = email.indexOf("@");
  const name = email.slice(0, at);
  return at > 0 && /^[a-z0-9._%+-]+$/.test(name) && email.slice(at + 1) === domain ? email : null;
}

/** The emailed code with any spaces removed, or null when it is not `length` digits. */
export function signInCode(raw: string, length: number): string | null {
  const code = raw.replace(/\s/g, "");
  return code.length === length && /^\d+$/.test(code) ? code : null;
}
