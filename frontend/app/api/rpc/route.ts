import { rpcUrl } from "../../../lib/serverRpc";
import { gameAddress } from "../../../lib/game";
const allowed = new Set([
  "eth_chainId",
  "eth_blockNumber",
  "eth_getBlockByNumber",
  "eth_getTransactionReceipt",
  "eth_getTransactionByHash",
  "eth_getBalance",
  "eth_call",
  "eth_getCode",
]);
export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > 16000) return new Response(null, { status: 413 });
  try {
    const call = JSON.parse(body);
    if (
      !allowed.has(call.method) ||
      !Array.isArray(call.params ?? []) ||
      (call.method === "eth_call" &&
        call.params?.[0]?.to?.toLowerCase() !== gameAddress.toLowerCase())
    )
      return Response.json({
        jsonrpc: "2.0",
        id: call.id ?? null,
        error: { code: -32601, message: "Unsupported read" },
      });
    const response = await fetch(rpcUrl(), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) return new Response(null, { status: 503 });
    return Response.json(await response.json());
  } catch {
    return new Response(null, { status: 503 });
  }
}
