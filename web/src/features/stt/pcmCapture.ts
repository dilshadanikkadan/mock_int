import { encodePcmPacket } from './pcmPacket'

export type PcmCapture = {
  stop: () => void
}

export async function startPcmCapture(
  onPacket: (packet: ArrayBuffer) => void,
): Promise<PcmCapture> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const ctx = new AudioContext()
  await ctx.resume()

  const source = ctx.createMediaStreamSource(stream)
  const processor = ctx.createScriptProcessor(4096, 1, 1)

  processor.onaudioprocess = (event) => {
    const input = event.inputBuffer.getChannelData(0)
    onPacket(encodePcmPacket(new Float32Array(input), ctx.sampleRate))
  }

  source.connect(processor)
  processor.connect(ctx.destination)

  return {
    stop: () => {
      processor.disconnect()
      source.disconnect()
      stream.getTracks().forEach((t) => t.stop())
      void ctx.close()
    },
  }
}