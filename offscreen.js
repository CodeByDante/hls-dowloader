import { I as IndexedDBFS } from "./indexedb-fs-C0-MtW-e.js";
chrome.runtime.onMessage.addListener(
  (message, _sender, sendResponse) => {
    if (message?.target !== "offscreen") {
      return;
    }
    if (message.type === "create-object-url") {
      void handleCreateObjectUrl(message).then((response) => sendResponse(response)).catch(
        (error) => sendResponse({
          ok: false,
          message: error?.message || "Failed to create object URL"
        })
      );
      return true;
    }
  }
);
async function handleCreateObjectUrl(message) {
  if (!message.bucketId) {
    return { ok: false, message: "Missing bucketId" };
  }
  let bucket = await IndexedDBFS.getBucket(message.bucketId);
  if (!bucket) {
    if (typeof message.videoLength === "number" && typeof message.audioLength === "number") {
      await IndexedDBFS.createBucket(
        message.bucketId,
        message.videoLength,
        message.audioLength
      );
      bucket = await IndexedDBFS.getBucket(message.bucketId);
    }
  }
  if (!bucket) {
    return { ok: false, message: `Bucket ${message.bucketId} not found` };
  }
  const url = await bucket.getLink((progress, status) => {
    if (!message.requestId) {
      return;
    }
    void chrome.runtime.sendMessage({
      target: "background",
      type: "offscreen-progress",
      requestId: message.requestId,
      progress,
      message: status
    });
  });
  return { ok: true, url };
}
//# sourceMappingURL=offscreen.js.map
