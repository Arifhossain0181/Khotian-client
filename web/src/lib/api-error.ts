import axios from "axios";

export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const msg = err.response?.data?.message;
    if (Array.isArray(msg)) return msg.join(", ");
    if (typeof msg === "string" && msg.trim()) return msg;
    if (typeof err.message === "string" && err.message) return err.message;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}
