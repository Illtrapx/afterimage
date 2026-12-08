import "server-only";
import { createPublicClient, http } from "viem";
import { sepolia } from "viem/chains";
import { rpcUrl } from "./serverRpc";
import { gameAddress, abi } from "./game";
export const game = { address: gameAddress, abi } as const;
export function chain() {
  return createPublicClient({
    chain: sepolia,
    transport: http(rpcUrl(), { retryCount: 1 }),
  });
}
export function idFromRoute(value: string) {
  return /^[1-9]\d{0,30}$/.test(value) ? BigInt(value) : undefined;
}
