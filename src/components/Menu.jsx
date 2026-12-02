// Full-screen menu: ink circle from the burger, cherry blossoms on the wind.
const A = import.meta.env.BASE_URL;

export default function Menu() {
  return (
<div className="menu" id="menu" role="dialog" aria-modal="true" aria-label="Site menu" hidden>
  <canvas id="menuSakura" aria-hidden="true"></canvas>
  <div className="msun" aria-hidden="true"></div>
  <div className="mghost" aria-hidden="true">白い線</div>
  <nav aria-label="Menu"><ol>
    <li><a className="ml" href="#collection"><span className="mn">一</span><span className="mt">Collection</span><span className="mj">品</span></a></li>
    <li><a className="ml" href="#touge"><span className="mn">二</span><span className="mt">Touge</span><span className="mj">峠</span></a></li>
    <li><a className="ml" href="#drops"><span className="mn">三</span><span className="mt">All drops</span><span className="mj">全品</span></a></li>
    <li><a className="ml" href="#custom"><span className="mn">四</span><span className="mt">Custom</span><span className="mj">注文</span></a></li>
    <li><a className="ml" href="#contact"><span className="mn">五</span><span className="mt">Contact</span><span className="mj">連絡</span></a></li>
  </ol></nav>
  <div className="mfoot">
    <a href="mailto:whitepath.20@gmail.com">whitepath.20@gmail.com</a>
    <a href="https://www.instagram.com/white_line.30/">Instagram ↗</a>
    <a href="https://www.tiktok.com/@whiteline.30">TikTok ↗</a>
    <span>Accra <b id="mclock">--:--</b> GMT</span>
  </div>
</div>
  );
}
