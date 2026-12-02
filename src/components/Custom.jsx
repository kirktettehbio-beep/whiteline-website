// Beat 6: the drafting sheet that builds a custom tee as you scroll.
const A = import.meta.env.BASE_URL;

export default function Custom() {
  return (
<section className="build solid" id="custom" aria-labelledby="bh">
  <div className="build-sticky">
    <div className="sheet-frame" aria-hidden="true"><i className="ch tl"></i><i className="ch tr"></i><i className="ch bl"></i><i className="ch br"></i></div>
    <div className="b-left over">
      <p className="mono">[ DWG WL-CUSTOM / 白い線 ]</p>
      <h2 id="bh"><b>Designed</b> <span>by</span> <span>you.</span><br /><b>refined</b> <span>by us.</span></h2>
      <p className="lead">Whether it’s your build, your favorite platform, or a concept you want to bring to life, we turn ideas into wearable design using our signature White Line art style.</p>
      <ol className="bsteps" id="bsteps">
        <li data-s="0"><span className="n">01</span><div><b>Choose your car</b><div className="opts" id="optCar"></div></div></li>
        <li data-s="1"><span className="n">02</span><div><b>Pick your colorway</b><div className="opts" id="optCw"><button data-v="black" aria-pressed="true">☾ Black</button><button data-v="white" aria-pressed="false" hidden>☀ White</button></div></div></li>
        <li data-s="2"><span className="n">03</span><div><b>Select size &amp; fit</b><div className="opts" id="optSize"></div></div></li>
        <li data-s="3"><span className="n">04</span><div><b>Designed with our signature style</b><div className="opts"><a className="btn sm" id="bSend" href="mailto:whitepath.20@gmail.com"><span className="lbl"><span>Send this build</span><span aria-hidden="true">Send this build</span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6.5 17.5 17.5 6.5M8.5 6.5h9v9" /></svg></a></div></div></li>
      </ol>
    </div>
    <div className="b-draw" aria-hidden="true"><svg id="draw" viewBox="-20 300 916 980"></svg></div>
    <div className="b-right over">
      <table className="titleblock" aria-label="Build sheet"><tbody>
        <tr><th>Drawing</th><td>WL-CUSTOM-001</td></tr>
        <tr><th>Car</th><td id="tbCar">GR Yaris</td></tr>
        <tr><th>Colourway</th><td id="tbCw">Black</td></tr>
        <tr><th>Size</th><td id="tbSize">L · Oversized</td></tr>
        <tr><th>Print</th><td>Full back · Front mark</td></tr>
        <tr><th>Scale</th><td>1:6 · Illustrative</td></tr>
        <tr><th>Drawn by</th><td>White Line 白い線</td></tr>
      </tbody></table>
      <div className="typed" id="typed" aria-live="polite"><span id="typedT"></span><i className="caret"></i></div>
      <p className="note">Measurements shown are illustrative. Real sizing is confirmed when you order.</p>
    </div>
  </div>
</section>
  );
}
