// Once-per-session loader.
const A = import.meta.env.BASE_URL;

export default function Loader() {
  return (
<div className="loader" id="loader" aria-hidden="true"><div className="loader-in"><img src={A + "assets/brand/mark-white.png"} alt="" /><div className="num" id="lnum">000</div><div className="bar"><i id="lbar"></i></div><p className="cap">Warming the tyres</p></div></div>
  );
}
