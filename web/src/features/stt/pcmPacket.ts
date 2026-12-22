const MAGIC = new Uint8Array([0x66, 0x33, 0x32, 0x00]) // f32\0

/** Encode mono float32 PCM with sample rate for backend chunked STT. */
export function encodePcmPacket(samples: Float32Array, sampleRate: number): ArrayBuffer {
  const header = new ArrayBuffer(8)
  new Uint8Array(header, 0, 4).set(MAGIC)
  new DataView(header).setInt32(4, sampleRate, true)
  const body = samples.buffer.slice(
    samples.byteOffset,
    samples.byteOffset + samples.byteLength,
  )
  const out = new Uint8Array(8 + body.byteLength)
  out.set(new Uint8Array(header), 0)
  out.set(new Uint8Array(body), 8)
  return out.buffer
}