import axios from "axios";
import { create } from "zustand";

interface ServiceState {
  /** "down": our side isn't answering. "offline": this device has no connection. */
  status: "ok" | "down" | "offline";
}

export const useServiceStore = create<ServiceState>(() => ({ status: "ok" }));

/** Whether an answer (or no answer at all) means the service itself is out,
 * and not that one request went wrong. */
export function isOutage(status: number | undefined): boolean {
  return status === undefined || (status >= 502 && status <= 504);
}

let checking: Promise<void> | null = null;

/** Ask the service whether it works. Requests that fail at the same moment
 * share one check, so an outage doesn't bring a storm of them. */
export function checkService(): Promise<void> {
  checking ??= check().finally(() => {
    checking = null;
  });
  return checking;
}

async function check() {
  if (!navigator.onLine) {
    useServiceStore.setState({ status: "offline" });
    return;
  }
  try {
    await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/health/`, { timeout: 12_000 });
    useServiceStore.setState({ status: "ok" });
  } catch (error) {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    useServiceStore.setState({ status: isOutage(status) ? "down" : "ok" });
  }
}
