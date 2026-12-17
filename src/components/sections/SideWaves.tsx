import { useEffect, useRef } from "react";
import wavesVideo from "@/assets/video-waves-good.mp4";
import wavesAudio from "@/assets/ocean-waves-loop.ogg";

interface SideWavesProps {
  left?: boolean;
}

export function SideWaves({ left = false }: SideWavesProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  // The video stays muted (its own audio cuts off abruptly at the loop point).
  // On the first user interaction, we start the waves audio as a seamless Web Audio loop
  // (<audio loop> leaves a small gap at the loop point).
  useEffect(() => {
    let ctx: AudioContext | undefined;

    const unmuteOnClick = async () => {
      ctx = new AudioContext();
      // Ensure the video is playing in case autoPlay somehow failed
      videoRef.current?.play().catch(() => {});
      window.removeEventListener("mousedown", unmuteOnClick);
      window.removeEventListener("keydown", unmuteOnClick);

      try {
        const source = ctx.createBufferSource();
        source.buffer = await ctx.decodeAudioData(
          await (await fetch(wavesAudio)).arrayBuffer(),
        );
        source.loop = true;
        source.connect(ctx.destination);
        source.start();
      } catch {
        // Background audio is decorative; ignore failures
      }
    };

    window.addEventListener("mousedown", unmuteOnClick);
    window.addEventListener("keydown", unmuteOnClick);

    return () => {
      window.removeEventListener("mousedown", unmuteOnClick);
      window.removeEventListener("keydown", unmuteOnClick);
      ctx?.close().catch(() => {});
    };
  }, []);

  const containerClasses = `fixed bottom-0 translate-y-[30%] md:translate-y-[45%] lg:translate-y-[50%] w-full z-20 pointer-events-none mix-blend-screen transform-gpu ${left ? "left-0 rotate-[170deg] scale-x-[-1]" : "right-0 rotate-190"}`;

  return (
    <div className={containerClasses}>
      {/* Top/bottom fade gradients (along the screen's Y axis) */}
      <div className="absolute inset-0 bg-linear-to-r from-bg via-transparent to-bg z-10" />

      {/* Inward fade gradient (along the screen's X axis) */}
      <div
        className={`absolute inset-0 z-10 bg-linear-to-t from-bg to-transparent`}
      />

      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        className={`w-full h-full object-cover scale-y-[-1]`}
      >
        <source src={wavesVideo} type="video/mp4" />
      </video>
    </div>
  );
}
