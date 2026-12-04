import { useEffect } from "react";

import ScrollRouteSvg from "../components/svg/ScrollRouteSvg";
import TileDividerSvg from "../components/svg/TileDividerSvg";
import Circuits from "../components/editorial/Circuits";
import FinalPortal from "../components/editorial/FinalPortal";
import GalleryMarquee from "../components/editorial/GalleryMarquee";
import Hero from "../components/editorial/Hero";
import Manifesto from "../components/editorial/Manifesto";
import SceneStrip from "../components/editorial/SceneStrip";
import SignatureRolos from "../components/editorial/SignatureRolos";
import { useRouteLocation } from "../lib/router";

const ROUTE_SECTIONS = ["roles", "circuitos", "cena", "galeria", "portal"];

export function HomePage() {
  const { hash } = useRouteLocation();

  useEffect(() => {
    const id = hash.startsWith("#") ? hash.slice(1) : "";
    if (!id) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [hash]);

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
