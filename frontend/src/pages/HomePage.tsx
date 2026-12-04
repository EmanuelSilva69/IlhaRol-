import ScrollRouteSvg from "../components/svg/ScrollRouteSvg";
import TileDividerSvg from "../components/svg/TileDividerSvg";
import Circuits from "../components/editorial/Circuits";
import FinalPortal from "../components/editorial/FinalPortal";
import GalleryMarquee from "../components/editorial/GalleryMarquee";
import Hero from "../components/editorial/Hero";
import Manifesto from "../components/editorial/Manifesto";
import SceneStrip from "../components/editorial/SceneStrip";
import SignatureRolos from "../components/editorial/SignatureRolos";

const ROUTE_SECTIONS = ["roles", "circuitos", "cena", "galeria", "portal"];

export function HomePage() {
  return (
    <div className="home">
      <ScrollRouteSvg sections={ROUTE_SECTIONS} />
      <Hero />
      <SignatureRolos />
      <Manifesto />
      <TileDividerSvg />
      <Circuits />
      <SceneStrip />
      <GalleryMarquee />
      <FinalPortal />
    </div>
  );
}

export default HomePage;
