-- Categorias essenciais da aplicacao (sem usuarios/eventos de demonstracao).
-- Idempotente: preserva as categorias cadastradas em bancos existentes.

INSERT INTO app.categories (id, slug, name, description, color, icon, sort_order)
VALUES
    ('10000000-0000-4000-8000-000000000001', 'bumba-meu-boi',       'Bumba Meu Boi',        'Bois, matracas e a festa maranhense.', '#C0392B', 'drum',   1),
    ('10000000-0000-4000-8000-000000000002', 'reggae',              'Música/Reggae',        'Reggae, dub e shows na orla.',         '#27AE60', 'music',  2),
    ('10000000-0000-4000-8000-000000000003', 'teatro',              'Teatro',               'Peças, espetáculos e leituras.',       '#8E44AD', 'mask',   3),
    ('10000000-0000-4000-8000-000000000004', 'gastronomia',         'Gastronomia',          'Sabores e experiências locais.',       '#D35400', 'food',   4),
    ('10000000-0000-4000-8000-000000000005', 'museus',              'Museus',               'Acervos, exposições e visitas.',       '#2980B9', 'museum', 5),
    ('10000000-0000-4000-8000-000000000006', 'tambor-de-crioula',   'Tambor de Crioula',    'Roda, canto e tambor.',                '#E67E22', 'drum',   6),
    ('10000000-0000-4000-8000-000000000007', 'samba-pagode',        'Samba/Pagode',         'Rodas de samba e pagode.',             '#F1C40F', 'music',  7),
    ('10000000-0000-4000-8000-000000000008', 'orla-praia',          'Orla/Praia',           'Esporte, lazer e pôr do sol.',         '#16A085', 'wave',   8),
    ('10000000-0000-4000-8000-000000000009', 'feirinhas-artesanato','Feirinhas/Artesanato', 'Artesanato e cultura popular.',        '#7F8C8D', 'market', 9),
    ('10000000-0000-4000-8000-00000000000a', 'cinema-audiovisual',  'Cinema/Audiovisual',   'Cinema, vídeo e audiovisual.',         '#2C3E50', 'film',  10)
ON CONFLICT (slug) DO NOTHING;
