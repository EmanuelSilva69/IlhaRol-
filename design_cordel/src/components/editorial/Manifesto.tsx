import ScrollRevealText from "../typography/ScrollRevealText";
import Reveal from "./Reveal";

const PHRASE = "Mais do que uma agenda, o pulso de São Luís.";
const HIGHLIGHT = "pulso de São Luís";

export function Manifesto() {
  return (
    <section className="manifesto" aria-labelledby="manifesto-title">
      <Reveal className="container">
        <p className="eyebrow">03 · Manifesto</p>

        <ScrollRevealText
          id="manifesto-title"
          className="manifesto-text"
          text={PHRASE}
          highlight={HIGHLIGHT}
        />

        <p className="manifesto-sub">
          Descobrir São Luís é ir além do cartão-postal: é entrar no casarão,
          sentar na roda, ouvir quem faz e dividir a rua com quem vive a cidade
          todos os dias.
        </p>
      </Reveal>
    </section>
  );
}

export default Manifesto;
