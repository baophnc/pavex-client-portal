// The same rule the backend checks (auth PasswordRules): 8 to 128 characters with at least one
// letter (Vietnamese letters count) and one digit.
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

export type PasswordPolicyChecks = {
  length: boolean;
  letter: boolean;
  digit: boolean;
};

export const PASSWORD_REQUIREMENTS = [
  { key: "length", label: "8 đến 128 ký tự" },
  { key: "letter", label: "Có ít nhất một chữ cái" },
  { key: "digit", label: "Có ít nhất một chữ số" },
] as const satisfies readonly { key: keyof PasswordPolicyChecks; label: string }[];

export function getPasswordPolicyChecks(password: string): PasswordPolicyChecks {
  return {
    length: password.length >= PASSWORD_MIN_LENGTH && password.length <= PASSWORD_MAX_LENGTH,
    letter: /\p{L}/u.test(password),
    digit: /\d/.test(password),
  };
}

export function meetsPasswordPolicy(password: string) {
  return Object.values(getPasswordPolicyChecks(password)).every(Boolean);
}
