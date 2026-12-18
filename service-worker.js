"use strict";

// Altere a versão ao publicar mudanças nos arquivos essenciais.
const CACHE_NAME = "diario-de-bordo-shell-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((chaves) => Promise.all(
        chaves.filter((chave) =>
          chave.startsWith("diario-de-bordo-shell-") && chave !== CACHE_NAME
        ).map((chave) => caches.delete(chave))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (evento) => {
  const requisicao = evento.request;
  if (requisicao.method !== "GET") return;
  if (new URL(requisicao.url).origin !== self.location.origin) return;

  if (requisicao.mode === "navigate") {
    evento.respondWith(
      fetch(requisicao).catch(async () => {
        return (await caches.match(requisicao)) ||
          caches.match(new URL("./index.html", self.registration.scope).href);
      })
    );
    return;
  }

  evento.respondWith(
    caches.match(requisicao).then((salvo) => salvo || fetch(requisicao))
  );
});
