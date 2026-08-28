export const PASSWORD_MIN_LENGTH = 8;

export type PasswordPolicyChecks = {
  minLength: boolean;
  uppercase: boolean;
  lowercase: boolean;
  digit: boolean;
  special: boolean;
};

export function getPasswordPolicyChecks(
  password: string,
): PasswordPolicyChecks {
  return {
    minLength: password.length >= PASSWORD_MIN_LENGTH,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    digit: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
}

export function meetsPasswordPolicy(password: string) {
  return Object.values(getPasswordPolicyChecks(password)).every(Boolean);
}
