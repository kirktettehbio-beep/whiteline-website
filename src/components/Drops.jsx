// Beat 5: every design, filterable.
const A = import.meta.env.BASE_URL;

export default function Drops() {
  return (
<section className="drops dark solid" id="drops" aria-labelledby="dropsh">
  <div className="ghost-jp" aria-hidden="true">白い線</div>
  <div className="over">
    <div className="drops-head"><h2 id="dropsh">All <span>drops</span></h2><div className="chips" id="chips" role="group" aria-label="Filter drops"></div></div>
    <div className="grid" id="grid"></div>
  </div>
</section>
  );
}
