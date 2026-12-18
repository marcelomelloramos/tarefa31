# Diário de Bordo — Tarefa 31 (EBAC Full Stack)

PWA responsiva em HTML, CSS e JavaScript puro para registrar, visualizar, editar e excluir atividades diárias. Dados ficam no `localStorage` do navegador.

## Funcionalidades

- Registros com título, descrição e data.
- Criar, listar, editar e remover registros.
- Persistência após recarregar a página, no mesmo navegador e dispositivo.
- `manifest.json` com ícones 192×192 e 512×512.
- Service Worker para manter o site acessível sem internet após a primeira visita online.
- Instalação em navegadores compatíveis via `beforeinstallprompt` ou menu do navegador.
- Layout adaptável a celular e desktop.

## Executar localmente

Não precisa instalar pacotes. Na pasta do projeto, execute:

```bash
python3 -m http.server 5500
```

Abra **http://localhost:5500** no Chrome. Não abra `index.html` diretamente por `file://`, porque Service Workers exigem HTTPS ou `localhost`.

## Testar o modo offline

1. Abra a aplicação online e crie uma entrada.
2. Atualize a página pelo menos uma vez para garantir que o Service Worker assumiu o controle.
3. Abra o DevTools (F12) > **Application > Service Workers** e marque **Offline** ou desative a conexão.
4. Atualize a página: a aplicação e as entradas salvas devem continuar disponíveis.
5. Volte a ficar online.

Os registros ficam apenas neste navegador. Limpar os dados do site também apaga os registros; não há sincronização entre aparelhos.

## Verificar instalação e qualidade

- **DevTools > Application > Manifest:** confira nome, ícones, URL inicial e instalação.
- **DevTools > Application > Service Workers:** confirme o registro do worker.
- **DevTools > Lighthouse:** execute as auditorias disponíveis de desempenho e boas práticas. **A categoria específica de PWA foi removida do Lighthouse 12**; use a aba Application para confirmar os requisitos de instalação e cache.
- O botão **Instalar aplicativo** só aparece quando o navegador dispara `beforeinstallprompt`. Em algumas plataformas, a instalação deve ser feita pelo menu do navegador.

## Publicação no GitHub Pages

1. Crie um repositório público, por exemplo `tarefa31`.
2. Envie todos os arquivos, inclusive a pasta `icons/`.
3. Em **Settings > Pages**, selecione **Deploy from a branch**, branch `main`, pasta `/(root)` e salve.
4. O endereço será semelhante a `https://marcelomelloramos.github.io/tarefa31/` quando a publicação terminar.

Usamos URLs relativas (`./`) no manifest, CSS, JavaScript e service worker, permitindo o funcionamento em subdiretórios do GitHub Pages.

## Estrutura

```text
index.html
style.css
script.js
manifest.json
service-worker.js
icons/icon-192.png
icons/icon-512.png
README.md
.gitignore
```

## Observação

Os arquivos do Google Fonts são opcionais e podem não carregar offline na primeira navegação; o CSS utiliza fontes locais alternativas. Os demais recursos necessários estão no cache da aplicação.
