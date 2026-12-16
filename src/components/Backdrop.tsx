export function Backdrop({ src = '/brand/background.svg' }: { src?: string }) {
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      decoding="async"
      className="dr-backdrop"
    />
  );
}
