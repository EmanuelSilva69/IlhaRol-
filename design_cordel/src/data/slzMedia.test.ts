import { existsSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { PHOTO_CREDITS } from "./photoCredits";
import {
  CIRCUITS,
  GALLERY,
  HERO_PHOTO,
  PORTAL_PHOTO,
  SCENE_PHOTOS,
  SIGNATURE_ITEMS,
} from "./slzMedia";

const ALL_PHOTOS = [
  HERO_PHOTO,
  ...SIGNATURE_ITEMS,
  ...CIRCUITS,
  ...SCENE_PHOTOS,
  ...GALLERY,
  PORTAL_PHOTO,
];

describe("slzMedia", () => {
  it("mantém ids únicos em todas as seções", () => {
    const ids = ALL_PHOTOS.map((photo) => photo.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("descreve todas as fotos em português, sem alt vazio", () => {
    ALL_PHOTOS.forEach((photo) => {
      expect(photo.alt.trim().length).toBeGreaterThan(12);
      expect(photo.recommended).toMatch(/\d+×\d+/);
      expect(photo.aspect).toMatch(/\d+\s*\/\s*\d+/);
    });
  });

  it("aponta para arquivos .webp locais que existem em public/", () => {
    ALL_PHOTOS.forEach((photo) => {
      expect(photo.src).toMatch(/^\/assets\/images\/slz\/.+\.webp$/);
      const file = resolve(process.cwd(), "public", photo.src.replace(/^\//, ""));
      expect(existsSync(file), `arquivo ausente: ${photo.src}`).toBe(true);
    });
  });

  it("credita todas as fotos usadas", () => {
    const photoIds = new Set(ALL_PHOTOS.map((photo) => photo.id));
    const creditIds = new Set(PHOTO_CREDITS.map((credit) => credit.id));
    expect(creditIds).toEqual(photoIds);
  });

  it("entrega os cinco rolês e os seis circuitos previstos", () => {
    expect(SIGNATURE_ITEMS).toHaveLength(5);
    expect(CIRCUITS).toHaveLength(6);
    expect(GALLERY.length).toBeGreaterThanOrEqual(12);
  });
});
