# -*- coding: utf-8 -*-
"""Gera o relatório HTML da Entrega 4 (v1.0) do IlhaRolê."""
import html
import re
from pathlib import Path

import docx

BASE = Path(__file__).resolve().parent
PRD = BASE.parent / "documentos" / "DocuIniciais" / "DSW_modelo-PRD--v2.docx"
OUT = BASE / "relatorio.html"


def E(value):
    return html.escape(str(value), quote=False)


def screen(n, file, title, rf, what, does, verify, cls="", dim="1440 × 900"):
    return {
        "n": n,
        "file": file,
        "title": title,
        "rf": rf,
        "what": what,
        "does": does,
        "verify": verify,
        "cls": cls,
        "dim": dim,
    }


SCREENS = [
    screen(
        1,
        "01_home.png",
        "Home · abertura editorial",
        "RF03 · RF04 · RNF06",
        "A porta de entrada do produto. A Home combina o hero com a marca IlhaRolê, o manifesto da ilha, os circuitos culturais, a galeria de fotos e o portal final. O cabeçalho reúne navegação, busca de agenda, tema e acesso à conta.",
        "Apresenta a proposta em uma frase, conduz ao Feed e ao mapa e antecipa as dez categorias culturais. A identidade Cordel (papel, tinta e vermelho) é aplicada antes da primeira pintura e a preferência de tema fica salva no navegador.",
        "Abrir <code>/</code>; conferir hero, chamadas “Explorar a ilha” e “Ver mapa”, navegação por teclado e alternância Cordel/Tinta.",
    ),
    screen(
        2,
        "02_home_manifesto.png",
        "Home · manifesto e circuitos",
        "RF03 · RNF06",
        "Bloco editorial que explica o problema da divulgação fragmentada e a resposta do IlhaRolê: uma agenda única, colaborativa e com filtros geográficos.",
        "Dá contexto cultural à navegação e distribui o conteúdo em seções curtas, com títulos semânticos, textos alternativos e leitura confortável em diferentes larguras.",
        "Percorrer a Home até a seção “Manifesto”; verificar hierarquia de títulos, contraste e leitura em 360 px, 768 px e 1366 px.",
    ),
    screen(
        3,
        "03_home_galeria.png",
        "Home · galeria de fotos",
        "RF04 · RNF06",
        "Galeria horizontal com fotos de São Luís, créditos e legendas. As imagens são locais, otimizadas e carregadas sob demanda.",
        "Reforça a dimensão visual da cidade, apresenta os polos culturais e mantém a galeria navegável e legível. A seção respeita movimento reduzido e não introduz overflow horizontal.",
        "Abrir a seção “Galeria”; conferir imagens com <code>alt</code>, legendas, créditos e comportamento em tela estreita.",
    ),
    screen(
        4,
        "04_feed.png",
        "Feed · busca, filtros e mapa",
        "RF03 · RF04 · RF05",
        "Tela central de descoberta. Reúne busca textual, filtros de bairro, período e categoria, contador de eventos, cards com foto, data, local e ações, além do mapa lateral com pinos.",
        "Atualiza a lista dinamicamente a cada filtro, combina critérios simultâneos, destaca o pino do card em foco e permite salvar o evento na agenda. O estado vazio é tratado com mensagem e botão de limpeza.",
        "Abrir <code>/feed</code>; buscar “samba”, trocar bairro e período, conferir contador, cards, mapa e botão “Salvo na agenda”.",
    ),
    screen(
        5,
        "05_feed_busca.png",
        "Feed · busca textual",
        "RF03",
        "Estado do Feed com o termo “samba” aplicado. A busca percorre título e descrição sem diferenciar maiúsculas nem acentos.",
        "Reduz a lista em tempo real, mantém os filtros ativos e exibe a contagem de resultados. O mapa acompanha os eventos filtrados.",
        "Digitar “samba” em <code>/feed</code>; conferir resultados, contador e persistência dos demais filtros.",
    ),
    screen(
        6,
        "06_feed_vazio.png",
        "Feed · estado vazio",
        "RF03",
        "Estado sem correspondências. Em vez de uma tela em branco, o sistema explica o que aconteceu e oferece uma saída.",
        "Exibe “Nenhum evento com esses filtros”, orienta o ajuste da busca e oferece “Mostrar todos os eventos”. O mapa e o contador também refletem o resultado vazio.",
        "Buscar um termo inexistente (por exemplo, “zzzz”); conferir a mensagem amigável e o botão de reset.",
    ),
    screen(
        7,
        "07_mapa.png",
        "Mapa em tela cheia",
        "RF03 · RF04 · RNF02",
        "Mapa Leaflet em tela cheia, com pinos por categoria, painel de camadas, busca, filtros de bairro, período e favoritos, alternância de tema e controle “Perto de mim”.",
        "Permite explorar o catálogo geograficamente, centralizar os resultados, localizar o usuário e abrir a prévia do evento. Os tiles usam CARTO/OpenStreetMap e a chave é configurável por ambiente.",
        "Abrir <code>/mapa</code>; testar camadas, filtros, “Perto de mim”, zoom e abertura da prévia de um pino.",
    ),
    screen(
        8,
        "08_mapa_preview.png",
        "Mapa · prévia do evento",
        "RF04",
        "Cartão de prévia aberto ao selecionar um pino. Mostra foto, data, horário, categoria, situação, título, bairro, endereço e distância até o usuário.",
        "Leva à ficha completa, permite salvar na agenda e fechar a prévia. A interação mantém o mapa como contexto e não recarrega a página.",
        "Em <code>/mapa</code>, clicar em um pino; conferir prévia, link para detalhes, botão de salvar e fechamento por × ou Esc.",
    ),
    screen(
        9,
        "09_evento.png",
        "Evento · abertura da ficha",
        "RF04 · RNF06",
        "Ficha pública do evento com banner, categoria, situação, data, horário, bairro, título e descrição. A leitura começa pela imagem e pelo título, com progresso de leitura.",
        "Apresenta o evento de forma editorial e acessível, com um único <code>h1</code>, texto alternativo e navegação de volta ao Feed.",
        "Abrir <code>/evento/musica-1</code>; conferir banner, título, status, data e link “Voltar ao feed”.",
    ),
    screen(
        10,
        "09b_evento_titulo.png",
        "Evento · fatos, ações e mapa",
        "RF04 · RF05 · RF13 · RF14",
        "Bloco de fatos do evento com data e horário, organizador, endereço e mapa com marcador. Abaixo ficam as ações de salvar, compartilhar e denunciar.",
        "Consolida as informações práticas, permite salvar na agenda, copiar o link público e abrir a denúncia. O mapa é carregado sob demanda e o marcador aponta para as coordenadas do evento.",
        "Na ficha, conferir fatos, mapa, botão “Salvo na Minha Agenda”, “Compartilhar Link” e “Denunciar Conteúdo”.",
    ),
    screen(
        11,
        "11_evento_avaliacoes.png",
        "Evento · avaliações",
        "RF06",
        "Seção de avaliações e comentários de um evento já realizado. Lista notas de 1 a 5, comentários e data de registro.",
        "Exibe o formulário apenas quando o evento está realizado, o usuário está autenticado e ainda não avaliou. Eventos futuros ou cancelados mostram aviso e não liberam o formulário.",
        "Abrir <code>/evento/gastronomia-2</code> (realizado); conferir avaliações e formulário. Em evento futuro, conferir o bloqueio.",
    ),
    screen(
        12,
        "12_evento_cancelado.png",
        "Evento · cancelado",
        "RF04 · RF07",
        "Ficha de um evento cancelado. O registro continua público e identificado como CANCELADO, sem exclusão física.",
        "Preserva o histórico e o link compartilhado, informa a situação e bloqueia avaliações. A página mantém os dados de data, local e organizador para consulta.",
        "Abrir <code>/evento/musica-2</code>; conferir o selo CANCELADO, o aviso e a ausência de formulário de avaliação.",
    ),
    screen(
        13,
        "13_evento_404.png",
        "Evento · não encontrado",
        "RF04",
        "Estado padronizado para identificador inexistente. A página explica que o evento não corresponde a nenhuma publicação ativa, realizada ou cancelada.",
        "Evita tela em branco ou erro cru, mantém a identidade visual e oferece retorno ao Feed. O mesmo contrato é coberto pelo 404 da API.",
        "Abrir <code>/evento/nao-existe</code>; conferir mensagem, título e botão “Voltar ao Feed de Eventos”.",
    ),
    screen(
        14,
        "14_evento_denuncia.png",
        "Evento · denúncia",
        "RF14",
        "Modal de denúncia de conteúdo, com seleção de motivo e descrição. Pode ser aberto a partir da ficha do evento.",
        "Registra a denúncia para moderação sem excluir automaticamente o conteúdo e sem expor a identidade do denunciante. A API impede duplicidade de denúncia em análise para o mesmo alvo.",
        "Na ficha, clicar em “Denunciar Conteúdo”; preencher motivo e descrição; conferir confirmação e o registro na aba “Denúncias”.",
    ),
    screen(
        15,
        "15_evento_compartilhar.png",
        "Evento · compartilhamento",
        "RF13",
        "Feedback do compartilhamento após copiar o link público. A mensagem confirma a URL canônica do evento.",
        "Copia para a área de transferência uma URL pública sem tokens ou dados privados, com fallback quando a Clipboard API não está disponível.",
        "Na ficha, clicar em “Compartilhar Link”; conferir a mensagem “Link público copiado” e a URL <code>/evento/&lt;id&gt;</code>.",
    ),
    screen(
        16,
        "16_login.png",
        "Login",
        "RF01a",
        "Tela de acesso com e-mail e senha, aba de criação de conta, recuperação de senha e entrada com conta de demonstração.",
        "Autentica via API JWT ou, no modo local, via sessão de demonstração. Exibe mensagens de erro acessíveis, mantém o foco e permite alternar entre entrar e criar conta.",
        "Abrir <code>/login</code>; entrar com <code>produtor@example.com</code> / <code>demo1234</code> ou usar a conta de demonstração.",
    ),
    screen(
        17,
        "17_cadastro.png",
        "Cadastro",
        "RF01a · RF01b",
        "Aba “Criar conta” com nome, e-mail, senha, bairro, interesses culturais e opção de perfil de produtor.",
        "Cria a conta, valida senha mínima de 8 caracteres, rejeita e-mail duplicado e persiste bairro e interesses para personalizar alertas. O perfil do criador fica vinculado aos eventos publicados.",
        "Abrir <code>/login</code>, selecionar “Criar conta”; preencher os campos e conferir a criação e o redirecionamento.",
    ),
    screen(
        18,
        "18_recuperacao.png",
        "Recuperação de acesso",
        "RF09",
        "Painel “Esqueci minha senha” dentro do login. Solicita o e-mail cadastrado e informa que o link é de uso único.",
        "Chama a API de recuperação, que responde da mesma forma exista ou não a conta, gera token com expiração e envia o link por e-mail. Em desenvolvimento, o token pode ser exibido para teste.",
        "Abrir <code>/login</code>, clicar em “Esqueci minha senha”; enviar um e-mail e conferir a resposta uniforme.",
    ),
    screen(
        19,
        "19_redefinir_senha.png",
        "Redefinição de senha",
        "RF09",
        "Tela dedicada para informar o token recebido e cadastrar uma nova senha, sem exigir sessão autenticada.",
        "Valida token, expiração e uso único; atualiza a senha com Argon2 e redireciona ao login com aviso de sucesso. Tokens vencidos ou já usados são rejeitados.",
        "Abrir <code>/redefinir-senha?token=...</code>; testar token válido, inválido e já utilizado.",
    ),
    screen(
        20,
        "20_perfil_convidado.png",
        "Perfil · visitante",
        "RF01a · RF01b",
        "Estado do perfil para quem ainda não entrou. Explica os benefícios da conta e oferece caminhos de acesso.",
        "Evita expor dados privados, orienta o cadastro e permite entrar com a conta de demonstração para conhecer a área autenticada.",
        "Abrir <code>/perfil</code> sem sessão; conferir a mensagem, os botões de entrar/criar conta e a conta de demonstração.",
    ),
    screen(
        21,
        "21_creditos.png",
        "Créditos das fotos",
        "RNF06 · licenciamento",
        "Página de créditos com autores, fontes e licenças das imagens usadas no protótipo.",
        "Dá transparência ao uso de mídia, mantém a atribuição e serve de referência para a substituição por acervo próprio em produção.",
        "Abrir <code>/creditos</code>; conferir a lista de créditos e os links de origem.",
    ),
    screen(
        22,
        "22_agenda.png",
        "Minha agenda",
        "RF05 · RF10",
        "Agenda pessoal com os eventos salvos, ordenados cronologicamente. Cada linha mostra data, título, local, situação e ações.",
        "Consolida os favoritos, permite remover um evento e exibe avisos recentes na lateral. A lista reflete imediatamente as adições e remoções feitas no Feed ou na ficha.",
        "Autenticado, abrir <code>/minha-agenda</code>; conferir ordem por data, remoção e atualização do contador.",
    ),
    screen(
        23,
        "23_agenda_vazia.png",
        "Minha agenda · estado vazio",
        "RF10",
        "Estado da agenda sem eventos salvos. A tela não fica em branco: explica como montar a programação e leva ao Feed.",
        "Cumpre o critério de aceite de mensagem informativa quando a lista está vazia, com chamada para ação e sem quebrar o layout.",
        "Remover todos os favoritos e abrir <code>/minha-agenda</code>; conferir a mensagem e o botão “Ir para o feed”.",
    ),
    screen(
        24,
        "24_organizador.png",
        "Área do organizador",
        "RF02 · RF07",
        "Painel do produtor com formulário de publicação e lista “Minhas publicações”. O formulário cobre título, descrição, categoria, bairro, data futura, horário, local, mapa e capa.",
        "Publica o evento vinculado ao criador, valida data futura e campos obrigatórios e permite ver a ficha, editar ou cancelar a publicação. O cancelamento muda a situação sem apagar o registro.",
        "Autenticado, abrir <code>/organizador</code>; publicar um evento, conferir a lista e testar “Cancelar”.",
    ),
    screen(
        25,
        "24_organizador_sucesso.png",
        "Organizador · confirmação de publicação",
        "RF02",
        "Feedback após publicar um evento. A mensagem confirma que a publicação foi vinculada ao perfil do organizador.",
        "Dá retorno explícito da operação, limpa o formulário e mantém o evento na lista de publicações. O toast reforça a confirmação sem depender apenas de cor.",
        "Publicar um evento com data futura; conferir a mensagem “Evento publicado com sucesso” e o item na lista.",
    ),
    screen(
        26,
        "25_organizador_mapa.png",
        "Organizador · localização exata",
        "RF02",
        "Seletor de ponto no mapa dentro do formulário de publicação. Permite clicar ou arrastar o pino, buscar endereço e recentralizar pelo bairro.",
        "Garante coordenadas válidas para o evento, integra o endereço ao mapa e evita publicações sem localização. O bairro escolhido reposiciona o mapa e alimenta os filtros.",
        "No formulário, clicar no mapa, arrastar o pino e buscar um endereço; conferir as coordenadas e o endereço resolvido.",
    ),
    screen(
        27,
        "26_perfil_dados.png",
        "Perfil · meus dados",
        "RF01b · RF12",
        "Central do usuário com cabeçalho, indicadores e abas. A aba “Meus dados” edita nome, bairro, bio e interesses culturais.",
        "Persiste as alterações no perfil, mantém e-mail e tipo de conta somente leitura e usa bairro/interesses na seleção de alertas. A navegação por abas segue o padrão ARIA.",
        "Autenticado, abrir <code>/perfil</code>; editar nome, bairro e interesses; salvar e recarregar a página.",
    ),
    screen(
        28,
        "27_perfil_agenda.png",
        "Perfil · minha agenda",
        "RF05 · RF10",
        "Aba do perfil que replica a agenda pessoal dentro da central do usuário, com os mesmos eventos e ações.",
        "Mantém uma visão consolidada dos favoritos sem duplicar regras: a mesma fonte de dados alimenta a rota <code>/minha-agenda</code> e a aba do perfil.",
        "Abrir a aba “Minha agenda”; conferir os mesmos eventos da rota <code>/minha-agenda</code> e a remoção.",
    ),
    screen(
        29,
        "28_perfil_avaliacoes.png",
        "Perfil · avaliações",
        "RF06",
        "Aba com as avaliações feitas pelo usuário, mostrando evento, nota, comentário e data de registro.",
        "Consolida o histórico de avaliações e comprova a regra de uma avaliação por usuário e evento. A nota é exibida em estrelas e o comentário fica associado ao evento.",
        "Após avaliar um evento realizado, abrir a aba “Avaliações”; conferir nota, comentário e data.",
    ),
    screen(
        30,
        "28b_avaliacao_bloqueio.png",
        "Avaliação · bloqueio de duplicidade",
        "RF06",
        "Estado após o usuário registrar uma avaliação: o formulário dá lugar ao aviso “Você já avaliou este evento”.",
        "Impede a segunda avaliação do mesmo usuário no mesmo evento, tanto na interface quanto na API. O histórico continua visível com a avaliação recém-registrada.",
        "Avaliar um evento realizado e tentar avaliar novamente; conferir o bloqueio e a mensagem.",
    ),
    screen(
        31,
        "29_perfil_eventos.png",
        "Perfil · meus eventos",
        "RF07",
        "Aba com as publicações vinculadas ao perfil do organizador, incluindo data, título, categoria, bairro, situação e ações.",
        "Dá ao produtor uma visão consolidada dos próprios eventos e o caminho para gerenciar, editar ou cancelar. Eventos cancelados continuam listados com a situação.",
        "Publicar um evento e abrir a aba “Meus eventos”; conferir o item e o botão “Gerenciar”.",
    ),
    screen(
        32,
        "30_perfil_notificacoes.png",
        "Perfil · notificações e alertas",
        "RF08 · RF11 · RF12",
        "Central de notificações com avisos de novo evento compatível, alteração e cancelamento, além das preferências de alerta.",
        "Lista os avisos, permite marcar todos como lidos e ativar/desativar independentemente alertas de novos eventos e avisos de alterações. As flags são persistidas e consultadas antes do disparo.",
        "Abrir a aba “Notificações & alertas”; conferir avisos, “Marcar lidas” e os dois interruptores.",
    ),
    screen(
        33,
        "31_perfil_denuncias.png",
        "Perfil · denúncias",
        "RF14",
        "Aba com as denúncias registradas pelo usuário, mostrando alvo, motivo, descrição, data e status.",
        "Acompanha o ciclo de moderação sem expor a identidade do denunciante no conteúdo público. A denúncia não remove automaticamente o evento ou comentário.",
        "Denunciar um evento e abrir a aba “Denúncias”; conferir o registro e o status “Em análise”.",
    ),
    screen(
        34,
        "32_perfil_seguranca.png",
        "Perfil · segurança",
        "RF01a · RF09",
        "Aba de segurança com troca de senha, informações da conta e saída da sessão.",
        "Exige a senha atual, valida a nova senha e revoga tokens antigos após a troca. O logout encerra a sessão local e invalida o token no modo API.",
        "Abrir a aba “Segurança”; testar troca de senha com senha atual correta e incorreta; sair da conta.",
    ),
    screen(
        35,
        "33_tema_tinta.png",
        "Tema Tinta",
        "RNF02 · RNF06",
        "Variante escura da interface, com os mesmos componentes do tema Cordel e contraste alto.",
        "Demonstra a consistência do design system, a persistência da preferência e a adaptação dos mapas e componentes ao fundo escuro. A troca é feita no cabeçalho.",
        "No cabeçalho, alternar para “Tinta”; recarregar a página e conferir a preferência salva.",
    ),
    screen(
        36,
        "34_mobile_home.png",
        "Home · mobile",
        "RNF02",
        "Home em 390 × 844. O hero, o manifesto, os circuitos e a galeria se reorganizam em coluna única.",
        "Mantém a leitura, o menu em drawer e a navegação por toque, sem rolagem horizontal e sem sobreposição de componentes.",
        "Abrir <code>/</code> em 390 px; conferir hero, menu e ausência de overflow.",
        "screen--mobile",
        "390 × 844",
    ),
    screen(
        37,
        "35_mobile_feed.png",
        "Feed · mobile",
        "RF03 · RNF02",
        "Feed em 390 × 844 com barra de busca, botão de filtros, alternador Lista/Mapa e cards em uma coluna.",
        "Mantém a busca e os filtros operáveis por toque, com painel expansível e mapa acessível pelo alternador. Os cards preservam foto, data, local e ação de salvar.",
        "Abrir <code>/feed</code> em 390 px; abrir “Filtros”, alternar Lista/Mapa e conferir o layout.",
        "screen--mobile",
        "390 × 844",
    ),
    screen(
        38,
        "36_mobile_evento.png",
        "Evento · mobile",
        "RF04 · RNF02",
        "Ficha do evento em 390 × 844, com banner, título, fatos, ações e mapa em coluna única.",
        "Preserva a hierarquia da ficha e as ações principais em tela estreita, sem cortar o mapa ou os botões. O texto e os controles continuam acessíveis.",
        "Abrir <code>/evento/musica-1</code> em 390 px; conferir banner, título, ações e mapa.",
        "screen--mobile",
        "390 × 844",
    ),
    screen(
        39,
        "37_mobile_menu.png",
        "Menu · mobile",
        "RNF02 · RNF06",
        "Menu em drawer aberto no mobile, com as rotas principais, tema e acesso à conta.",
        "Oferece navegação por toque com foco visível, fechamento por Esc e ordem lógica. O drawer não bloqueia o conteúdo permanentemente.",
        "Em 390 px, tocar no menu; conferir rotas, foco e fechamento.",
        "screen--mobile",
        "390 × 844",
    ),
    screen(
        40,
        "38_mobile_agenda.png",
        "Minha agenda · mobile",
        "RF05 · RF10 · RNF02",
        "Agenda pessoal em 390 × 844, com eventos em coluna única e ações compactas.",
        "Mantém a ordem cronológica, a remoção e os avisos laterais em tela estreita, sem overflow horizontal.",
        "Abrir <code>/minha-agenda</code> em 390 px; conferir eventos, remoção e avisos.",
        "screen--mobile",
        "390 × 844",
    ),
    screen(
        41,
        "39_api_feed.png",
        "Modo integrado · Feed com API",
        "RF03 · RNF01 · RNF04",
        "Feed servido pela API FastAPI e pelo PostgreSQL, em execução no Docker. Os 12 eventos vêm do seed do banco, não do conjunto local de demonstração.",
        "Comprova a integração real: a SPA consome <code>GET /api/eventos</code>, renderiza os cards e o mapa com os dados persistidos e mantém os filtros no cliente.",
        "Subir a stack, abrir <code>http://localhost:5173/feed</code> e conferir os eventos do seed e a resposta de <code>/api/eventos</code>.",
        "screen--wide",
    ),
    screen(
        42,
        "40_api_perfil.png",
        "Modo integrado · Perfil com API",
        "RF01a · RF01b · RF05 · RF06 · RF07",
        "Perfil autenticado por JWT contra a API, com indicadores reais de agenda, avaliações e eventos publicados.",
        "Comprova que login, perfil, favoritos, avaliações e publicações usam o banco. O usuário de demonstração do seed vê 12 eventos publicados e 1 avaliação.",
        "Entrar com <code>produtor@example.com</code> / <code>demo1234</code> em <code>localhost:5173</code> e abrir <code>/perfil</code>.",
        "screen--wide",
    ),
    screen(
        43,
        "41_api_organizador.png",
        "Modo integrado · Organizador com API",
        "RF02 · RF07",
        "Área do organizador abastecida pela API, com as publicações do usuário autenticado e as ações de gerenciamento.",
        "Comprova o vínculo entre evento e criador no banco, a listagem de publicações e a possibilidade de editar/cancelar sem excluir o registro.",
        "Autenticado no modo integrado, abrir <code>/organizador</code> e conferir “Minhas publicações”.",
        "screen--wide",
    ),
    screen(
        44,
        "42_api_evento.png",
        "Modo integrado · Evento com API",
        "RF04 · RF06",
        "Ficha de evento carregada por identificador UUID da API, com dados persistidos, mapa e avaliações.",
        "Comprova o contrato <code>GET /api/eventos/{id}</code>, o tratamento de 404 e a renderização dos dados relacionais (organizador, categoria, coordenadas e avaliações).",
        "No modo integrado, abrir um evento a partir do Feed e conferir a URL <code>/evento/&lt;uuid&gt;</code>.",
        "screen--wide",
    ),
    screen(
        45,
        "43_api_docs.png",
        "API · documentação OpenAPI",
        "RNF04 · RNF08",
        "Swagger UI da API em <code>/docs</code>, com os grupos de health, autenticação, catálogo, eventos, perfil, denúncias e administração.",
        "Documenta os contratos REST, os códigos de status e os schemas. Serve de referência para o front-end e para a verificação manual dos endpoints.",
        "Abrir <code>http://localhost:8000/docs</code>; conferir os grupos e o botão “Authorize” para JWT.",
        "screen--wide",
    ),
]

RF_ROWS = [
    (
        "RF01a",
        "Essencial",
        "Cadastro, login, sessão e logout. <b>Aceite:</b> rejeitar e-mail duplicado e senha inválida; rotas privadas exigem JWT ativo.",
        "Concluído",
        "16, 17, 20; <code>/api/auth/*</code>; testes <code>test_auth</code>, <code>test_sessions</code>.",
    ),
    (
        "RF01b",
        "Importante",
        "Perfil com nome, bairro, bio e interesses. <b>Aceite:</b> alterações persistidas e edição restrita ao próprio usuário.",
        "Concluído",
        "27, 42; <code>PATCH /api/me/perfil</code>; <code>test_services</code>.",
    ),
    (
        "RF02",
        "Essencial",
        "Publicar evento com título, descrição, categoria, data/hora, local, bairro e capa. <b>Aceite:</b> data futura e vínculo com o criador.",
        "Concluído",
        "24, 25, 26, 43; <code>POST /api/eventos</code>; <code>test_events</code>.",
    ),
    (
        "RF03",
        "Essencial",
        "Feed com busca textual e filtros simultâneos de período, bairro e categoria. <b>Aceite:</b> atualização dinâmica e estado vazio amigável.",
        "Concluído",
        "4, 5, 6, 37, 41; <code>GET /api/eventos</code>; <code>test_events</code>.",
    ),
    (
        "RF04",
        "Essencial",
        "Detalhes completos com banner, organizador, data, situação e mapa. <b>Aceite:</b> 404 padronizado e indicação visual de cancelado.",
        "Concluído",
        "7, 8, 9, 10, 12, 13, 44; <code>GET /api/eventos/{id}</code>; <code>test_events</code>.",
    ),
    (
        "RF05",
        "Essencial",
        "Adicionar e remover favoritos (“Tenho interesse”). <b>Aceite:</b> unicidade por usuário/evento no banco.",
        "Concluído",
        "4, 10, 22, 28; <code>POST/DELETE /api/eventos/{id}/favorito</code>; migração 0003.",
    ),
    (
        "RF06",
        "Importante",
        "Avaliar evento realizado com nota 1–5 e comentário. <b>Aceite:</b> bloquear futuro/cancelado e limitar a uma avaliação por usuário.",
        "Concluído",
        "11, 29, 30; <code>POST /api/eventos/{id}/avaliacoes</code>; <code>test_interactions</code>.",
    ),
    (
        "RF07",
        "Essencial",
        "Gerenciar eventos próprios, editar e cancelar. <b>Aceite:</b> só o criador edita/cancela; cancelamento não apaga o registro.",
        "Concluído",
        "24, 31, 43; <code>PATCH /api/eventos/{id}</code> e <code>/cancelar</code>; <code>test_events</code>.",
    ),
    (
        "RF08",
        "Desejável",
        "Alertas de novos eventos compatíveis com bairro e interesses. <b>Aceite:</b> notificação com título e link para o evento.",
        "Concluído",
        "32; <code>notifications</code>; <code>test_interactions</code>.",
    ),
    (
        "RF09",
        "Importante",
        "Recuperar acesso por link único com expiração. <b>Aceite:</b> links vencidos ou usados são rejeitados.",
        "Concluído",
        "18, 19; <code>POST /api/auth/forgot-password</code> e <code>/reset-password</code>; <code>test_password_reset</code>.",
    ),
    (
        "RF10",
        "Essencial",
        "Agenda pessoal cronológica com todos os eventos salvos. <b>Aceite:</b> mensagem “Nenhum evento salvo” quando vazia.",
        "Concluído",
        "22, 23, 28, 40; <code>GET /api/me/agenda</code>; <code>test_interactions</code>.",
    ),
    (
        "RF11",
        "Importante",
        "Avisos de alteração, local, horário ou cancelamento para quem favoritou. <b>Aceite:</b> notificações vinculadas aos favoritos.",
        "Concluído",
        "32; <code>ALTERACAO_EVENTO</code> e <code>CANCELAMENTO_EVENTO</code>; <code>test_interactions</code>.",
    ),
    (
        "RF12",
        "Desejável",
        "Preferências independentes de alertas de novos eventos e alterações. <b>Aceite:</b> flags persistidas e consultadas antes do disparo.",
        "Concluído",
        "32; <code>PUT /api/me/preferencias</code>; <code>test_services</code>.",
    ),
    (
        "RF13",
        "Importante",
        "Compartilhar link público do evento. <b>Aceite:</b> URL canônica, sem tokens ou dados privados.",
        "Concluído",
        "15; <code>copyEventLink</code>; teste de unidade do clipboard.",
    ),
    (
        "RF14",
        "Importante",
        "Denunciar evento ou avaliação com motivo e descrição. <b>Aceite:</b> moderação sem expor o denunciante e sem exclusão automática.",
        "Concluído",
        "14, 33; <code>POST /api/denuncias</code>; <code>test_moderation</code>.",
    ),
]

RNF_ROWS = [
    (
        "RNF01",
        "Desempenho",
        "API de feed, detalhes e agenda abaixo de 500 ms. Medição local: 30 requisições em <code>/api/eventos</code>, mediana 13,5 ms e p95 34,8 ms (12 eventos). O cenário de 1.000 eventos/10 usuários não foi executado nesta entrega.",
        "Atendido no cenário local",
    ),
    (
        "RNF02",
        "Responsividade",
        "Auditoria em 12 rotas × 3 larguras (360, 768 e 1366 px): 36 visitas, 0 falhas de overflow, 0 IDs duplicados, 0 imagens sem <code>alt</code>, 0 campos sem rótulo e 0 botões sem nome acessível.",
        "Atendido",
    ),
    (
        "RNF03",
        "Segurança",
        "Senhas com Argon2 e salt individual; JWT HS256 com expiração e <code>token_version</code>; logout, troca e reset revogam tokens; HTTPS via Caddy no ambiente Docker; limites de tentativa de login.",
        "Atendido",
    ),
    (
        "RNF04",
        "REST",
        "API documentada em OpenAPI/Swagger, payloads JSON e códigos 200, 201, 400, 401, 403, 404, 409, 422 e 500 sem stack trace. Contrato coberto por <code>test_api_contract</code>.",
        "Atendido",
    ),
    (
        "RNF05",
        "Integridade",
        "PostgreSQL com FKs, unique de e-mail, favorito e avaliação por usuário/evento, CHECK de nota 1–5 e migrações versionadas com checksum. Testes de integração recriam o schema e exercitam conflitos.",
        "Atendido",
    ),
    (
        "RNF06",
        "Acessibilidade",
        "Um <code>h1</code> por rota, rótulos em campos, foco visível, ordem lógica, contraste AA, <code>alt</code> em imagens, <code>aria-*</code> nos componentes interativos e respeito a <code>prefers-reduced-motion</code>.",
        "Atendido no escopo auditado",
    ),
    (
        "RNF07",
        "Backup",
        "Scripts <code>db-backup</code> e <code>db-restore</code> com retenção, verificação e restauração transacional; perfis opcionais de backup automático no Compose. A rotina foi exercitada em volume novo na verificação do projeto.",
        "Implementado",
    ),
    (
        "RNF08",
        "Manutenibilidade",
        "Separação UI / serviços / repositórios / banco; 124 testes de front-end e 172 de back-end (296 no total); build TypeScript + Vite limpo; documentação de execução no README.",
        "Atendido",
    ),
]

ROUTES = [
    ("<code>/</code>", "Home editorial", "RF03, RF04"),
    ("<code>/feed</code>", "Feed com busca, filtros e mapa lateral", "RF03, RF04, RF05"),
    ("<code>/mapa</code>", "Mapa em tela cheia", "RF03, RF04"),
    ("<code>/evento/:id</code>", "Ficha do evento, avaliações e denúncia", "RF04, RF05, RF06, RF13, RF14"),
    ("<code>/login</code>", "Login, cadastro e recuperação", "RF01a, RF01b, RF09"),
    ("<code>/redefinir-senha</code>", "Redefinição de senha por token", "RF09"),
    ("<code>/minha-agenda</code>", "Agenda pessoal cronológica", "RF05, RF10"),
    ("<code>/organizador</code>", "Publicação e gestão de eventos", "RF02, RF07"),
    ("<code>/perfil</code>", "Central do usuário (7 abas)", "RF01b, RF05, RF06, RF07, RF08, RF11, RF12, RF14"),
    ("<code>/creditos</code>", "Créditos das fotos", "RNF06"),
]


def card_html(item):
    return f"""
    <article class="screen {item['cls']}">
      <div class="screen-head">
        <span class="num">{item['n']:02d}</span>
        <h3>{E(item['title'])}</h3>
        <span class="rf">{E(item['rf'])}</span>
      </div>
      <div class="screen-body">
        <figure>
          <img src="prints/{item['file']}" alt="{E(item['title'])}">
          <figcaption>Figura {item['n']} — {E(item['title'])} · {item['dim']}</figcaption>
        </figure>
        <div class="screen-text">
          <p><span class="label">O que é</span>{item['what']}</p>
          <p><span class="label">O que faz</span>{item['does']}</p>
          <p><span class="label">RFs e verificação</span>{item['verify']}</p>
        </div>
      </div>
    </article>
    """


def rf_table():
    rows = []
    for rf, pri, req, status, ev in RF_ROWS:
        badge = "badge--red" if pri == "Essencial" else "badge--paper"
        rows.append(
            f"<tr><td><b>{rf}</b></td><td><span class='badge {badge}'>{pri}</span></td>"
            f"<td>{req}</td><td><span class='badge badge--green'>{status}</span></td><td>{ev}</td></tr>"
        )
    return "\n".join(rows)


def rnf_table():
    rows = []
    for rnf, quality, how, status in RNF_ROWS:
        rows.append(
            f"<tr><td><b>{rnf}</b></td><td>{quality}</td><td>{how}</td>"
            f"<td><span class='badge badge--green'>{status}</span></td></tr>"
        )
    return "\n".join(rows)


SKIP_PRD = (
    "Contexto, problema que o produto resolve",
    "Pelo menos ",
    "Numerados (RF",
    "Qualidades do sistema",
    "O que entra e o que não entra (lista",
    '"Como [persona]',
    "Diagrama (pode ser",
    "Entidades e campos",
    "Front-end, onde os dados",
    "Cada RF essencial atribuído",
    "Pelo menos 3 riscos",
    "Integrantes (matrículas)",
    "Anexo: divisão",
)


def prd_html():
    d = docx.Document(PRD)
    out = []
    in_ul = False
    list_mode = False

    def close_ul():
        nonlocal in_ul
        if in_ul:
            out.append("</ul>")
            in_ul = False

    for para in d.paragraphs:
        t = para.text.strip()
        if not t:
            continue
        if t.startswith("PRD — IlhaRolê") or t.startswith("Versão:"):
            continue
        if any(t.startswith(prefix) for prefix in SKIP_PRD):
            continue
        t = t.replace("\uf0b7", "•").replace("\uf0b8", "•").replace("\uf0a7", "•")
        t = re.sub(r"\s*\(entra em:[^)]*\)", "", t).strip()
        if not t:
            continue

        if para.style.name == "Heading 1":
            close_ul()
            list_mode = False
            out.append(f"<h3>{E(t)}</h3>")
            continue

        plain = t[1:].strip() if t.startswith("•") else t

        if plain.startswith("O que entra (Objetivos do Produto)") or plain.startswith(
            "O que não entra (Não-objetivos)"
        ):
            close_ul()
            list_mode = True
            out.append(f"<h4>{E(plain)}</h4>")
            continue

        if t.startswith("•"):
            if list_mode:
                list_mode = False
            if re.match(r"^US\d{2}\b", plain):
                close_ul()
                out.append(f"<h4>{E(plain)}</h4>")
                continue
            if not in_ul:
                out.append("<ul>")
                in_ul = True
            out.append(f"<li>{E(plain)}</li>")
            continue

        if list_mode:
            if not in_ul:
                out.append("<ul>")
                in_ul = True
            out.append(f"<li>{E(t)}</li>")
            continue

        close_ul()

        if t.startswith("Critério de aceite:"):
            out.append(f'<div class="crit">{E(t)}</div>')
        elif t.startswith("Métrica de sucesso:"):
            body = t.split(":", 1)[1].strip()
            out.append(f"<p><strong>Métrica de sucesso:</strong> {E(body)}</p>")
        elif t.startswith("História:"):
            body = t.split(":", 1)[1].strip()
            out.append(f"<p><strong>História:</strong> {E(body)}</p>")
        elif re.match(r"^(Marina|Carlos|Lucas) \(", t):
            out.append(f'<p class="persona">{E(t)}</p>')
        else:
            out.append(f"<p>{E(t)}</p>")

    close_ul()
    return "\n".join(out)


def build():
    toc = [
        ("1", "Identificação e visão do produto", "Problema, personas, equipe e escopo"),
        ("2", "Arquitetura, stack e execução", "Como o sistema é montado e como rodar"),
        ("3", "Requisitos funcionais e não funcionais", "Matriz RF/RNF e rastreabilidade"),
        ("4", "Catálogo de telas e estados", "45 capturas comentadas"),
        ("5", "Verificação integrada", "Docker, PostgreSQL, testes e auditoria"),
        ("6", "Conformidade com a entrega", "Checklist final e conteúdo do ZIP"),
        ("A", "Anexo A — PRD final", "Documento de produto consolidado"),
        ("B", "Anexo B — Reprodução", "Comandos, contas e estrutura"),
    ]
    toc_html = "\n".join(
        f'<li><span class="n">{n}</span><span class="t">{E(t)}</span><span class="d">{E(d)}</span></li>'
        for n, t, d in toc
    )

    screens_1 = "\n".join(card_html(s) for s in SCREENS if s["n"] <= 15)
    screens_2 = "\n".join(card_html(s) for s in SCREENS if 16 <= s["n"] <= 21)
    screens_3 = "\n".join(card_html(s) for s in SCREENS if 22 <= s["n"] <= 34)
    screens_4 = "\n".join(card_html(s) for s in SCREENS if 35 <= s["n"] <= 40)
    screens_5 = "\n".join(card_html(s) for s in SCREENS if 41 <= s["n"] <= 45)

    routes_html = "\n".join(
        f"<tr><td>{r}</td><td>{t}</td><td>{rf}</td></tr>" for r, t, rf in ROUTES
    )

    html_doc = f"""<!doctype html><html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>IlhaRolê — Relatório de Entrega v1.0</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800;900&family=Bitter:ital,wght@0,400;0,600;0,700;1,400&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="relatorio.css">
</head>
<body>

<section class="cover">
  <div class="cover-top">
    <span>Universidade Federal do Maranhão · Desenvolvimento Web</span>
    <span>Entrega final · 2026.2</span>
  </div>

  <div class="cover-main">
    <p class="cover-kicker">Agenda cultural · São Luís do Maranhão</p>
    <h1>ILHA<span class="accent">ROLÊ</span></h1>
    <div class="cover-rule"></div>
    <p class="cover-sub">Relatório técnico de entrega e PRD final. Plataforma web de descoberta, publicação e organização de eventos culturais.</p>
    <div class="cover-meta">
      <div><b>Versão</b>v1.0 · tag <code>v1.0</code></div>
      <div><b>Data</b>04 de dezembro de 2026</div>
      <div><b>Repositório</b>github.com/EmanuelSilva69/IlhaRol-</div>
      <div><b>Aplicação</b>ilharole.vercel.app</div>
      <div><b>Curso</b>Engenharia da Computação · UFMA</div>
      <div><b>Entrega</b>relatorio.pdf · codigo/ · repositorio.txt</div>
    </div>
  </div>

  <div class="cover-bottom">
    <div class="cover-names">
      <span>Emanuel Lopes Silva</span>
      <span>José Nunes de Sousa Neto</span>
      <span>Josuel Pinheiro Barros Junior</span>
      <span>Leonidas Ferreira da Silva Serra</span>
      <span>Marcos Vinicius Jansem Oliveira</span>
      <span>Thales Aymar Fortes de Souza</span>
    </div>
    <div class="cover-foot">
      <span>São Luís · Maranhão</span>
      <span>Relatório padronizado · 45 capturas · 296 testes</span>
    </div>
  </div>
</section>

<section class="section first">
  <p class="eyebrow">Documento de entrega</p>
  <h2><span class="num">00</span>Sumário e ficha da entrega</h2>

  <div class="grid-2">
    <div>
      <h3>Sumário</h3>
      <ul class="toc">
        {toc_html}
      </ul>
    </div>
    <div>
      <h3>Ficha da entrega</h3>
      <table class="compact">
        <tr><th>Item</th><th>Conteúdo</th></tr>
        <tr><td>Projeto</td><td>IlhaRolê — agenda cultural de São Luís</td></tr>
        <tr><td>Versão</td><td>v1.0 (tag <code>v1.0</code> no repositório)</td></tr>
        <tr><td>Data</td><td>04/12/2026</td></tr>
        <tr><td>Repositório</td><td><a href="https://github.com/EmanuelSilva69/IlhaRol-">github.com/EmanuelSilva69/IlhaRol-</a></td></tr>
        <tr><td>Aplicação</td><td><a href="https://ilharole.vercel.app">ilharole.vercel.app</a></td></tr>
        <tr><td>Stack</td><td>React 19 · TypeScript · Vite · Tailwind · Leaflet · FastAPI · PostgreSQL · Docker</td></tr>
        <tr><td>Equipe</td><td>6 integrantes (seção 1.3)</td></tr>
        <tr><td>Conteúdo do ZIP</td><td><code>relatorio.pdf</code>, <code>codigo/</code> e <code>repositorio.txt</code></td></tr>
      </table>

      <div class="box box--green">
        <p><strong>Resultado da entrega.</strong> Os <strong>7 requisitos essenciais</strong> estão implementados e evidenciados; os <strong>15 requisitos funcionais</strong> do PRD estão concluídos. O código passou em <strong>124 testes de front-end</strong> e <strong>172 testes de back-end</strong> com PostgreSQL, totalizando <strong>296 testes</strong>. O build TypeScript + Vite está limpo.</p>
      </div>
    </div>
  </div>

  <h3>Resumo executivo</h3>
  <p>O IlhaRolê centraliza a programação cultural de São Luís em uma aplicação web com feed, mapa, agenda pessoal, publicação de eventos, avaliações, denúncias e notificações. O produto foi construído como uma SPA React que consome uma API REST em FastAPI sobre PostgreSQL, com autenticação JWT, senhas em Argon2 e infraestrutura Docker. A identidade visual Cordel organiza a experiência em papel, tinta e vermelho, com os temas Cordel e Tinta.</p>
  <p>Esta entrega consolida a versão final do produto: o código-fonte está no repositório público, a tag <code>v1.0</code> marca o commit de entrega e o pacote contém o relatório, o código sem dependências e o link do repositório. As capturas deste documento cobrem as telas públicas, os estados de erro e vazio, a área autenticada, o mobile e o modo integrado com API e banco.</p>

  <div class="grid-4" style="margin-top:5mm">
    <div class="kpi"><b>15/15</b><span>Requisitos funcionais concluídos</span></div>
    <div class="kpi"><b>7/7</b><span>Requisitos essenciais (100%)</span></div>
    <div class="kpi"><b>296</b><span>Testes automatizados aprovados</span></div>
    <div class="kpi"><b>45</b><span>Capturas de tela e estados</span></div>
  </div>
</section>

<section class="section">
  <p class="eyebrow">Seção 1</p>
  <h2><span class="num">01</span>Identificação e visão do produto</h2>

  <h3>1.1 O problema e a proposta</h3>
  <p>Em São Luís, a vida cultural é intensa e diversificada — bumba meu boi, reggae, teatro, gastronomia, tambor de crioula, samba, orla, feirinhas, museus e cinema. A divulgação, porém, acontece de forma fragmentada em perfis de redes sociais, grupos de mensagens e canais descentralizados. Moradores e turistas perdem atrações; produtores independentes perdem alcance.</p>
  <p>O IlhaRolê responde com uma agenda unificada e colaborativa: busca textual, filtros simultâneos por bairro, categoria e período, mapa interativo, favoritos, agenda pessoal, avaliações pós-evento, notificações e denúncias. O produtor publica e gerencia seus próprios eventos; o público descobre e organiza o que quer ver.</p>

  <h3>1.2 Personas</h3>
  <div class="grid-3">
    <div class="box" style="margin:0">
      <p class="eyebrow">Marina · 24 anos</p>
      <p><strong>Moradora e espectadora.</strong> Quer descobrir opções acessíveis no Centro Histórico aos fins de semana. Hoje depende de stories voláteis e grupos de mensagens.</p>
    </div>
    <div class="box" style="margin:0">
      <p class="eyebrow">Carlos · 38 anos</p>
      <p><strong>Produtor cultural.</strong> Quer divulgar datas, locais e horários para quem busca cultura local. Hoje compete com algoritmos e alcança pouco além da base fixa.</p>
    </div>
    <div class="box" style="margin:0">
      <p class="eyebrow">Lucas · 31 anos</p>
      <p><strong>Turista.</strong> Quer encontrar atrações próximas ao bairro onde está hospedado, com indicação visual no mapa. Hoje busca no Google sem conhecer os polos culturais.</p>
    </div>
  </div>

  <h3>1.3 Integrantes e papéis</h3>
  <table>
    <tr><th>Integrante</th><th>Matrícula</th><th>Papel na equipe</th></tr>
    <tr><td>Emanuel Lopes Silva</td><td>20250071189</td><td>Product Owner · requisitos, apresentação e integração</td></tr>
    <tr><td>José Nunes de Sousa Neto</td><td>20250071231</td><td>Arquitetura de software · modelagem e integração back-end</td></tr>
    <tr><td>Josuel Pinheiro Barros Junior</td><td>20250071240</td><td>Desenvolvedor front-end · UI, estilos e identidade Cordel</td></tr>
    <tr><td>Leonidas Ferreira da Silva Serra</td><td>20250013514</td><td>Engenheiro de banco de dados · PostgreSQL, migrações e seeds</td></tr>
    <tr><td>Marcos Vinicius Jansem Oliveira</td><td>20250071278</td><td>Desenvolvedor back-end · API, regras de negócio e segurança</td></tr>
    <tr><td>Thales Aymar Fortes de Souza</td><td>2021018145</td><td>QA e testes · requisitos não funcionais e validação</td></tr>
  </table>

  <h3>1.4 Escopo entregue</h3>
  <div class="grid-2">
    <div>
      <h4>Entra</h4>
      <ul>
        <li>Cadastro, login, logout, perfil, bairro, bio e interesses.</li>
        <li>Publicação de eventos com data futura, categoria, local, mapa e capa.</li>
        <li>Feed com busca textual e filtros simultâneos.</li>
        <li>Ficha do evento com mapa, situação, organizador e compartilhamento.</li>
        <li>Favoritos e agenda pessoal cronológica.</li>
        <li>Avaliações de eventos realizados, com nota e comentário.</li>
        <li>Notificações de novos eventos, alterações e cancelamentos.</li>
        <li>Denúncias de eventos e comentários, com moderação.</li>
      </ul>
    </div>
    <div>
      <h4>Não entra</h4>
      <ul>
        <li>Pagamentos ou bilheteria: o produto é guia informativo, não vende ingressos.</li>
        <li>Chat ou mensageria direta entre organizadores e público.</li>
        <li>Hospedagem própria de tiles de mapa; usa Leaflet com CARTO/OpenStreetMap.</li>
        <li>Moderação administrativa automatizada por IA; a fila é humana.</li>
        <li>Envio real de e-mail em produção sem configuração SMTP.</li>
      </ul>
    </div>
  </div>

  <h3>1.5 Números da entrega</h3>
  <div class="grid-4">
    <div class="kpi"><b>40</b><span>Eventos no catálogo de demonstração</span></div>
    <div class="kpi"><b>20</b><span>Bairros de São Luís mapeados</span></div>
    <div class="kpi"><b>10</b><span>Categorias culturais</span></div>
    <div class="kpi"><b>12</b><span>Eventos no seed da API</span></div>
  </div>
  <div class="grid-4" style="margin-top:2.5mm">
    <div class="kpi"><b>10</b><span>Rotas principais (+ estado 404)</span></div>
    <div class="kpi"><b>7</b><span>Abas na central do perfil</span></div>
    <div class="kpi"><b>36</b><span>Visitas na auditoria responsiva</span></div>
    <div class="kpi"><b>0</b><span>Falhas na auditoria de layout</span></div>
  </div>

  <div class="footer-note">Documento gerado a partir do código e das capturas da versão v1.0. Os números de teste e auditoria correspondem à execução de 04/12/2026.</div>
</section>

<section class="section">
  <p class="eyebrow">Seção 2</p>
  <h2><span class="num">02</span>Arquitetura, stack e execução</h2>

  <h3>2.1 Visão de arquitetura</h3>
  <p>A aplicação segue a separação SPA / API REST / banco relacional. O navegador executa a SPA React; a API FastAPI concentra autenticação, regras de negócio e persistência; o PostgreSQL guarda usuários, eventos, categorias, favoritos, avaliações, notificações, preferências, denúncias e tokens de recuperação. O Docker Compose orquestra os três serviços e o Caddy fornece HTTPS no ambiente de produção local.</p>
  <table>
    <tr><th>Camada</th><th>Tecnologia</th><th>Responsabilidade</th></tr>
    <tr><td>Interface</td><td>React 19, TypeScript, Vite 8, Tailwind 4</td><td>Rotas, estado, formulários, acessibilidade, temas Cordel/Tinta</td></tr>
    <tr><td>Mapa</td><td>Leaflet 1.9, CARTO, OpenStreetMap</td><td>Pinos por categoria, prévia, geolocalização, distância e camadas</td></tr>
    <tr><td>API</td><td>FastAPI, Pydantic, SQLAlchemy assíncrono</td><td>Contratos REST, validação, regras de negócio e serialização</td></tr>
    <tr><td>Segurança</td><td>JWT HS256, Argon2, rate limit</td><td>Sessão, hash de senha, revogação de tokens e proteção de login</td></tr>
    <tr><td>Banco</td><td>PostgreSQL 16, asyncpg</td><td>Integridade, unicidade, índices, busca full-text e auditoria</td></tr>
    <tr><td>Infra</td><td>Docker Compose, Caddy, Vercel, GitHub Actions</td><td>Ambiente reproduzível, HTTPS, deploy e integração contínua</td></tr>
  </table>

  <h3>2.2 Estrutura do código</h3>
  <table>
    <tr><th>Pasta</th><th>Conteúdo</th></tr>
    <tr><td><code>frontend/</code></td><td>Aplicação oficial React/Vite, páginas, componentes, estilos, dados de demonstração e testes Vitest</td></tr>
    <tr><td><code>backend/</code></td><td>API FastAPI, routers, services, repositories, schemas, segurança e testes pytest</td></tr>
    <tr><td><code>devops/</code></td><td>Dockerfiles, Compose, Caddy, migrações, seeds e scripts de banco</td></tr>
    <tr><td><code>design_cordel/</code></td><td>Protótipo independente que originou a direção visual Cordel</td></tr>
    <tr><td><code>openspec/</code></td><td>Especificações e histórico de mudanças do projeto</td></tr>
    <tr><td><code>documentos/</code></td><td>PRD, documentos iniciais e materiais de referência</td></tr>
  </table>

  <h3>2.3 Como executar</h3>
  <div class="box">
    <p><strong>Stack completa (recomendado).</strong> Copie <code>devops/.env.example</code> para <code>devops/.env</code>, ajuste as senhas e o <code>JWT_SECRET</code>, e execute:</p>
    <p><code>docker compose -f devops/docker-compose.yml up --build -d</code><br>
    <code>./devops/scripts/db-migrate.sh</code><br>
    <code>./devops/scripts/db-seed.sh</code></p>
    <p>Front-end: <code>http://localhost:5173</code> · API: <code>http://localhost:8000</code> · Swagger: <code>http://localhost:8000/docs</code>. Conta de demonstração: <code>produtor@example.com</code> / <code>demo1234</code>.</p>
  </div>
  <div class="box">
    <p><strong>Somente front-end (modo demonstração).</strong> Em <code>frontend/</code>, execute <code>npm install</code> e <code>npm run dev</code>. Sem <code>VITE_API_URL</code>, o app usa o catálogo local de 40 eventos e mantém a sessão no <code>localStorage</code>; com a API disponível, passa a consumir os dados reais.</p>
    <p><strong>Testes.</strong> <code>npm test</code> e <code>npm run build</code> no front-end; <code>pytest -q</code> no back-end (com <code>TEST_DATABASE_URL</code> para a suíte de integração).</p>
  </div>

  <h3>2.4 Modos de execução</h3>
  <p>O produto foi desenhado para funcionar em dois modos complementares. No <strong>modo integrado</strong>, a SPA consome a API e o PostgreSQL; é o modo usado no Docker e o que comprova os contratos REST, a autenticação JWT e a persistência. No <strong>modo demonstração</strong>, o front-end usa um catálogo local e uma sessão de demonstração; é útil para apresentar a interface sem infraestrutura e para os testes de componente. As capturas deste relatório usam o modo demonstração para cobrir todos os estados; a seção 5 mostra o modo integrado em execução.</p>

  <h3>2.5 Decisões técnicas</h3>
  <ul>
    <li><strong>React + Vite:</strong> componentes reativos para busca, filtros e mapa; build rápido e divisão de código por rota.</li>
    <li><strong>FastAPI + SQLAlchemy assíncrono:</strong> contratos tipados, validação Pydantic, documentação OpenAPI automática e boa produtividade para as regras de negócio.</li>
    <li><strong>PostgreSQL:</strong> integridade referencial, unicidade, transações ACID, busca full-text e recursos de analytics.</li>
    <li><strong>Leaflet + CARTO/OpenStreetMap:</strong> mapa interativo sem custo proprietário, com camadas e temas.</li>
    <li><strong>Identidade Cordel:</strong> diferencia o produto da estética genérica de agenda cultural e conecta a interface à cultura maranhense.</li>
    <li><strong>Docker Compose:</strong> ambiente reproduzível com banco, API e web; facilita a avaliação e o deploy.</li>
  </ul>
</section>

<section class="section">
  <p class="eyebrow">Seção 3</p>
  <h2><span class="num">03</span>Requisitos funcionais e não funcionais</h2>

  <h3>3.1 Matriz de requisitos funcionais</h3>
  <p>Os 15 requisitos do PRD estão concluídos. A coluna de prioridade destaca os sete essenciais; a coluna de evidência aponta as figuras e os testes que comprovam cada item.</p>
  <table class="compact">
    <tr><th>RF</th><th>Prioridade</th><th>Requisito e critério de aceite</th><th>Status</th><th>Evidência</th></tr>
    {rf_table()}
  </table>

  <div class="box box--green">
    <p><strong>Resultado:</strong> 7 de 7 requisitos essenciais (100%) e 15 de 15 requisitos funcionais concluídos. Os critérios de aceite de e-mail duplicado, data futura, 404, unicidade de favorito, avaliação única, cancelamento sem exclusão, link de recuperação e denúncia sem exposição do denunciante estão cobertos por testes de back-end e por estados de interface.</p>
  </div>

  <h3>3.2 Requisitos não funcionais</h3>
  <table class="compact">
    <tr><th>RNF</th><th>Qualidade</th><th>Como foi tratada e verificada</th><th>Status</th></tr>
    {rnf_table()}
  </table>

  <h3>3.3 Rastreabilidade rota ↔ requisito</h3>
  <table class="compact">
    <tr><th>Rota</th><th>Tela</th><th>RFs atendidos</th></tr>
    {routes_html}
  </table>

  <h3>3.4 Cobertura de testes por requisito essencial</h3>
  <table class="compact">
    <tr><th>RF essencial</th><th>Testes de back-end</th><th>Testes/evidências de front-end</th></tr>
    <tr><td>RF01a</td><td><code>test_auth</code>, <code>test_sessions</code>, <code>test_login_rate_limit</code></td><td><code>LoginPage.test.tsx</code>, <code>localAuth.test.ts</code>, figuras 16–17</td></tr>
    <tr><td>RF02</td><td><code>test_events</code> (criação, data futura, vínculo)</td><td><code>OrganizerPage.test.tsx</code>, figuras 24–26</td></tr>
    <tr><td>RF03</td><td><code>test_events</code> (busca, filtros, período)</td><td><code>FeedPage.test.tsx</code>, <code>urlFilters.test.ts</code>, figuras 4–6</td></tr>
    <tr><td>RF04</td><td><code>test_events</code> (detalhe, 404, status)</td><td><code>EventDetailsPage.test.tsx</code>, <code>EventMap.test.tsx</code>, figuras 7–13</td></tr>
    <tr><td>RF05</td><td><code>test_interactions</code> (favoritar/desfavoritar, duplicidade)</td><td><code>FeedPage.test.tsx</code>, <code>persistence.test.ts</code>, figuras 4, 22</td></tr>
    <tr><td>RF07</td><td><code>test_events</code> (edição/cancelamento, permissão)</td><td><code>OrganizerPage.test.tsx</code>, <code>ProfilePage.test.tsx</code>, figuras 24, 31</td></tr>
    <tr><td>RF10</td><td><code>test_interactions</code> (agenda ordenada)</td><td><code>AgendaPage</code>, <code>ProfilePage.test.tsx</code>, figuras 22–23</td></tr>
  </table>
</section>

<section class="section">
  <p class="eyebrow">Seção 4</p>
  <h2><span class="num">04</span>Catálogo de telas e estados</h2>
  <p class="lead">As 45 capturas a seguir foram produzidas em 04/12/2026 a partir da aplicação em execução. As telas desktop usam 1440 × 900; as telas mobile usam 390 × 844. Cada ficha descreve o que a tela é, o que ela faz e quais requisitos ela comprova.</p>
  <div class="box">
    <p><strong>Como ler as fichas.</strong> O selo no topo indica os RFs atendidos. “O que é” descreve a tela ou o estado; “O que faz” explica a interação e as regras; “RFs e verificação” indica como conferir o comportamento. As figuras 1–40 usam o catálogo local de demonstração (40 eventos); as figuras 41–45 usam a API e o PostgreSQL em execução no Docker.</p>
  </div>

  <h3>4.1 Descoberta, evento e conta</h3>
  {screens_1}

  <h3>4.2 Acesso, cadastro e perfil de visitante</h3>
  {screens_2}

  <h3>4.3 Área autenticada</h3>
  {screens_3}

  <h3>4.4 Identidade, responsividade e modo integrado</h3>
  {screens_4}
  {screens_5}
</section>

<section class="section">
  <p class="eyebrow">Seção 5</p>
  <h2><span class="num">05</span>Verificação integrada</h2>

  <h3>5.1 Ambiente executado</h3>
  <p>A verificação final foi feita com a stack Docker em execução: <code>ilharole-db</code>, <code>ilharole-api</code> e <code>ilharole-web</code> saudáveis. A API respondeu <code>{{"status":"ok","database":"connected"}}</code> em <code>/health</code>; o front-end respondeu 200 em <code>localhost:5173</code>; o Swagger ficou disponível em <code>/docs</code>.</p>
  <table>
    <tr><th>Serviço</th><th>Endereço</th><th>Verificação</th></tr>
    <tr><td>web</td><td>http://localhost:5173</td><td>HTTP 200 · SPA React/Vite</td></tr>
    <tr><td>api</td><td>http://localhost:8000</td><td><code>/health</code> 200 com banco conectado</td></tr>
    <tr><td>docs</td><td>http://localhost:8000/docs</td><td>Swagger UI com os grupos de rotas</td></tr>
    <tr><td>db</td><td>localhost:5432</td><td>PostgreSQL 16 · migrações e seed aplicados</td></tr>
  </table>

  <h3>5.2 Evidências do modo integrado</h3>
  <p>As figuras 41–45 mostram a aplicação consumindo a API real: o Feed com 12 eventos do seed, o Perfil autenticado por JWT, a área do organizador, uma ficha de evento com UUID e a documentação OpenAPI.</p>
  <div class="figure-row">
    <figure><img src="prints/39_api_feed.png" alt="Feed integrado"><figcaption>Figura 41 — Feed com dados da API</figcaption></figure>
    <figure><img src="prints/40_api_perfil.png" alt="Perfil integrado"><figcaption>Figura 42 — Perfil autenticado na API</figcaption></figure>
  </div>
  <div class="figure-row">
    <figure><img src="prints/41_api_organizador.png" alt="Organizador integrado"><figcaption>Figura 43 — Organizador com dados da API</figcaption></figure>
    <figure><img src="prints/43_api_docs.png" alt="Swagger"><figcaption>Figura 45 — Swagger UI da API</figcaption></figure>
  </div>

  <h3>5.3 Testes automatizados</h3>
  <table>
    <tr><th>Suíte</th><th>Comando</th><th>Resultado</th></tr>
    <tr><td>Front-end (Vitest)</td><td><code>npm test</code> em <code>frontend/</code></td><td><strong>124 testes</strong> em 22 arquivos · todos aprovados</td></tr>
    <tr><td>Back-end (pytest)</td><td><code>pytest -q</code> com <code>TEST_DATABASE_URL</code></td><td><strong>172 testes</strong> · todos aprovados</td></tr>
    <tr><td>Build</td><td><code>npm run build</code></td><td><code>tsc --noEmit</code> + Vite · build limpo</td></tr>
    <tr><td>Total</td><td>—</td><td><strong>296 testes aprovados</strong></td></tr>
  </table>
  <p>Os testes de back-end cobrem autenticação, sessões, rate limit, recuperação de senha, contrato OpenAPI, eventos, interações, moderação, auditoria/privacidade, mailer, segurança e configuração. A suíte de integração recria o schema a partir das migrações e exercita os fluxos com PostgreSQL real; a suíte unitária roda sem banco.</p>

  <h3>5.4 Auditoria de responsividade e acessibilidade</h3>
  <p>Foram auditadas 12 rotas em três larguras (360, 768 e 1366 px), totalizando 36 visitas. Em cada visita foram verificados overflow horizontal, quantidade de <code>h1</code>, IDs duplicados, imagens sem <code>alt</code>, campos sem rótulo e botões sem nome acessível. O resultado foi <strong>0 falhas</strong>.</p>
  <table class="compact">
    <tr><th>Largura</th><th>Rotas</th><th>Overflow</th><th>IDs duplicados</th><th>Imagens sem alt</th><th>Campos sem rótulo</th><th>Botões sem nome</th></tr>
    <tr><td>360 px</td><td>12</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
    <tr><td>768 px</td><td>12</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
    <tr><td>1366 px</td><td>12</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
  </table>

  <h3>5.5 Desempenho local</h3>
  <p>Em 30 requisições consecutivas a <code>GET /api/eventos</code>, com 12 eventos no banco, a mediana foi de <strong>13,5 ms</strong> e o p95 de <strong>34,8 ms</strong>; o máximo de 337,8 ms ocorreu na primeira requisição, com aquecimento de conexão. O critério de 500 ms do RNF01 foi atendido nesse cenário local. O cenário de carga com 1.000 eventos e 10 usuários concorrentes não foi executado nesta entrega e permanece como verificação de produção.</p>

  <h3>5.6 Limitações e próximos passos</h3>
  <ul>
    <li><strong>E-mail real:</strong> a recuperação de senha usa SMTP configurável; sem <code>SMTP_HOST</code>, a API registra aviso e, em <code>DEBUG</code>, devolve o token para teste.</li>
    <li><strong>Upload de mídia:</strong> a capa do evento usa imagens locais ou URL; o upload binário para storage não faz parte desta entrega.</li>
    <li><strong>Moderação:</strong> a fila administrativa existe na API; a interface de moderação é operada via Swagger/API.</li>
    <li><strong>Carga:</strong> o teste de 1.000 eventos/10 usuários do RNF01 deve ser executado em ambiente de produção.</li>
  </ul>
</section>

<section class="section">
  <p class="eyebrow">Seção 6</p>
  <h2><span class="num">06</span>Conformidade com a entrega</h2>

  <h3>6.1 Checklist do enunciado</h3>
  <table>
    <tr><th>Item exigido</th><th>Status</th><th>Evidência</th></tr>
    <tr><td>Um único arquivo <code>.zip</code> com <code>relatorio.pdf</code>, <code>codigo/</code> e <code>repositorio.txt</code></td><td><span class="badge badge--green">Atendido</span></td><td>Pacote <code>IlhaRole_Entrega4.zip</code> na raiz da entrega</td></tr>
    <tr><td>Relatório com capturas de cada tela ou estado e descrição de telas, funções e RFs</td><td><span class="badge badge--green">Atendido</span></td><td>Seção 4 · 45 figuras comentadas</td></tr>
    <tr><td>PRD final no relatório</td><td><span class="badge badge--green">Atendido</span></td><td>Anexo A · PRD v2 consolidado</td></tr>
    <tr><td>Pasta <code>codigo/</code> com o código-fonte, sem <code>node_modules</code> nem <code>.git</code></td><td><span class="badge badge--green">Atendido</span></td><td><code>codigo/</code> com frontend, backend, devops e openspec</td></tr>
    <tr><td><code>repositorio.txt</code> com o link público</td><td><span class="badge badge--green">Atendido</span></td><td><a href="https://github.com/EmanuelSilva69/IlhaRol-">github.com/EmanuelSilva69/IlhaRol-</a></td></tr>
    <tr><td>Nome completo de todos os integrantes no PDF</td><td><span class="badge badge--green">Atendido</span></td><td>Capa e seção 1.3 · seis nomes</td></tr>
    <tr><td>100% dos requisitos essenciais funcionando</td><td><span class="badge badge--green">Atendido</span></td><td>Seção 3 · 7/7 essenciais e 296 testes</td></tr>
    <tr><td>Versão final marcada com a tag <code>v1.0</code></td><td><span class="badge badge--green">Atendido</span></td><td>Tag <code>v1.0</code> no repositório; commit de entrega</td></tr>
    <tr><td>Sem alterações após o prazo</td><td><span class="badge badge--green">Atendido</span></td><td>Pacote e tag congelados em 04/12/2026</td></tr>
  </table>

  <h3>6.2 Conteúdo do pacote</h3>
  <table>
    <tr><th>Arquivo/pasta</th><th>Descrição</th></tr>
    <tr><td><code>relatorio.pdf</code></td><td>Este documento, com 45 capturas, matriz de RFs, verificação e PRD final</td></tr>
    <tr><td><code>codigo/</code></td><td>Código-fonte completo, sem <code>node_modules</code>, <code>.git</code>, caches, <code>dist</code> ou <code>.env</code> reais</td></tr>
    <tr><td><code>repositorio.txt</code></td><td>Link do repositório público</td></tr>
  </table>

  <h3>6.3 Como avaliar em cinco minutos</h3>
  <ol>
    <li>Abra <code>relatorio.pdf</code> e percorra a seção 4 para ver todas as telas e estados.</li>
    <li>Confira a matriz da seção 3 e os resultados de teste da seção 5.</li>
    <li>Execute a stack com <code>docker compose -f devops/docker-compose.yml up --build -d</code>, rode migrações e seed e acesse <code>localhost:5173</code>.</li>
    <li>Entre com <code>produtor@example.com</code> / <code>demo1234</code> e teste feed, mapa, evento, agenda, organizador, perfil e denúncia.</li>
    <li>Consulte <code>/docs</code> para os contratos REST e o README para os comandos completos.</li>
  </ol>

  <div class="box box--green">
    <p><strong>Declaração de entrega.</strong> A equipe declara que o conteúdo deste pacote corresponde à versão <code>v1.0</code> do repositório público, que os sete requisitos essenciais estão funcionando e que não haverá alterações após o prazo. O pacote foi gerado em 04/12/2026.</p>
  </div>
</section>

<section class="section">
  <p class="eyebrow">Anexo A</p>
  <h2><span class="num">A</span>PRD final</h2>
  <p class="lead">Documento de produto consolidado (v2 do PRD), congelado na entrega v1.0 do produto. O texto abaixo preserva as decisões de visão, escopo, requisitos, histórias, fluxos, dados, arquitetura, sprints, riscos e equipe.</p>
  <div class="prd">
    {prd_html()}
  </div>
</section>

<section class="section">
  <p class="eyebrow">Anexo B</p>
  <h2><span class="num">B</span>Reprodução e estrutura</h2>

  <h3>B.1 Comandos</h3>
  <div class="box">
    <p><strong>Stack completa</strong></p>
    <p><code>cp devops/.env.example devops/.env</code><br>
    <code>docker compose -f devops/docker-compose.yml up --build -d</code><br>
    <code>./devops/scripts/db-migrate.sh</code><br>
    <code>./devops/scripts/db-seed.sh</code></p>
    <p><strong>Front-end</strong></p>
    <p><code>cd frontend &amp;&amp; npm install &amp;&amp; npm run dev</code><br>
    <code>npm test</code><br>
    <code>npm run build</code></p>
    <p><strong>Back-end</strong></p>
    <p><code>docker compose -f devops/docker-compose.yml run --rm api pytest -q</code></p>
  </div>

  <h3>B.2 Contas e endereços</h3>
  <table>
    <tr><th>Item</th><th>Valor</th></tr>
    <tr><td>Front-end local</td><td><code>http://localhost:5173</code></td></tr>
    <tr><td>API local</td><td><code>http://localhost:8000</code></td></tr>
    <tr><td>Swagger</td><td><code>http://localhost:8000/docs</code></td></tr>
    <tr><td>Aplicação publicada</td><td><code>https://ilharole.vercel.app</code></td></tr>
    <tr><td>Conta demo (produtor)</td><td><code>produtor@example.com</code> / <code>demo1234</code></td></tr>
    <tr><td>Conta demo (espectadora)</td><td><code>ana@example.com</code> / <code>demo1234</code></td></tr>
  </table>

  <h3>B.3 Estrutura do ZIP</h3>
  <pre class="mono" style="font-size:8pt;line-height:1.5;background:#f7efdf;border:1px solid var(--line);padding:3mm;white-space:pre-wrap">IlhaRole_Entrega4.zip
├── relatorio.pdf
├── repositorio.txt
└── codigo/
    ├── README.md
    ├── backend/
    ├── devops/
    ├── frontend/
    └── openspec/</pre>

  <h3>B.4 Observações finais</h3>
  <p>O código enviado em <code>codigo/</code> é uma cópia do repositório na tag <code>v1.0</code>, sem <code>node_modules</code>, <code>.git</code>, <code>dist</code>, caches ou arquivos <code>.env</code> reais. O protótipo <code>design_cordel/</code> e os documentos iniciais permanecem disponíveis no repositório público. O relatório foi gerado a partir das capturas da aplicação em execução e dos resultados de teste de 04/12/2026. Dúvidas sobre a execução podem ser resolvidas pelo README da raiz e pelos READMEs de <code>frontend/</code>, <code>backend/</code> e <code>devops/</code>.</p>

  <h3>B.5 Ficha técnica do documento</h3>
  <table class="compact">
    <tr><th>Item</th><th>Detalhe</th></tr>
    <tr><td>Documento</td><td>Relatório técnico de entrega e PRD final · IlhaRolê v1.0</td></tr>
    <tr><td>Autoria</td><td>Equipe IlhaRolê · Engenharia da Computação · UFMA</td></tr>
    <tr><td>Capturas</td><td>Playwright 1.x · Chromium · 1440 × 900 (desktop) e 390 × 844 (mobile)</td></tr>
    <tr><td>Composição</td><td>HTML + CSS para impressão, PDF/A4 gerado por Chromium e numerado com PyMuPDF</td></tr>
    <tr><td>Tipografia</td><td>Archivo (títulos), Bitter (texto) e IBM Plex Mono (dados e legendas)</td></tr>
    <tr><td>Ambiente</td><td>Windows 11 · Node.js 24 · Python 3.12 · Docker 29 · PostgreSQL 16</td></tr>
    <tr><td>Verificação</td><td>124 testes de front-end · 172 testes de back-end · build limpo · auditoria em 36 visitas</td></tr>
    <tr><td>Data de fechamento</td><td>04 de dezembro de 2026</td></tr>
  </table>

  <div class="footer-note">IlhaRolê · Entrega final v1.0 · Universidade Federal do Maranhão · Desenvolvimento Web · 04/12/2026</div>
</section>

</body>
</html>
"""
    html_doc = re.sub(
        r"(<table[^>]*>)\s*(<tr>.*?</tr>)",
        lambda m: f"{m.group(1)}<thead>{m.group(2)}</thead><tbody>",
        html_doc,
        flags=re.S,
    ).replace("</table>", "</tbody></table>")

    OUT.write_text(html_doc, encoding="utf-8")
    print(f"HTML gerado: {OUT} ({len(html_doc):,} caracteres)")


if __name__ == "__main__":
    build()
