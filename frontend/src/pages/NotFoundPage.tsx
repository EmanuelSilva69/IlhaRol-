interface NotFoundPageProps {
  pathname: string;
}

/**
 * Tela 404 explícita para caminhos desconhecidos, preservando a linguagem
 * editorial do site e oferecendo atalhos de retorno.
 */
export function NotFoundPage({ pathname }: NotFoundPageProps) {
  return (
    <div className="event-missing" role="alert">
      <p className="event-missing__eyebrow">Erro 404 · Rota não encontrada</p>
      <h1 className="event-missing__title">Ops! Esse caminho não existe na ilha</h1>
      <p className="event-missing__text">
        Não encontramos nenhuma página em <code>{pathname}</code>. Confira o
        endereço ou volte para explorar a programação cultural de São Luís.
      </p>
      <div className="event-missing__actions">
        <a href="/feed" className="event-action event-action--primary">
          Explorar o feed
        </a>
        <a href="/home" className="event-action">
          Voltar ao início
        </a>
      </div>
    </div>
  );
}

export default NotFoundPage;
