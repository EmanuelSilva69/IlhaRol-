interface GuestProfilePageProps {
  onDemoLogin: () => void;
}

/**
 * Porta de entrada do perfil quando não há sessão. Nada de dados fixos ou
 * e-mail de exemplo na tela: apenas o convite para entrar ou testar a conta
 * de demonstração.
 */
export function GuestProfilePage({ onDemoLogin }: GuestProfilePageProps) {
  return (
    <section className="guest-profile" aria-labelledby="guest-profile-title">
      <p className="eyebrow">Sua conta</p>
      <h1 id="guest-profile-title">Seu perfil na ilha</h1>
      <p className="guest-profile__lede">
        Entre para salvar os rolês que você quer viver, acompanhar mudanças de
        última hora e avaliar os eventos de que participou.
      </p>

      <div className="guest-profile__actions">
        <a className="btn-primary" href="#/login">
          Entrar ou criar conta <span aria-hidden="true">↗</span>
        </a>
        <button type="button" className="btn-line" onClick={onDemoLogin}>
          Entrar com conta de demonstração
        </button>
      </div>

      <p className="guest-profile__note">
        A conta de demonstração usa dados locais neste navegador. Você pode
        sair quando quiser.
      </p>
    </section>
  );
}

export default GuestProfilePage;
