// Beat 1: the ghost-mannequin tee in front of the giant 白い線.
const A = import.meta.env.BASE_URL;

export default function Hero() {
  return (
<section className="hero" id="hero" aria-labelledby="h1">
  <div className="ghost-jp" aria-hidden="true">白い線</div>
  <h1 className="over" id="h1"><span className="l"><span>Built from passion.</span></span><span className="l l2"><span>driven by culture.</span></span></h1>
  <img className="fallback hero-fb" src={A + "assets/shirts/front.webp"} alt="White Line oversized black tee, front" />
  <div className="hero-copy over">
    <p>White Line is where automotive culture meets design. Inspired by precision, shaped by movement, and made for those who live to drive.</p>
    <a className="btn" href="#collection"><span className="lbl"><span>Explore the line</span><span aria-hidden="true">Explore the line</span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6.5 17.5 17.5 6.5M8.5 6.5h9v9" /></svg></a>
  </div>
  <div className="hero-hint cap over" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.2"><ellipse cx="20" cy="20" rx="17" ry="7" /><path d="M33 15l4 5-6 1" /></svg>Drag the shirt · Scroll to turn it</div>
</section>
  );
}
