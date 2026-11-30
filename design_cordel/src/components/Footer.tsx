import RollingText from "./typography/RollingText";

const EXPLORE_LINKS = [
  { href: "#/home", label: "Início", hover: "A ilha" },
  { href: "#/feed", label: "Feed & mapa", hover: "Ver rolês" },
  { href: "#/minha-agenda", label: "Minha agenda", hover: "Seus salvos" },
  { href: "#/organizador", label: "Enviar rolê", hover: "Publicar" },
];

const ACCOUNT_LINKS = [
  { href: "#/login", label: "Entrar / cadastrar", hover: "Sua conta" },
  { href: "#/perfil", label: "Perfil & alertas", hover: "Preferências" },
  { href: "#/feed", label: "Mapa interativo", hover: "Abrir mapa" },
  { href: "#/creditos", label: "Créditos das fotos", hover: "Autores" },
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <p className="footer-brand">IlhaRolê</p>
            <p className="footer-tagline">
              Agenda cultural e mapa de rolês de São Luís do Maranhão. Projeto
              da equipe UFMA · Desenvolvimento Web.
            </p>
          </div>

          <div>
            <p className="footer-title">Explorar</p>
            <div className="footer-links">
              {EXPLORE_LINKS.map((link) => (
                <a className="footer-link" href={link.href} key={link.label}>
                  <RollingText hover={link.hover}>{link.label}</RollingText>
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="footer-title">Conta e acesso</p>
            <div className="footer-links">
              {ACCOUNT_LINKS.map((link) => (
                <a className="footer-link" href={link.href} key={link.label}>
                  <RollingText hover={link.hover}>{link.label}</RollingText>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 IlhaRolê · São Luís, MA</span>
          <span>
            Emanuel Lopes Silva · José Nunes de Sousa Neto · Josuel Pinheiro
            Barros Junior · Leonidas Ferreira da Silva Serra · Marcos Vinicius
            Jansem Oliveira · Thales Aymar Fortes de Souza
          </span>
          <span>IlhaRolê · São Luís, 2026</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
