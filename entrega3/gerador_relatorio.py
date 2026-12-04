from pathlib import Path
import re

OUT = Path(r"C:\Users\Emanuel\Desktop\iteilharolê\Entrega3")
OUT.mkdir(parents=True, exist_ok=True)

team = [
    "Emanuel Lopes Silva",
    "José Nunes de Sousa Neto",
    "Josuel Pinheiro Barros Junior",
    "Leonidas Ferreira da Silva Serra",
    "Marcos Vinicius Jansem Oliveira",
    "Thales Aymar Fortes de Souza",
]
repo = "https://github.com/EmanuelSilva69/IlhaRol-"

screens = [
    ("01_home.jpg", "Home", "RF03, RF04", "A Home apresenta a proposta editorial e leva ao Feed, ao mapa e à publicação. O hero, o manifesto e os circuitos resumem a cidade e introduzem os RF03 e RF04."),
    ("02_home_galeria.jpg", "Galeria da ilha", "RF03, RNF de identidade visual", "O reel horizontal reúne lugares e cenas de São Luís, com pausa no hover e legendas. Os emblemas vetoriais e o ticker completam a apresentação da cena local."),
    ("25_tema_tinta.jpg", "Tema Tinta", "RNF de identidade visual", "O tema Tinta reaplica os mesmos componentes sobre fundo escuro, com contraste alto e mapa escuro nativo. A preferência fica salva no navegador e a troca ocorre no cabeçalho."),
    ("03_home_mobile.jpg", "Home no mobile", "RNF de responsividade", "Em 390 px, a Home reorganiza hero, texto e imagens em coluna única, sem rolagem horizontal. O menu vira drawer e a leitura continua legível."),
    ("05_feed_filtros_mobile.jpg", "Filtros do Feed no mobile", "RF03", "A barra superior do Feed fica em 52 px, com busca, botão Filtros e alternador Lista/Mapa. O painel aberto reúne bairro, categoria e período."),
    ("26_feed_mobile.jpg", "Feed no mobile", "RF03, RF04", "A lista usa uma coluna, cards com foto 16/10 e ações compactas. O mapa é acessado pelo alternador e mantém os filtros aplicados."),
    ("04_feed.jpg", "Feed e mapa", "RF03, RF04, RF05", "O Feed combina 40 eventos em 20 bairros, filtros e mapa Voyager do CARTO. O seletor de temas troca o basemap; passar o mouse no card destaca o pino correspondente e salvar leva o evento à agenda pessoal."),
    ("06_feed_vazio.jpg", "Feed sem resultados", "RF03", "Quando a busca não encontra eventos, a tela explica o resultado e oferece limpar os filtros. O estado vazio segue o critério de aceite do RF03."),
    ("07_evento.jpg", "Detalhe do evento", "RF04, RF05, RF13, RF14", "A ficha traz foto, organizador, data, local, situação, ações e mapa. Compartilhar e denunciar ficam junto do favorito, com link público e registro de moderação."),
    ("08_evento_avaliacoes.jpg", "Avaliações do evento", "RF06", "O formulário aparece apenas em evento realizado e é bloqueado depois da primeira avaliação. A lista pública mostra autor, nota, comentário e data."),
    ("09_evento_cancelado.jpg", "Evento cancelado", "RF04, RF07", "O evento cancelado mantém a ficha, recebe a marca CANCELADO e não oferece avaliação. O organizador altera o status sem apagar o registro."),
    ("10_evento_denuncia.jpg", "Denúncia de conteúdo", "RF14", "O modal pergunta o que será denunciado, o motivo e a descrição. O conteúdo permanece visível até a análise da moderação e o denunciante não é exposto."),
    ("11_login.jpg", "Login", "RF01a, RF09", "Login e cadastro dividem a tela com a foto e a chamada editorial. O acesso de demonstração entra em um clique e a recuperação de senha fica no próprio formulário."),
    ("12_cadastro.jpg", "Cadastro", "RF01a, RF01b", "O cadastro coleta nome, e-mail, senha, bairro e interesses, com opção de produtor cultural. A conta local já entra autenticada e persiste no navegador."),
    ("29_redefinir_senha.jpg", "Redefinição de senha", "RF09", "A rota /redefinir-senha recebe o token pela query string ou por digitação, valida nova senha e confirmação com no mínimo 8 caracteres e conclui com feedback antes de voltar ao login. O fluxo usa a API quando online e o token local com expiração quando não há rede."),
    ("14_agenda.jpg", "Minha agenda", "RF05, RF10", "A agenda ordena os favoritos por data e mostra miniatura, local e ações. Sem favoritos, exibe o estado vazio previsto no RF10."),
    ("15_organizador.jpg", "Área do organizador", "RF02, RF07", "O organizador publica com capa sugerida ou URL, data futura, local e bairro. A lista permite editar e cancelar apenas os próprios eventos."),
    ("16_perfil_dados.jpg", "Perfil, dados", "RF01b, RF12", "O resumo reúne nome, papel, bairro, bio e totais. Nome, bairro e interesses são editáveis; e-mail e tipo de conta ficam somente leitura."),
    ("17_perfil_agenda.jpg", "Perfil, minha agenda", "RF05, RF10", "A aba repete a lista cronológica de favoritos dentro do perfil, com acesso direto à ficha de cada evento."),
    ("18_perfil_avaliacoes.jpg", "Perfil, avaliações", "RF06", "A conta de demonstração avaliou a Feirinha São Luís. A aba mostra a nota, o comentário e a data, comprovando o histórico de avaliações."),
    ("19_perfil_eventos.jpg", "Perfil, meus eventos", "RF07", "O evento Sarau da Ilha no Reviver foi publicado pela conta demo e aparece em Meus eventos com data, situação e atalho de gestão."),
    ("20_perfil_notificacoes.jpg", "Perfil, notificações", "RF08, RF11, RF12", "A central separa avisos não lidos, permite marcar todos como lidos e editar preferências de novos eventos e alterações."),
    ("21_perfil_denuncias.jpg", "Perfil, denúncias", "RF14", "A aba lista alvo, motivo, descrição e status de moderação. O denunciante não aparece no conteúdo público."),
    ("22_perfil_seguranca.jpg", "Perfil, segurança", "RF01a, RF09", "A troca de senha valida senha atual, nova senha e confirmação. No modo local a conta do navegador é atualizada; no app principal a operação passa pela API."),
    ("23_creditos.jpg", "Créditos das fotos", "RNF de licenciamento", "Os créditos listam as 34 fotos com local, autor, licença e link para o Wikimedia Commons. As imagens são locais e o crédito acompanha cada arquivo."),
    ("24_perfil_convidado.jpg", "Perfil sem sessão", "RF01a", "Sem sessão, o perfil não exibe dados fixos: mostra o convite para entrar ou usar a conta demo. A rota protegida atende ao RF01a."),
    ("27_mapa.jpg", "Mapa em tela cheia", "RF03, RF04", "A rota /mapa ocupa a viewport inteira, sem rodapé nem rolagem, e mostra os 40 rolês de São Luís. O painel CAMADAS E FILTROS fica recolhido em 46 px e expande para 330 px no hover ou no foco, com busca, as 10 categorias, bairro, período, toggles e os 5 estilos CARTO."),
    ("28_mapa_preview.jpg", "Prévia do pino e GPS", "RF04, RF05", "Perto de mim usa a geolocalização do navegador, desenha o marcador do usuário e calcula a distância por Haversine. Ao selecionar um pino, o card editorial mostra foto, status, data, bairro, distância, salvar na agenda e o link para a ficha."),
]

rf_rows = [
    ("RF01a", "Essencial", "Cadastro, login, sessão e logout", "Concluído", "Login e cadastro; JWT no app principal e sessão local na aplicação publicada"),
    ("RF01b", "Importante", "Perfil: nome, bairro, bio e interesses", "Concluído", "Perfil, dados; persistência local e PostgreSQL"),
    ("RF02", "Essencial", "Publicar evento com data futura", "Concluído", "Organizador; API valida data e vínculo com o criador"),
    ("RF03", "Essencial", "Feed com busca e filtros simultâneos", "Concluído", "Feed; texto, bairro, categoria, período e estado vazio"),
    ("RF04", "Essencial", "Detalhes com mapa e status", "Concluído", "Detalhe; Leaflet, endereço, cancelado e 404"),
    ("RF05", "Essencial", "Favoritar e remover da agenda", "Concluído", "Feed e detalhe; agenda pessoal"),
    ("RF06", "Importante", "Avaliar evento realizado, nota 1 a 5", "Concluído", "Detalhe e perfil; API bloqueia futuro, cancelado e duplicidade"),
    ("RF07", "Essencial", "Gerenciar, editar e cancelar eventos próprios", "Concluído", "Organizador; PATCH e cancelamento preservam a ficha"),
    ("RF08", "Desejável", "Alertas de novos eventos compatíveis", "Concluído no back-end", "Notificações por bairro e interesses"),
    ("RF09", "Importante", "Recuperar acesso por link único", "Concluído", "Tela /redefinir-senha; token com expiração, API e fallback local"),
    ("RF10", "Essencial", "Agenda pessoal cronológica", "Concluído", "Minha agenda e perfil; estado vazio"),
    ("RF11", "Importante", "Avisos de alteração e cancelamento", "Concluído no back-end", "Notificações para favoritos"),
    ("RF12", "Desejável", "Preferências de alertas", "Concluído", "Perfil, notificações; flags persistidas"),
    ("RF13", "Importante", "Compartilhar link público", "Concluído", "Detalhe; clipboard com fallback e URL canônica"),
    ("RF14", "Importante", "Denunciar evento ou avaliação", "Concluído", "Modal de denúncia; moderação no app principal"),
]

# Ordem editorial: capa, seções e pares de capturas.
screen_pairs = [
    ["01_home.jpg", "25_tema_tinta.jpg"],
    ["03_home_mobile.jpg", "05_feed_filtros_mobile.jpg", "26_feed_mobile.jpg"],
    ["02_home_galeria.jpg", "23_creditos.jpg"],
    ["04_feed.jpg", "06_feed_vazio.jpg"],
    ["07_evento.jpg", "08_evento_avaliacoes.jpg"],
    ["09_evento_cancelado.jpg", "10_evento_denuncia.jpg"],
    ["11_login.jpg", "12_cadastro.jpg"],
    ["29_redefinir_senha.jpg", "14_agenda.jpg"],
    ["15_organizador.jpg", "16_perfil_dados.jpg"],
    ["17_perfil_agenda.jpg", "18_perfil_avaliacoes.jpg"],
    ["19_perfil_eventos.jpg", "24_perfil_convidado.jpg"],
    ["20_perfil_notificacoes.jpg", "21_perfil_denuncias.jpg", "22_perfil_seguranca.jpg"],
    ["27_mapa.jpg", "28_mapa_preview.jpg"],
]
screen_by_file = {s[0]: s for s in screens}
display_number = {}
_number = 1
for _pair in screen_pairs:
    for _file in _pair:
        display_number[_file] = f"{_number:02d}"
        _number += 1

def screen_card(file, compact=False):
    _, title, rf, text = screen_by_file[file]
    number = display_number[file]
    return f"""
    <article class="screen-card{' compact' if compact else ''}">
      <div class="screen-head"><span class="num">{number}</span><h3>{title}</h3><span class="rf">{rf}</span></div>
      <img src="prints/{file}" alt="{title}">
      <p>{text}</p>
    </article>"""

screens_html = ""
for page_index, pair in enumerate(screen_pairs):
    mobile = len(pair) == 3
    first = page_index == 0
    classes = "screens-page" + (" first" if first else "") + (" mobile-page" if mobile else "")
    screens_html += f'\n<div class="{classes}">'
    if mobile:
        screens_html += '<div class="mobile-row">'
        for file in pair:
            screens_html += screen_card(file, compact=True)
        screens_html += "</div>"
    else:
        for file in pair:
            screens_html += screen_card(file)
    screens_html += "\n</div>"

html = f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>IlhaRolê: Relatório Técnico de Entrega</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=Bitter:ital,wght@0,400;0,600;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
  @page {{
    size: A4;
    margin: 16mm 14mm 18mm;
    @bottom-left {{ content: "IlhaRolê · Relatório Técnico"; font-family: "IBM Plex Mono", monospace; font-size: 7pt; color: #6c5c48; }}
    @bottom-right {{ content: "Página " counter(page); font-family: "IBM Plex Mono", monospace; font-size: 7pt; color: #6c5c48; }}
  }}
  @page :first {{
    margin: 0;
    @bottom-left {{ content: none; }}
    @bottom-right {{ content: none; }}
  }}
  * {{ box-sizing: border-box; }}
  html {{ -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
  body {{ margin: 0; background: #fff; color: #231b14; font-family: "Bitter", Georgia, serif; font-size: 9.7pt; line-height: 1.5; }}
  h1, h2, h3, h4 {{ font-family: "Archivo", "Helvetica Neue", Arial, sans-serif; margin: 0; line-height: 1.18; }}
  h1 {{ font-size: 29pt; text-transform: uppercase; letter-spacing: -0.02em; }}
  h2 {{ font-size: 14pt; text-transform: uppercase; letter-spacing: .01em; border-top: 2px solid #17110d; border-bottom: 1px solid #d4c6ae; padding: 6px 0; margin: 15px 0 9px; }}
  h3 {{ font-size: 10.5pt; text-transform: uppercase; margin: 10px 0 4px; }}
  p {{ margin: 4px 0; }}
  ul, ol {{ margin: 4px 0 8px 17px; padding: 0; }}
  li {{ margin: 2px 0; }}
  a {{ color: #a3261b; text-decoration: none; }}
  table {{ width: 100%; border-collapse: collapse; margin: 7px 0 10px; font-family: "Archivo", Arial, sans-serif; font-size: 8.5pt; }}
  th, td {{ border: 1px solid #d4c6ae; padding: 4px 5px; vertical-align: top; text-align: left; }}
  th {{ background: #f4ecdf; color: #17110d; text-transform: uppercase; font-size: 7.8pt; letter-spacing: .04em; border-bottom: 1px solid #17110d; }}
  tr:nth-child(even) td {{ background: #fbf6ec; }}
  code {{ font-family: "IBM Plex Mono", monospace; font-size: 8.5pt; color: #5e5144; }}
  .cover {{ width: 210mm; height: 297mm; padding: 22mm 18mm; background: #17110d; color: #f2e8d4; display: flex; flex-direction: column; justify-content: space-between; page-break-after: always; }}
  .cover .kicker {{ font-family: "IBM Plex Mono", monospace; font-size: 8pt; letter-spacing: .18em; text-transform: uppercase; color: #d6a84b; }}
  .cover h1 {{ font-size: 58pt; line-height: .9; margin: 10mm 0 4mm; }}
  .cover .lead {{ max-width: 120mm; font-family: "Bitter", serif; font-size: 11.5pt; color: #e7d8bc; }}
  .cover .meta {{ display: grid; grid-template-columns: 1fr 1fr; gap: 5mm 10mm; margin-top: 12mm; font-family: "Archivo", Arial, sans-serif; font-size: 8.7pt; }}
  .cover .meta b {{ display: block; font-family: "IBM Plex Mono", monospace; font-size: 7pt; letter-spacing: .12em; color: #d6a84b; text-transform: uppercase; }}
  .cover .names {{ margin-top: 10mm; padding-top: 4mm; border-top: 1px solid #d6a84b; font-family: "Archivo", Arial, sans-serif; font-size: 9.3pt; columns: 2; column-gap: 12mm; }}
  .cover .names span {{ display: block; margin-bottom: 2mm; }}
  .pill {{ display: inline-block; border: 1px solid #a3261b; color: #a3261b; padding: 1px 4px; margin: 1px 2px 1px 0; font-family: "IBM Plex Mono", monospace; font-size: 7pt; text-transform: uppercase; letter-spacing: .03em; }}
  .small {{ font-size: 8.6pt; color: #5e5144; }}
  .lead {{ font-size: 10.7pt; }}
  .box {{ border-left: 3px solid #a3261b; background: #f8f1e5; padding: 7px 9px; margin: 7px 0; break-inside: avoid; }}
  .section {{ page-break-before: always; }}
  .screens-page {{ page-break-before: always; }}
  .screens-page.first {{ page-break-before: auto; }}
  .screen-card {{ break-inside: avoid; border: 1px solid #d4c6ae; background: #fffdf8; padding: 5mm; margin: 0 0 5mm; }}
  .screen-card img {{ display: block; width: 100%; max-height: 84mm; object-fit: contain; object-position: top center; border: 1px solid #d4c6ae; background: #f2e8d4; margin: 3mm 0 2mm; }}
  .screen-card p {{ margin: 0; font-size: 9.1pt; line-height: 1.45; }}
  .screen-head {{ display: flex; align-items: baseline; justify-content: space-between; gap: 6px; border-bottom: 1px solid #d4c6ae; padding-bottom: 2px; }}
  .screen-head .num {{ font-family: "IBM Plex Mono", monospace; font-size: 7.5pt; color: #a3261b; }}
  .screen-head h3 {{ margin: 0; font-size: 10pt; flex: 1; }}
  .screen-head .rf {{ font-family: "IBM Plex Mono", monospace; font-size: 6.9pt; color: #a3261b; text-transform: uppercase; white-space: nowrap; }}
  .screens-page.first .screen-card img {{ max-height: 75mm; }}
  .mobile-row {{ display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4mm; }}
  .mobile-row .screen-card {{ margin: 0; padding: 3mm; }}
  .mobile-row .screen-card img {{ max-height: 96mm; }}
  .mobile-row .screen-card p {{ font-size: 8pt; }}
  .mobile-row .screen-head h3 {{ font-size: 8.8pt; }}
  .mobile-row .screen-head .rf {{ display: block; font-size: 6.2pt; margin-top: 2px; }}
  .sprint {{ page-break-before: always; page-break-after: always; }}
  .sprint h2 {{ margin-top: 0; }}
  .sprint-grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 7mm; }}
  .sprint .metric {{ border: 1px solid #d4c6ae; padding: 5px 7px; margin: 3px 0; font-family: "Archivo", Arial, sans-serif; font-size: 8pt; }}
  .sprint .metric b {{ display: block; font-family: "Archivo", Arial, sans-serif; font-size: 16pt; line-height: 1; color: #a3261b; }}
  .sprint ul {{ font-size: 9pt; }}
  .grid2 {{ display: grid; grid-template-columns: 1fr 1fr; gap: 7mm; }}
  .doc-footer {{ margin-top: 10px; border-top: 1px solid #d4c6ae; padding-top: 4px; font-family: "IBM Plex Mono", monospace; font-size: 6.8pt; color: #6c5c48; }}
</style>
</head>
<body>

<section class="cover">
  <div>
    <div class="kicker">Universidade Federal do Maranhão · Desenvolvimento Web</div>
    <h1>IlhaRolê</h1>
    <div class="lead">Relatório técnico de entrega. Agenda cultural, mapa e comunidade de São Luís do Maranhão.</div>
  </div>
  <div>
    <div class="meta">
      <div><b>Entrega</b>Relatório, código-fonte e repositório<br>3 de dezembro de 2026</div>
      <div><b>Repositório</b><a href="{repo}" style="color:#f2e8d4">{repo}</a></div>
      <div><b>Aplicação publicada</b>ilharole.vercel.app</div>
      <div><b>Curso</b>Engenharia da Computação, UFMA</div>
    </div>
    <div class="names">
      {''.join(f'<span>{name}</span>' for name in team)}
    </div>
  </div>
</section>

<section>
  <h2>1. Visão geral</h2>
  <p class="lead">O IlhaRolê reúne eventos culturais de São Luís em uma agenda com mapa, favoritos, avaliações, denúncias e publicação de eventos por produtores locais.</p>
  <p>A entrega tem duas partes. O aplicativo principal, em <code>codigo/frontend</code> e <code>codigo/backend</code>, é a implementação integrada à API e ao PostgreSQL. A aplicação publicada em <code>codigo/design_cordel</code> é o front-end que roda em <a href="https://ilharole.vercel.app">ilharole.vercel.app</a>: mantém os fluxos essenciais com estado no navegador e apresenta a proposta visual do projeto. As capturas deste relatório vêm dessa aplicação; as regras de persistência e autenticação do aplicativo principal continuam no back-end.</p>
  <p>O catálogo reúne <strong>40 eventos</strong> distribuídos em <strong>20 bairros</strong> de São Luís. Foram mapeados <strong>15 requisitos funcionais</strong>, sendo 7 essenciais, e todos os 15 estão concluídos. O front-end tem <strong>102 testes automatizados em 20 arquivos</strong>; o typecheck e o build estão limpos; a auditoria de 37 visitas de rota, em dois temas e dois tamanhos, não encontrou imagens quebradas, overflow horizontal, IDs duplicados ou erros de console.</p>
  <div class="box"><strong>Resultado:</strong> 15 de 15 requisitos funcionais concluídos, incluindo a redefinição de senha do RF09, o mapa em tela cheia e a geolocalização. A seção 3 detalha cada RF e a seção 6 resume a sprint.</div>
  <h3>Como ler as capturas</h3>
  <p>As telas foram registradas em 3/12/2026, em 1440×900 no desktop e 390×844 no mobile. A seção 4 reúne as fichas; a seção 5 explica as regras de avaliação.</p>
</section>

<section class="section">
  <h2>2. Stack e arquitetura</h2>
  <table>
    <tr><th>Camada</th><th>Tecnologia</th></tr>
    <tr><td>Aplicação principal</td><td>React 19, TypeScript, Vite 8, Tailwind 4 e Leaflet 1.9</td></tr>
    <tr><td>Mapa</td><td>Leaflet com tiles raster do CARTO: Voyager, Dark Matter, Positron, Cordel e Azulejo; geolocalização e distância por Haversine</td></tr>
    <tr><td>Aplicação publicada</td><td>React 19, TypeScript, Vite 8, Tailwind 4, temas Cordel e Tinta, rotas limpas e Vitest</td></tr>
    <tr><td>API</td><td>FastAPI, SQLAlchemy, JWT, Argon2 e validação Pydantic</td></tr>
    <tr><td>Banco</td><td>PostgreSQL com migrações, seeds, índices e restrições de unicidade</td></tr>
    <tr><td>Infraestrutura</td><td>Docker Compose, Caddy com HTTPS, GitHub Actions e Vercel</td></tr>
  </table>
  <h3>Fluxo do sistema</h3>
  <p>O visitante encontra eventos no Feed, filtra por bairro, categoria ou período, abre a ficha com mapa e salva o evento. A rota /mapa oferece o mesmo catálogo em tela cheia, com painel de camadas expansível, prévia do pino e distância até a posição do usuário. O produtor publica, edita e cancela suas próprias publicações e escolhe o ponto exato do evento em um minimapa. Eventos realizados recebem avaliações; qualquer conteúdo pode ser denunciado. O perfil reúne dados, agenda, avaliações, publicações, alertas, denúncias e segurança.</p>
  <h3>Mapa do código</h3>
  <table>
    <tr><th>Pasta</th><th>Conteúdo</th></tr>
    <tr><td><code>codigo/frontend</code></td><td>Aplicação React integrada à API</td></tr>
    <tr><td><code>codigo/backend</code></td><td>API FastAPI, serviços, segurança e testes</td></tr>
    <tr><td><code>codigo/devops</code></td><td>Docker, migrações, seeds e scripts de banco</td></tr>
    <tr><td><code>codigo/design_cordel</code></td><td>Front-end publicado em ilharole.vercel.app, com os temas Cordel e Tinta</td></tr>
    <tr><td><code>codigo/openspec</code></td><td>Especificações e histórico de mudanças</td></tr>
  </table>
  <h3>Execução</h3>
  <p><strong>Aplicação principal:</strong> copie <code>devops/.env.example</code> para <code>devops/.env</code>, execute <code>docker compose -f devops/docker-compose.yml up -d</code> e, se precisar reconstruir as imagens, rode <code>docker compose -f devops/docker-compose.yml build</code> antes. Em seguida, rode as migrações e o seed. O front-end fica em <code>localhost:5173</code> e a API em <code>localhost:8000</code>. Conta demo: <code>produtor@example.com</code> e <code>demo1234</code>.</p>
  <p><strong>Aplicação publicada:</strong> entre em <code>codigo/design_cordel</code>, rode <code>npm install</code> e <code>npm run dev</code>. O roteador usa History API, então as rotas abrem direto em <code>/mapa</code>, <code>/redefinir-senha</code> e <code>/evento/:id</code>; URLs antigas com <code>#/</code> são convertidas automaticamente. Sem <code>VITE_API_URL</code>, a aplicação usa <code>http://localhost:8000</code> apenas em desenvolvimento e cai no estado local quando a API não responde. A publicação está em <a href="https://ilharole.vercel.app">ilharole.vercel.app</a>.</p>
</section>

<section class="section">
  <h2>3. Requisitos funcionais</h2>
  <p>Os 15 RFs do PRD v2 estão listados abaixo. Todos os 15 estão concluídos; os sete essenciais estão identificados na coluna de prioridade.</p>
  <table>
    <tr><th>RF</th><th>Prioridade</th><th>Requisito</th><th>Status</th><th>Onde verificar</th></tr>
    {''.join(f'<tr><td><b>{a}</b></td><td>{b}</td><td>{c}</td><td>{d}</td><td>{e}</td></tr>' for a,b,c,d,e in rf_rows)}
  </table>
  <div class="box"><strong>Requisitos funcionais:</strong> 15 de 15 concluídos, inclusive RF09. A redefinição de senha aceita token por link ou digitação, valida a nova senha e mantém o fallback local quando a API está offline.</div>
  <h3>Requisitos não funcionais</h3>
  <ul>
    <li><strong>Responsividade:</strong> 320, 360 e 390 px sem overflow; Feed mobile com barra superior compactada e alternador Lista/Mapa; mapa em tela cheia com altura exata de viewport.</li>
    <li><strong>Acessibilidade:</strong> um h1 por rota, labels em todos os campos, foco visível, contraste AA, IDs únicos e respeito a movimento reduzido. O painel do mapa usa <code>aria-expanded</code>, foco gerenciado e fechamento por Esc.</li>
    <li><strong>Desempenho:</strong> carregamento sob demanda das imagens, divisão de código, mapa em chunk separado e tiles escuros nativos. O chunk principal fica em 317 kB.</li>
    <li><strong>Rotas:</strong> History API com <code>pushState</code> e <code>popstate</code>, rewrite SPA na Vercel e conversão automática de URLs antigas com hash.</li>
    <li><strong>Privacidade:</strong> perfil protegido sem sessão, denunciante oculto no conteúdo público e dados de demonstração restritos ao navegador.</li>
  </ul>
</section>

<section class="section">
  <h2>4. Telas e funções</h2>
  <p>As capturas estão agrupadas por assunto. Cada ficha indica a tela, o requisito que ela comprova e o comportamento observado.</p>
{screens_html}
</section>

<section class="section">
  <h2>5. Módulo de avaliações pós-evento</h2>
  <p>A especificação de avaliações da seção 6.4 do PRD pede nota e comentário apenas depois da realização do evento, com uma avaliação por usuário. O módulo foi implementado no aplicativo principal e reproduzido na aplicação publicada para demonstração.</p>
  <table>
    <tr><th>Regra</th><th>Implementação</th><th>Teste ou tela</th></tr>
    <tr><td>Somente evento realizado</td><td>O formulário só é exibido quando o status é REALIZADO e some após a primeira avaliação do usuário. Eventos futuros e cancelados mantêm a ficha sem o campo.</td><td>Telas 11 e 12; <code>EventDetailsPage.tsx</code>; API devolve 400 para futuro e cancelado.</td></tr>
    <tr><td>Nota inteira de 1 a 5</td><td>Seletor de 1 a 5 estrelas; o schema da API valida o intervalo e devolve 422 fora da faixa.</td><td><code>test_review_rating_out_of_range_returns_422</code></td></tr>
    <tr><td>Comentário textual</td><td>O formulário exige comentário; a API persiste o texto e o devolve na listagem pública com autor, nota e data.</td><td>Tela 11; <code>test_review_past_event_returns_201</code></td></tr>
    <tr><td>Uma avaliação por usuário e evento</td><td>Restrição <code>UNIQUE (event_id, user_id)</code> em <code>app.reviews</code>; a API devolve 409 em duplicidade.</td><td><code>0001_domain_schema.sql</code>; <code>test_review_duplicate_returns_409</code></td></tr>
    <tr><td>Autenticação obrigatória</td><td>A rota exige JWT. Sem sessão, a API devolve 401 e a interface convida a entrar.</td><td><code>test_review_requires_authentication</code></td></tr>
    <tr><td>Evento inexistente</td><td>A API devolve 404 padronizado e a ficha mostra o estado de evento não encontrado.</td><td><code>test_review_unknown_event_returns_404</code></td></tr>
    <tr><td>Listagem pública</td><td>A ficha lista autor, nota, comentário e data; o perfil lista as avaliações do próprio usuário.</td><td>Telas 11 e 21; <code>test_list_reviews_of_event</code></td></tr>
  </table>
  <p>As regras ficam no back-end. A aplicação publicada usa o mesmo fluxo visual com estado no navegador, o que permite demonstrar a avaliação sem depender da API durante a apresentação.</p>
  <h3>Evidências de teste</h3>
  <p>Os testes de interação cobrem avaliação em evento passado, evento futuro, evento cancelado, duplicidade, nota fora da faixa, falta de autenticação, evento inexistente e listagem pública. A tabela acima aponta o nome de cada teste para facilitar a conferência no repositório.</p>
</section>

<section class="sprint">
  <h2>6. Acompanhamento da sprint</h2>
  <p><strong>Período:</strong> 1 a 3 de dezembro de 2026. <strong>Meta:</strong> fechar os 15 requisitos funcionais, publicar rotas limpas e validar mapa, geolocalização e redefinição de senha.</p>
  <div class="sprint-grid">
    <div>
      <h3>Planejado</h3>
      <ul>
        <li>Migrar do hash para URLs limpas com History API e rewrite SPA.</li>
        <li>Expor a redefinição de senha do RF09 com API e fallback local.</li>
        <li>Adicionar Perto de mim e distância no mapa.</li>
        <li>Adicionar seletor de pino no formulário do organizador.</li>
        <li>Atualizar testes, relatório e PDF da entrega.</li>
      </ul>
      <h3>Entregue</h3>
      <ul>
        <li>Rotas limpas com compatibilidade para URLs antigas com # e rewrite na Vercel.</li>
        <li>Tela /redefinir-senha com token por query string, validação e retorno ao login.</li>
        <li>Perto de mim com marcador próprio, Haversine e toasts de permissão.</li>
        <li>Minimapa arrastável no organizador, busca no Nominatim e coordenadas persistidas.</li>
        <li>102 testes em 20 arquivos, typecheck e build limpos.</li>
      </ul>
    </div>
    <div>
      <div class="metric"><b>102</b>testes automatizados em 20 arquivos</div>
      <div class="metric"><b>0</b>erros de typecheck e build</div>
      <div class="metric"><b>37</b>visitas de rota auditadas em dois temas</div>
      <div class="metric"><b>40</b>eventos distribuídos em 20 bairros</div>
      <div class="metric"><b>15/15</b>requisitos funcionais concluídos</div>
      <h3>Riscos e bloqueios</h3>
      <ul>
        <li>Nominatim e tiles dependem de rede; a falha é silenciosa e o formulário continua utilizável.</li>
        <li>O GPS exige HTTPS ou localhost e permissão; a recusa é tratada com toast.</li>
        <li>A versão publicada mantém o estado no navegador; a API segue no app principal.</li>
      </ul>
      <h3>Próximo ciclo</h3>
      <ul>
        <li>Levar a persistência local ao aplicativo principal como modo offline.</li>
        <li>Ampliar os testes de ponta a ponta de mapa e organizador.</li>
        <li>Revisar limites de requisição do Nominatim em produção.</li>
      </ul>
    </div>
  </div>
</section>

<section class="section">
  <h2>7. Estudo visual e interface de demonstração</h2>
  <p>A aplicação publicada em <code>design_cordel</code> foi usada para testar a proposta visual do IlhaRolê antes de levá-la ao aplicativo principal. Ela tem dois temas, Cordel e Tinta, e componentes próprios de tipografia, galeria, mapa e formulários.</p>
  <div class="grid2">
    <div><h3>Cordel</h3><p>Papel, tinta, vermelho de cordel, Anton, Bitter e IBM Plex Mono. A textura de papel e os ornamentos vetoriais reforçam a referência à xilogravura.</p></div>
    <div><h3>Tinta</h3><p>Fundo escuro, contraste alto, mapa CartoDB escuro e os mesmos componentes com outra paleta. A preferência fica salva no navegador.</p></div>
  </div>
  <h3>O que foi verificado</h3>
  <ul>
    <li>Home, Feed, detalhe, avaliações, evento cancelado, denúncia, login, cadastro, redefinição, agenda, organizador, perfil, mapa e créditos.</li>
    <li>Rotas limpas em <code>/mapa</code>, <code>/redefinir-senha</code> e <code>/evento/:id</code>, com conversão automática das URLs antigas com hash.</li>
    <li>Circunflexo de ILHAROLÊ sem corte, manifesto com entrelinha 1.08 e espaço mínimo de 1 rem após os eyebrows.</li>
    <li>Mapa em tela cheia com painel de 46 px que expande para 330 px no hover, respeito a movimento reduzido, card de prévia e marcador de GPS.</li>
    <li>Mapa com seletor animado de cinco temas CARTO: Voyager, Noturno, Papel, Cordel e Azulejo, com troca automática entre Cordel e Tinta.</li>
    <li>Contraste de 5,15:1 para o ocre no tema Cordel, 8,52:1 para o dourado sobre tinta e marca pequena em 10,88 px.</li>
    <li>Apenas uma imagem com prioridade alta na Home; as demais usam carregamento sob demanda. Build sem chunk acima de 500 kB, com Leaflet separado e principal em 317 kB.</li>
    <li>Auditoria de 37 visitas de rota, em Cordel e Tinta, sem imagens quebradas, overflow, IDs duplicados ou erros de console.</li>
  </ul>
  <p>As capturas desta seção estão nas telas 01 a 28. O código correspondente fica em <code>codigo/design_cordel</code>; a aplicação integrada à API fica em <code>codigo/frontend</code> e <code>codigo/backend</code>.</p>
</section>

<section class="section">
  <h2>8. Repositório e entrega</h2>
  <table>
    <tr><th>Item</th><th>Conteúdo</th></tr>
    <tr><td>Repositório público</td><td><a href="{repo}">{repo}</a></td></tr>
    <tr><td>Aplicação publicada</td><td><a href="https://ilharole.vercel.app">https://ilharole.vercel.app</a></td></tr>
    <tr><td>Pacote</td><td><code>relatorio.pdf</code>, <code>codigo/</code> e <code>repositorio.txt</code></td></tr>
    <tr><td>Código</td><td>Sem <code>node_modules</code>, <code>.git</code>, <code>dist</code>, prints ou arquivos <code>.env</code> reais</td></tr>
  </table>
  <p>O arquivo <code>repositorio.txt</code> contém o link do repositório público. O pacote inclui o aplicativo principal e a aplicação publicada usada nas capturas.</p>
  <h3>Checklist de verificação</h3>
  <table>
    <tr><th>Item</th><th>Resultado</th></tr>
    <tr><td>Typecheck</td><td>Sem erros</td></tr>
    <tr><td>Testes do front-end</td><td>102 aprovados em 20 arquivos</td></tr>
    <tr><td>Build</td><td>Sem chunk acima de 500 kB</td></tr>
    <tr><td>Auditoria de telas</td><td>37 visitas de rota sem imagens quebradas, overflow, IDs duplicados ou erros de console</td></tr>
    <tr><td>Requisitos</td><td>15 RFs concluídos, sendo 7 essenciais</td></tr>
    <tr><td>Pacote de código</td><td>Sem node_modules, .git, dist, prints ou .env reais</td></tr>
    <tr><td>Link público</td><td><a href="https://ilharole.vercel.app">https://ilharole.vercel.app</a></td></tr>
  </table>
  <div class="doc-footer">IlhaRolê · Relatório Técnico · 3/12/2026 · {", ".join(team)}</div>
</section>

</body>
</html>
"""

style_match = re.search(r"<style>(.*?)</style>", html, re.S)
if style_match:
    (OUT / "relatorio.css").write_text(style_match.group(1).strip(), encoding="utf-8")
    html = html.replace(style_match.group(0), '<link rel="stylesheet" href="relatorio.css">')

(OUT / "relatorio.html").write_text(html, encoding="utf-8")
print("HTML gerado:", OUT / "relatorio.html", len(html))
