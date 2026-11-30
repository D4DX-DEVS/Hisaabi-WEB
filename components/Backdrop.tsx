/** Soft mosque silhouette at the top right and hills along the bottom, behind every page. */
export default function Backdrop() {
  return (
    <>
      <svg className="home-mosque" viewBox="0 0 320 260" aria-hidden>
        <path d="M40 260V92l6-22 6 22v168zM268 260V92l6-22 6 22v168z" />
        <path d="M70 260V170h180v90z M98 170c0-46 28-72 62-88 34 16 62 42 62 88z" />
        <path d="M160 82v-22" strokeWidth="3" stroke="currentColor" />
        <circle cx="160" cy="56" r="5" />
        <path d="M0 260v-46c0-16 12-28 24-36 12 8 24 20 24 36v46zM272 260v-46c0-16 12-28 24-36 12 8 24 20 24 36v46z" />
        <g className="home-mosque-win"><path d="M96 260v-48a14 14 0 0 1 28 0v48zM146 260v-56a14 14 0 0 1 28 0v56zM196 260v-48a14 14 0 0 1 28 0v48z" /></g>
      </svg>
      <svg className="home-waves" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden>
        <path d="M0 120C240 60 420 170 720 120s520-90 720-30v130H0z" />
        <path d="M0 170c260-60 520 40 760-10s460-50 680 0v60H0z" />
      </svg>
    </>
  );
}
