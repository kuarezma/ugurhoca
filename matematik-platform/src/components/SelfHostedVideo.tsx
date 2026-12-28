type SelfHostedVideoProps = {
  className?: string;
  poster: string | null;
  src: string;
  title: string;
};

export function SelfHostedVideo({
  className = '',
  poster,
  src,
  title,
}: SelfHostedVideoProps) {
  return (
    <video
      aria-label={title}
      className={`aspect-video w-full bg-black object-contain ${className}`}
      controls
      playsInline
      poster={poster ?? undefined}
      preload={poster ? 'none' : 'metadata'}
      src={src}
    >
      <a href={src}>Videoyu aç</a>
    </video>
  );
}
