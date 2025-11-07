export type AddTaskIntent = { kind: "add_task"; title: string };
export type CompleteTaskIntent = { kind: "complete_task"; title?: string };
export type RecallIntent = { kind: "recall"; question: string };
export type IdentifyIntent = { kind: "identify"; target?: string };
export type UnknownIntent = { kind: "unknown"; text: string };
export type Intent = AddTaskIntent | CompleteTaskIntent | RecallIntent | IdentifyIntent | UnknownIntent;

export function parseIntent(text: string): Intent {
  const t = (text || "").trim();
  const lc = t.toLowerCase();
  if (!t) return { kind: "unknown", text: t };
  if (lc.startsWith("add task")) {
    const title = t.slice(8).trim();
    return { kind: "add_task", title };
  }
  if (lc.startsWith("complete task")) {
    const rest = t.slice(13).trim();
    return { kind: "complete_task", title: rest || undefined };
  }
  if (lc.startsWith("recall")) {
    const q = t.slice(6).trim() || t;
    return { kind: "recall", question: q };
  }
  if (lc.startsWith("who is") || lc.startsWith("identify")) {
    return { kind: "identify", target: t };
  }
  return { kind: "unknown", text: t };
}


