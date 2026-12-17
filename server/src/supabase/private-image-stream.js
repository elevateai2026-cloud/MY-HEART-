import { once } from "node:events";

// Read the web stream directly so every body failure is observed by this
// request, without an adapter emitting an unhandled Readable error.
export async function sendPrivateImage(res, open, reference) {
  const upstream = new AbortController();
  const disconnect = () => upstream.abort();
  res.once("close", disconnect);
  let reader;
  try {
    if (res.destroyed) return;
    const object = await open(reference, upstream.signal);
    if (!object.body) throw new Error("Empty storage response");
    reader = object.body.getReader();
    const contentLength = object.headers?.get("content-length");
    if (contentLength && /^\d+$/.test(contentLength) && !object.headers.get("content-encoding")) {
      res.setHeader("Content-Length", contentLength);
    }
    let sent = 0;
    while (!upstream.signal.aborted) {
      const {done, value} = await reader.read();
      if (upstream.signal.aborted) return;
      if (done) {
        if (sent === 0 || (res.hasHeader("Content-Length") && sent !== Number(contentLength))) {
          throw new Error("Incomplete storage response");
        }
        res.end();
        return;
      }
      if (!value.byteLength) continue;
      sent += value.byteLength;
      if (!res.write(value)) await once(res, "drain", {signal:upstream.signal});
    }
  } catch (error) {
    if (upstream.signal.aborted || res.destroyed) return;
    if (!res.headersSent) {
      res.removeHeader("Content-Length");
      res.removeHeader("Content-Type");
      throw error;
    }
    // Partial image bytes cannot be replaced with JSON. Close only this request.
    res.destroy();
  } finally {
    res.off("close", disconnect);
    if (reader) {
      void reader.cancel().catch(() => {});
      reader.releaseLock();
    }
  }
}
