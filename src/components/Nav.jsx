// Top navigation with the brush-stroke burger.
const A = import.meta.env.BASE_URL;

export default function Nav() {
  return (
<header className="nav" id="nav">
  <a className="logo" href="#top" aria-label="White Line home"><img className="b" src={A + "assets/brand/wordmark-black.png"} alt="" /><img className="w" src={A + "assets/brand/wordmark-white.png"} alt="" /></a>
  <nav aria-label="Main"><ul><li><a href="#collection">Collection</a></li><li><a href="#touge">Touge</a></li><li><a href="#custom">Custom</a></li><li><a href="#contact">Contact us</a></li></ul></nav>
  <div className="right">
    <a className="cart" href="#drops" aria-label="Shop all drops"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 2h1.7c1.06 0 1.9.91 1.81 1.96l-.83 9.96A2.79 2.79 0 0 0 7.46 17h10.65c1.44 0 2.7-1.18 2.81-2.61l.54-7.5c.12-1.66-1.14-3.01-2.81-3.01H5.75M16.25 22a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5ZM8.25 22a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5ZM9 8h12" /></svg><b></b></a>
    <button className="burger" id="burger" aria-expanded="false" aria-controls="menu" aria-label="Open menu"><span className="disc" aria-hidden="true"></span><svg viewBox="0 0 40 40" aria-hidden="true"><path className="s1" d="M11 12.6 Q20 11 28.5 12.2" /><path className="s2" d="M15 20.2 Q20 19.2 25 19.8" /><path className="s3" d="M7.5 27.8 Q20 26 32.5 27.4" /></svg></button>
    <a className="btn" href="#drops"><span className="lbl"><span>Visit shop</span><span aria-hidden="true">Visit shop</span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6.5 17.5 17.5 6.5M8.5 6.5h9v9" /></svg></a>
  </div>
</header>
  );
}
