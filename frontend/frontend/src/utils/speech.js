// Bangla text-to-speech
export function speakBangla(text) {
  if (!text.trim()) return;
  if (!("speechSynthesis" in window)) {
    alert("এই ব্রাউজারে text-to-speech নেই। Chrome বা Edge ব্যবহার করুন।");
    return;
  }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "bn-BD";
  const voice = window.speechSynthesis
    .getVoices()
    .find((v) => v.lang.toLowerCase().startsWith("bn"));
  if (voice) u.voice = voice;
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}