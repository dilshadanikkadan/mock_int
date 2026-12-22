let activeAudio: HTMLAudioElement | null = null

export async function playAudioUrl(url: string) {
  stopAudio()
  activeAudio = new Audio(url)
  await activeAudio.play()
}

export async function playFiller() {
  stopAudio()
  activeAudio = new Audio('/filler-silence.mp3')
  activeAudio.loop = true
  try {
    await activeAudio.play()
  } catch {
    // filler is optional
  }
}

export function stopAudio() {
  if (activeAudio) {
    activeAudio.pause()
    activeAudio = null
  }
}