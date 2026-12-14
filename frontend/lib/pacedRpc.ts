import "server-only";
import { createPublicClient, http } from "viem";
import { sepolia } from "viem/chains";
import { rpcUrl } from "./serverRpc";

const BUDGET = 280;
const WINDOW_MS = 1000;

export class ChainRpcError extends Error {
  constructor(readonly kind: "rate" | "range" | "other") {
    super(
      kind === "rate"
        ? "Sepolia is rate limited."
        : kind === "range"
          ? "Log range was rejected."
          : "Sepolia request failed.",
    );
    this.name = "ChainRpcError";
  }
}

let client: ReturnType<typeof createPublicClient> | undefined;
let tail: Promise<void> = Promise.resolve();
let windowStart = 0;
let spent = 0;

function rpc() {
  if (!client) {
    client = createPublicClient({
      chain: sepolia,
      transport: http(rpcUrl(), { retryCount: 0, timeout: 20_000 }),
    });
  }
  return client;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function textOf(error: unknown) {
  const bits: string[] = [];
  const seen = new Set<unknown>();
  let current: unknown = error;
  for (let depth = 0; depth < 8 && current && typeof current === "object" && !seen.has(current); depth++) {
    seen.add(current);
    const record = current as Record<string, unknown>;
    for (const key of ["status", "code", "shortMessage", "details", "message"]) {
      const value = record[key];
      if (typeof value === "string" || typeof value === "number") bits.push(String(value));
    }
    current = record.cause;
  }
  return bits.join(" ");
}

function kindOf(error: unknown): ChainRpcError["kind"] {
  if (error instanceof ChainRpcError) return error.kind;
  const text = textOf(error);
  if (/block range|smaller block|10 block|max block|response size|too many results|query returned more/i.test(text))
    return "range";
  if (/\b429\b|compute units per second|rate limit|too many request/i.test(text)) return "rate";
  return "other";
}

async function take(cost: number) {
  const now = Date.now();
  if (windowStart === 0 || now - windowStart >= WINDOW_MS) {
    windowStart = now;
    spent = 0;
  }
  if (spent + cost <= BUDGET) {
    spent += cost;
    return;
  }
  await sleep(windowStart + WINDOW_MS - now + 30);
  windowStart = Date.now();
  spent = cost;
}

async function attempt<T>(cost: number, run: () => Promise<T>) {
  let delay = 400;
  for (let tryNumber = 0; tryNumber < 6; tryNumber++) {
    await take(cost);
    try {
      return await run();
    } catch (error) {
      const kind = kindOf(error);
      if (kind === "range") throw new ChainRpcError("range");
      const again = kind === "rate" ? tryNumber < 5 : tryNumber < 2;
      if (!again) throw new ChainRpcError(kind);
      await sleep(delay + Math.floor(Math.random() * 200));
      delay = Math.min(delay * 2, 4_000);
      windowStart = Date.now();
      spent = BUDGET;
    }
  }
  throw new ChainRpcError("other");
}

export function pace<T>(cost: number, run: () => Promise<T>) {
  const job = tail.then(() => attempt(cost, run));
  tail = job.then(
    () => undefined,
    () => undefined,
  );
  return job;
}

export function rpcClient() {
  return rpc();
}

const store = new Map<string, { exp: number; value: unknown }>();
const flights = new Map<string, Promise<unknown>>();

export function remember<T>(
  key: string,
  ttlMs: number | ((value: T) => number),
  load: () => Promise<T>,
) {
  const hit = store.get(key);
  if (hit && hit.exp > Date.now()) return Promise.resolve(hit.value as T);
  const pending = flights.get(key);
  if (pending) return pending as Promise<T>;
  let settle!: (value: T) => void;
  let fail!: (error: unknown) => void;
  const job = new Promise<T>((resolve, reject) => {
    settle = resolve;
    fail = reject;
  });
  flights.set(key, job);
  Promise.resolve()
    .then(load)
    .then(
      (value) => {
        const ttl = typeof ttlMs === "function" ? ttlMs(value) : ttlMs;
        if (ttl > 0) store.set(key, { exp: Date.now() + ttl, value });
        flights.delete(key);
        settle(value);
      },
      (error) => {
        flights.delete(key);
        fail(error);
      },
    );
  return job;
}
