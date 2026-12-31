// Preloaded into a plugin service: answers its API call from MOCK_* instead of the network.
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, options) => {
  if (String(url).startsWith("http://127.0.0.1")) return realFetch(url, options);
  if (process.env.MOCK_URL !== String(url)) return new Response("unexpected URL", { status: 599 });
  return new Response(process.env.MOCK_BODY, { status: Number(process.env.MOCK_STATUS ?? 200) });
};
