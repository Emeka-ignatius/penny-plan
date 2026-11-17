/** The survey draws its own page; this keeps the dark backdrop up while it loads, so nothing flashes white. */
export default function Loading() {
  return <div aria-busy="true" aria-label="Loading" className="min-h-dvh" />;
}
