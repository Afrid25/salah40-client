// Checks made before sending, so a mentor hears about a mistake in their own language and nothing
// half-made is left behind. Each mirrors a check the server makes again; the server decides.
import { campaignAge } from "@/lib/eligibility";

export const NAME_MAX = 100;
const USERNAME = /^[a-z0-9_.]{3,30}$/i;
const MIN_PASSWORD = 8;

export const EMPTY = { displayName: "", birthDate: "", username: "", password: "", consent: false };

/** As the server compares a username with the child's name. */
const simplify = (text) => text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/** Field name to { key } for a message, or { code } for one of the server's error messages. */
export function detailErrors({ displayName, birthDate }, cycle, today) {
  const errors = {};
  if (!displayName.trim()) errors.displayName = { key: "errName" };
  const age = campaignAge(birthDate, cycle.startDate, today);
  if (!age) errors.birthDate = { key: "errBirthDate" };
  else if (!age.isEligible) errors.birthDate = { code: "NOT_ELIGIBLE" };
  return errors;
}

export function loginErrors({ displayName, username, password, consent }) {
  const errors = {};
  const login = username.trim();
  if (!USERNAME.test(login)) errors.username = { key: "errUsername" };
  else if (simplify(login) === simplify(displayName)) errors.username = { code: "USERNAME_IS_REAL_NAME" };
  if (password.length < MIN_PASSWORD) errors.password = { key: "errPassword" };
  if (!consent) errors.consent = { key: "errConsent" };
  return errors;
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;
