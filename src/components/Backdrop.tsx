export function Backdrop({
  src = `${import.meta.env.BASE_URL}brand/background.svg`,
}: {
  src?: string;
}) {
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
