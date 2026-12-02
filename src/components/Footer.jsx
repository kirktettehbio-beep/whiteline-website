// Contact, newsletter, brush-drawn logo and model credits.
const A = import.meta.env.BASE_URL;

export default function Footer() {
  return (
<footer className="foot dark solid" id="contact">
  <canvas id="footSakura" aria-hidden="true"></canvas>
  <div className="ghost-jp" aria-hidden="true">白い線</div>
  <div className="foot-top over">
    <div><p className="cap">Contact us</p><a className="mail" href="mailto:whitepath.20@gmail.com">whitepath.20@gmail.com</a><p className="phones">+233 20 248 9034 · +233 57 090 0062</p></div>
    <div className="pills" aria-label="Socials"><a href="https://www.instagram.com/white_line.30/">Instagram @white_line.30</a><a href="https://www.tiktok.com/@whiteline.30">TikTok @whiteline.30</a></div>
  </div>
  <div className="foot-mid over">
    <p className="big l">Built from passion.</p>
    <div>
      <div className="news">
        <h3>Built for the few who understand the culture.</h3>
        <p>New collections, limited runs, and midnight updates.</p>
        <form id="news" noValidate><label className="sr" htmlFor="em">Email</label><input id="em" type="email" placeholder="Enter your email here" autoComplete="email" /><button type="submit">Subscribe</button></form>
        <div className="msg" id="nmsg" role="status" aria-live="polite"></div>
      </div>
      <p className="big r">driven by culture.</p>
    </div>
  </div>
  <div className="foot-logo over"><canvas id="brushLogo" role="img" aria-label="White Line 白い線"></canvas></div>
  <div className="foot-bottom over"><span>© White Line 白い線</span><span>Where automotive culture meets design</span></div>
  <p className="credits over">Touge car models: <a href="https://sketchfab.com/3d-models/2020-toyota-gr-yaris-44cb958908b94aa5aad0d856994f35a3" target="_blank" rel="noopener">“2020 Toyota GR Yaris”</a> by DisneyCars and <a href="https://sketchfab.com/3d-models/bmw-m3-g80-e7d8be35e2f34b7f84e0543fff7fda27" target="_blank" rel="noopener">“BMW M3 (G80)”</a> by Cherk, licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, recoloured and optimised. <a href="https://sketchfab.com/3d-models/2016-bmw-m3-f80-eeab79cfc4334f6594b458a57e450a0a" target="_blank" rel="noopener">“2016 BMW M3 (F80)”</a> by ActsOfDoge. Not affiliated with Toyota or BMW.</p>
</footer>
  );
}
