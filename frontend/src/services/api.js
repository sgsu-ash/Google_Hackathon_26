
const API_BASE_URL = "http://127.0.0.1:8000";

export async function apiRequest(endpoint, data = null, method = null) {
  const requestMethod = method || (data ? "POST" : "GET");

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: requestMethod,
    headers: {
      "Content-Type": "application/json",
    },
    ...(data !== null && { body: JSON.stringify(data) }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.detail || "Something went wrong. Please try again."
    );
  }

  return result;
}
