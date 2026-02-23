"use client";

let cachedIdentityPromise: Promise<string> | null = null;

const withTimeout = async <T>(promise: Promise<T>, timeoutMs: number): Promise<T> => {
  return new Promise<T>((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("timeout")), timeoutMs);
    promise
      .then((value) => {
        clearTimeout(timeout);
        resolve(value);
      })
      .catch((err) => {
        clearTimeout(timeout);
        reject(err);
      });
  });
};

const fetchIp = async (): Promise<string> => {
  const providers = [
    "https://api64.ipify.org?format=json",
    "https://api.ipify.org?format=json",
  ];

  for (const url of providers) {
    try {
      const response = await withTimeout(fetch(url, { cache: "no-store" }), 2500);
      if (!response.ok) continue;
      const data = (await response.json()) as { ip?: string };
      if (data?.ip && typeof data.ip === "string") return data.ip;
    } catch {
      // try next provider
    }
  }

  return "unknown";
};

export const getClientIdentityKey = async (): Promise<string> => {
  if (!cachedIdentityPromise) {
    cachedIdentityPromise = fetchIp().then((ip) => `ip:${ip}`);
  }
  return cachedIdentityPromise;
};

