import { useEffect } from 'react';
import Overlays from './components/Overlays.jsx';
import Loader from './components/Loader.jsx';
import Nav from './components/Nav.jsx';
import Menu from './components/Menu.jsx';
import Hero from './components/Hero.jsx';
import Turn from './components/Turn.jsx';
import Collection from './components/Collection.jsx';
import Touge from './components/Touge.jsx';
import Drops from './components/Drops.jsx';
import Custom from './components/Custom.jsx';
import Footer from './components/Footer.jsx';
import Viewer from './components/Viewer.jsx';
import { initSite } from './engine/app.js';

// The page is six scroll "beats". React lays out the markup; the engine in
// src/engine takes over once it is mounted (WebGL shirt, touge, scroll story).
export default function App() {
  useEffect(() => { initSite(); }, []);
  return (
    <>
      <Overlays />
      <Loader />
      <Nav />
      <Menu />
      <main id="top">
        <Hero />
        <Turn />
        <Collection />
        <Touge />
        <Drops />
        <Custom />
      </main>
      <Footer />
      <Viewer />
    </>
  );
}
