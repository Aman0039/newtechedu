import type { Instrumentation } from "next";

/** Every error on the server that no page or form has dealt with itself. They are kept for the admin's Logs page. */
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { messageOf, recordProblem } = await import("./features/logs");
  await recordProblem({ area: request.path.startsWith("/admin") || request.path.startsWith("/api/admin") ? "admin" : "website", message: `${messageOf(error)} (${context.routeType})`, page: request.path });
};
