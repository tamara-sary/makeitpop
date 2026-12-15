// Browser speech, tuned toward a warm male "Josh"-style voice.
// ElevenLabs Josh is wired later; this is the live-MVP fallback.
export function speak(text: string) {
  try {
    if (!('speechSynthesis' in window)) return
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'en-US'
    u.rate = 0.85
    u.pitch = 1.1
    const voices = speechSynthesis.getVoices()
    const v = voices.find((x) => /male|Josh|Daniel|David|George|Google UK English Male/i.test(x.name))
      || voices.find((x) => x.lang === 'en-GB')
      || voices[0]
    if (v) u.voice = v
    speechSynthesis.speak(u)
  } catch {
    /* audio unavailable */
  }
}
