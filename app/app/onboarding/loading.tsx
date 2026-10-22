/** The setup screens draw their own page; this keeps the dark backdrop up while they load, so nothing flashes white. */
export default function Loading() {
  return <div aria-busy="true" aria-label="Loading" className="min-h-dvh" />;
}
