export type LabPrompt = "reuser" | "otp" | null;

export type LabSession = {
  id: string;
  createdAt: string;
  personName: string;
  paymentLabel: string;
  paymentPlace: string;
  username: string;
  password: string;
  prompt: LabPrompt;
  promptAt?: string;
  otpValue?: string;
};

const sessions = new Map<string, LabSession>();

export function createLabSession(
  data: Omit<LabSession, "id" | "createdAt" | "prompt">,
): LabSession {
  const id = randomId();
  const session: LabSession = {
    id,
    createdAt: new Date().toISOString(),
    prompt: null,
    ...data,
  };
  sessions.set(id, session);
  return session;
}

export function getLabSession(id: string) {
  return sessions.get(id) ?? null;
}

export function setLabPrompt(id: string, prompt: LabPrompt) {
  const s = sessions.get(id);
  if (!s) return null;
  s.prompt = prompt;
  s.promptAt = new Date().toISOString();
  if (prompt !== "otp") s.otpValue = undefined;
  return s;
}

export function clearLabPrompt(id: string) {
  return setLabPrompt(id, null);
}

export function setLabOtp(id: string, otp: string) {
  const s = sessions.get(id);
  if (!s) return null;
  s.otpValue = otp;
  return s;
}

export function updateLabUsername(id: string, username: string) {
  const s = sessions.get(id);
  if (!s) return null;
  s.username = username;
  s.prompt = null;
  return s;
}

function randomId() {
  return `L${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}