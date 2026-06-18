const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export type Email = {
  id: string;
  subject: string;
  fromEmail: string;
  classification: string;
  isImportant: boolean;
  receivedAt: string;
};

export type Job = {
  id: string;
  title: string;
  location?: string | null;
  fitScore?: number | null;
  scoreReason?: string | null;
  company?: { name: string } | null;
  skills: { id: string; name: string }[];
};

export type Application = {
  id: string;
  status: string;
  job?: Job | null;
  company?: { name: string } | null;
};

export type AgentAction = {
  id: string;
  type: string;
  status: string;
  title: string;
  description?: string | null;
};

export type Notification = {
  id: string;
  type: string;
  title: string;
  body?: string | null;
  createdAt: string;
};

export async function fetchApi<T>(path: string): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, {
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${path}`);
  }

  return response.json() as Promise<T>;
}

export async function postApi<T>(path: string): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, {
    method: "POST",
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${path}`);
  }

  return response.json() as Promise<T>;
}
