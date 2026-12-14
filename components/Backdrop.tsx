/** Mosque skyline picture at the top right and a wave ribbon along the bottom, behind every page. */
export default function Backdrop() {
  return (
    <>
      <div className="home-glow" aria-hidden />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="home-mosque" src="/img/skyline.webp" alt="" aria-hidden />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="home-waves" src="/img/wave.webp" alt="" aria-hidden />
    </>
  );
}
