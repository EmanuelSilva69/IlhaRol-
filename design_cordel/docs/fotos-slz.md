# Fotos de São Luís

Esta pasta contém as **34 fotos** usadas pela home editorial e pelo feed do
`design_cordel`. Todas vieram do Wikimedia Commons sob licenças livres (CC0,
domínio público, CC BY ou CC BY-SA).

O crédito completo de cada arquivo está em:

- `src/data/photoCredits.ts`
- rota `#/creditos` do site

## Como trocar uma foto

1. Salve o novo arquivo aqui, de preferência em WebP.
2. Atualize o `src` correspondente em `src/data/slzMedia.ts`.
3. Atualize autor, licença e link em `src/data/photoCredits.ts`.
4. Mantenha o `alt`, o `aspect` e a proporção recomendada.

## Proporções recomendadas

| Bloco | Proporção | Resolução | Peso |
| --- | --- | --- | --- |
| Hero | 16:9 | 2400×1350 | ≤ 350 KB |
| Rolês em destaque | 16:10 | 1600×1000 | ≤ 250 KB |
| Circuitos | 4:5 | 1200×1500 | ≤ 250 KB |
| Cena independente | 4:5 | 1000×1250 | ≤ 200 KB |
| Galeria viva | 3:4 | 900×1200 | ≤ 180 KB |
| Portal final | 2:1 | 2400×1200 | ≤ 350 KB |

Formatos: WebP ou AVIF, espaço de cor sRGB. Evite texto queimado na imagem e
não recorte pessoas sem autorização.

## Cuidados

- As imagens atuais são de terceiros: mantenha o crédito e a licença.
- Se substituir por foto própria, atualize o crédito para o novo autor.
- O componente `Photo` tem fallback em CSS, então um arquivo ausente não
  quebra o layout — mas gera 404 no console, por isso o teste `npm test`
  confere se todos os `src` existem.
