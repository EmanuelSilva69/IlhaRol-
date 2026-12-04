export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div>
          <p className="footer-title">IlhaRolê — agenda cultural de São Luís</p>
          <p className="footer-note">
            Xilogravura, papel e tinta. Projeto da disciplina Desenvolvimento
            Web, UFMA, para encontrar e divulgar a cultura da ilha.
          </p>
        </div>

        <div className="footer-links">
          <a href="#/feed">Feed & mapa</a>
          <a href="#/minha-agenda">Minha agenda</a>
          <a href="#/organizador">Publicar evento</a>
          <a href="#/perfil">Perfil</a>
        </div>

        <div className="footer-credits">
          <strong>Equipe IlhaRolê (UFMA — Desenvolvimento Web):</strong> Emanuel
          Lopes Silva, José Nunes de Sousa Neto, Josuel Pinheiro Barros Junior,
          Leonidas Ferreira da Silva Serra, Marcos Vinicius Jansem Oliveira e
          Thales Aymar Fortes de Souza.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
