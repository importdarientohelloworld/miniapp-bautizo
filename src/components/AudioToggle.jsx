import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

const AUDIO_SRC = '/audio/bg.mp3';

export function AudioToggle() {
  const [available, setAvailable] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    async function checkAudioAvailability() {
      try {
        const res = await fetch(AUDIO_SRC, { method: 'HEAD' });
        if (cancelled) return;
        const contentType = (res.headers.get('content-type') || '').toLowerCase();
        // Vite devuelve 200 text/html para rutas faltantes; exigimos content-type de audio
        if (res.ok && contentType.includes('audio')) {
          setAvailable(true);
        }
      } catch {
        // Sin audio o sin red: ocultar el control sin errores
      }
    }

    checkAudioAvailability();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!available) return null;

  const handleToggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      audio.pause();
      setPlaying(false);
      return;
    }

    try {
      audio.muted = false;
      audio.volume = 0.35;
      await audio.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={AUDIO_SRC}
        loop
        muted
        preload="none"
        onError={() => {
          setPlaying(false);
          setAvailable(false);
        }}
      />
      <button
        type="button"
        onClick={handleToggle}
        aria-label={playing ? 'Silenciar música' : 'Reproducir música suave'}
        title={playing ? 'Silenciar música' : 'Reproducir música'}
        className="fixed right-4 bottom-4 z-40 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[#D8C292] bg-[#FFFFFF]/95 text-[#8F6D2E] shadow-[0_8px_22px_-8px_rgba(143,109,46,0.4)] backdrop-blur-sm transition-all hover:border-[#B8924A] hover:bg-[#FDFBF7] active:scale-95"
      >
        {playing ? (
          <Volume2 className="h-5 w-5" aria-hidden="true" />
        ) : (
          <VolumeX className="h-5 w-5 text-[#6E655A]" aria-hidden="true" />
        )}
      </button>
    </>
  );
}
