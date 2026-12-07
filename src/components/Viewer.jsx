// The full-screen 3D viewer for one design.
const A = import.meta.env.BASE_URL;

export default function Viewer() {
  return (
<>
<div className="vback" id="vBack" aria-hidden="true"><div className="viewer-bg"></div><div className="ghost-jp" id="vGhost"></div></div>
<div className="viewer dark" id="viewer" role="dialog" aria-modal="true" aria-labelledby="vName" hidden>
  <p className="viewer-hint cap">Drag to rotate · Scroll to zoom</p>
  <img className="fallback" id="vFallback" alt="" />
  <div className="art"><img id="vArt" alt="" /></div>
  <div className="views" role="group" aria-label="View"><button data-v="front" aria-pressed="false">Front</button><button data-v="back" aria-pressed="true">Back</button><button data-v="walk" aria-pressed="false">Spin</button><button data-v="art" aria-pressed="false">Artwork</button></div>
  <button className="viewer-close" id="vClose" aria-label="Close viewer">×</button>
  <div className="viewer-panel">
    <span className="cap" id="vNo" style={{color:'#9a9a9a'}}>No. 01 / 18</span>
    <span className="jp" id="vJp"></span>
    <span className="tagprice">GHS 350</span>
    <div className="pbar" id="vBar"><span className="nm" id="vName"></span><span className="cw" role="group" aria-label="Colourway"><button data-cw="black" aria-pressed="true" title="Black">☾</button><button data-cw="white" aria-pressed="false" title="White" hidden>☀</button></span></div>
    <p className="tag" id="vTag"></p>
    <dl className="spec"><div><dt>Front</dt><dd>白い線 chest mark</dd></div><div><dt>Back</dt><dd>Full back print</dd></div><div><dt>Colourways</dt><dd id="vCws">Black ☾</dd></div><div><dt>Fit</dt><dd>Oversized, drop shoulder</dd></div></dl>
    <div className="vsize"><div className="vsize-h"><span className="cap">Size</span><span className="cap" id="vSizeNote" aria-live="polite"></span></div><div className="sizes" id="vSizes" role="group" aria-label="Size"></div></div>
    <div className="viewer-nav">
      <button className="btn" id="vOrder" type="button"><span className="lbl"><span>Add to bag</span><span aria-hidden="true">Add to bag</span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14" /></svg></button>
      <button className="btn line" id="vPrev" aria-label="Previous">←</button><button className="btn line" id="vNext" aria-label="Next">→</button>
    </div>
    <p className="contact-strip">Checkout sends your order to us on WhatsApp · +233 57 090 0062</p>
  </div>
</div>
</>
  );
}
