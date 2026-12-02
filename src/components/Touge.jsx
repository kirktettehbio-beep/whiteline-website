// Beat 4: 3D night run down the pass; the car changes every sector.
const A = import.meta.env.BASE_URL;

export default function Touge() {
  return (
<section className="touge" id="touge" aria-labelledby="tgh">
  <div className="touge-sticky">
    <img className="fallback touge-fb" src={A + "assets/shirts/m3-f80.webp"} alt="" />
    <div className="tg-intro over" id="tgIntro"><p className="cap">峠 · Downhill · Night run</p><h2 id="tgh">The <b>touge</b> <span>run.</span></h2><p className="sub">Scroll to drop down the pass. Three sectors, three cars, one white line.</p></div>
    <div className="hud over" id="hud" aria-live="polite">
      <div className="hud-tl"><span className="cap">白い線 pass · downhill</span><div className="sectors" id="sectors"><i></i><i></i><i></i></div><span className="cap" id="sectorLbl">Sector 01 / 03</span></div>
      <svg className="minimap" id="minimap" viewBox="0 0 160 130" aria-hidden="true"><path id="mmPath" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="2" /><path id="mmDone" fill="none" stroke="#ffdb43" strokeWidth="2.4" /><circle id="mmDot" r="4" fill="#ffdb43" /></svg>
      <div className="carcard" id="carCard">
        <span className="cap" id="ccSector">Sector 01</span>
        <span className="jp" id="ccJp">疾風</span>
        <div className="pbar sm"><span className="nm" id="ccName">GR YARIS</span></div>
        <p id="ccEngine">G16E-GTS · 1.6L turbo three</p>
        <a className="btn sm" id="ccLink" href="#custom"><span className="lbl"><span id="ccLinkT">Want it on a tee?</span><span aria-hidden="true" id="ccLinkT2">Want it on a tee?</span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6.5 17.5 17.5 6.5M8.5 6.5h9v9" /></svg></a>
      </div>
      <div className="speedo" aria-hidden="true"><span className="v" id="kmh">000</span><div><span className="cap">km/h · <b id="gear">N</b></span><div className="rev"><i id="rev"></i></div></div></div>
    </div>
    <p className="sector-flash over" id="secFlash" aria-hidden="true"></p>
  </div>
</section>
  );
}
