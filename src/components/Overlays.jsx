// Full-screen layers: background tint, the WebGL canvas, smoke, flash, cursor and toast.
const A = import.meta.env.BASE_URL;

export default function Overlays() {
  return (
<>
<div id="bg" aria-hidden="true"></div>
<canvas id="gl" aria-hidden="true"></canvas>
<canvas id="smoke" aria-hidden="true"></canvas>
<div className="flash" id="flash" aria-hidden="true"></div>
<div className="cursor" id="cursor" aria-hidden="true"><span>DRAG</span></div>
<div className="toast" id="toast" role="status" aria-live="polite"></div>
</>
  );
}
