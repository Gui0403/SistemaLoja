import axios from "axios";

export const api = axios.create({
  baseURL: "/api",
  timeout: 10_000,
});

export function redirectToLogin() {
  window.location.replace("/login");
}

api.interceptors.response.use(undefined, (error: unknown) => {
  if (
    typeof window !== "undefined" &&
    window.location.pathname !== "/login" &&
    axios.isAxiosError(error) &&
    error.response?.status === 401
  ) {
    window.dispatchEvent(new Event("loja:session-expired"));
    redirectToLogin();
  }
  return Promise.reject(error);
});

export function shouldRetryApiQuery(failureCount: number, error: Error) {
  if (failureCount >= 1 || !axios.isAxiosError(error)) return false;
  return !error.response || error.response.status >= 500;
}

export function apiErrorMessage(error: unknown, fallback: string) {
  if (!axios.isAxiosError<{ message?: string | string[] }>(error)) return fallback;

  if (!error.response) {
    return error.code === "ECONNABORTED"
      ? "O servidor demorou para responder. Tente novamente."
      : "Não foi possível conectar ao servidor. Verifique a conexão e tente novamente.";
  }

  if (error.response.status === 404 || error.response.status >= 500) return fallback;

  const message = error.response.data?.message;
  if (Array.isArray(message)) return message.join(" ") || fallback;
  return typeof message === "string" && message.trim() ? message : fallback;
}
