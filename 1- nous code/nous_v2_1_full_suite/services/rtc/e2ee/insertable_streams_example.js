// Demo-only: E2EE using Insertable Streams (Chrome/Firefox variants).
// Refs:
// - https://webrtchacks.com/true-end-to-end-encryption-with-webrtc-insertable-streams/
// - https://webrtc.github.io/samples/src/content/insertable-streams/endtoend-encryption/
export async function applyE2EEToSender(sender, keyBytes){
  if (!('RTCRtpScriptTransform' in window)) {
    console.warn('Insertable Streams not supported on this browser.');
    return;
  }
  const transform = new RTCRtpScriptTransform(
    new Worker(new URL('./worker-e2ee.js', import.meta.url), { type: 'module' }),
    { operation: 'encrypt', key: keyBytes }
  );
  sender.transform = transform;
}
// worker-e2ee.js should implement encode/decode transforms with a real cipher (e.g., AES-GCM).
