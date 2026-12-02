// Beat 2: the shirt turns to show the back print.
const A = import.meta.env.BASE_URL;

export default function Turn() {
  return (
<section className="turn" id="turn" aria-labelledby="turnh">
  <div className="turn-sticky">
    <h2 className="over" id="turnh"><span className="g">We don’t just</span><br /><b>Design</b> <span className="g">clothing</span></h2>
    <img className="fallback turn-fb" src={A + "assets/shirts/amg-gtr.webp"} alt="Back of the SHOGUN // AMG GTR tee" />
    <p className="warrior over" id="warrior">The only reason a warrior is alive</p>
    <div className="para over">
      <p>White Line was built from the love of cars, late nights, and the quiet pursuit of perfection. Inspired by Japanese automotive culture and street performance, every piece reflects a mindset. Clean, intentional, and unapologetically driven.</p>
      <a className="btn line" href="#collection"><span className="lbl"><span>Discover more</span><span aria-hidden="true">Discover more</span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6.5 17.5 17.5 6.5M8.5 6.5h9v9" /></svg></a>
    </div>
  </div>
</section>
  );
}
