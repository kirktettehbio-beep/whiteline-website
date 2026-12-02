// Beat 3: trending builds, one walking tee with glitch swaps.
const A = import.meta.env.BASE_URL;

export default function Collection() {
  return (
<section className="coll dark" id="collection" aria-labelledby="collh">
  <div className="coll-sticky">
    <div className="ghost-jp" id="collJp" aria-hidden="true">将軍</div>
    <div className="coll-head over"><h2 id="collh">Trending <span>product</span></h2></div>
    <img className="fallback coll-fb" id="collFallback" src={A + "assets/shirts/amg-gtr.webp"} alt="" />
    <div className="info over">
      <div className="idx"><b id="cIdx">01</b> / 06</div>
      <span className="tagprice" id="cPrice">GHS 350</span>
      <div className="pbar" id="cBar"><span className="nm" id="cName">SHOGUN // AMG GTR</span>
        <span className="cw" role="group" aria-label="Colourway"><button data-cw="black" aria-pressed="true" title="Black">☾</button><button data-cw="white" aria-pressed="false" title="White" hidden>☀</button></span></div>
      <p className="tag" id="cTag">Built to command chaos.</p>
      <div className="row">
        <button className="btn" id="cView"><span className="lbl"><span>View in 3D</span><span aria-hidden="true">View in 3D</span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6.5 17.5 17.5 6.5M8.5 6.5h9v9" /></svg></button>
        <a className="btn line" href="#drops"><span className="lbl"><span>All drops</span><span aria-hidden="true">All drops</span></span></a>
      </div>
    </div>
    <ul className="list over" id="collList" aria-label="Featured builds"></ul>
    <div className="coll-progress over" id="collProg" aria-hidden="true"></div>
  </div>
</section>
  );
}
