import "server-only";
export function rpcUrl() {
  const key = process.env.ALCHEMY_API_KEY;
  if (!key) throw new Error("Configure the server's Alchemy API key.");
  return "https://eth-sepolia.g.alchemy.com/v2/" + encodeURIComponent(key);
}
