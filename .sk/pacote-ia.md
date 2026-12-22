# Pacote do projeto "SK-Um-por-Um-22-12-I" para a IA
# 2 arquivos. Cada um começa com ===== ARQUIVO: caminho ===== e vem dentro de um bloco de código.

## Estrutura
```
├── .github/
│   └── workflows/
│       └── apk.yml
├── .sk/
│   └── hub.json
├── android/
│   ├── app/
│   │   ├── src/
│   │   │   └── main/
│   │   │       ├── assets/
│   │   │       │   └── __ponte.js
│   │   │       ├── java/
│   │   │       │   └── app/
│   │   │       │       └── minisk/
│   │   │       │           └── shell/
│   │   │       │               └── MainActivity.java
│   │   │       ├── res/
│   │   │       │   ├── mipmap-xxxhdpi/
│   │   │       │   │   └── ic_launcher.png
│   │   │       │   └── xml/
│   │   │       │       └── rede.xml
│   │   │       └── AndroidManifest.xml
│   │   └── build.gradle
│   ├── build.gradle
│   ├── gradle.properties
│   └── settings.gradle
├── css/
│   └── app.css
├── docs/
│   └── LEIA-ME.md
├── icons/
│   ├── apple-touch-icon.png
│   ├── icon-128.png
│   ├── icon-144.png
│   ├── icon-152.png
│   ├── icon-16.png
│   ├── icon-180.png
│   ├── icon-192.png
│   ├── icon-32.png
│   ├── icon-384.png
│   ├── icon-48.png
│   ├── icon-512.png
│   ├── icon-72.png
│   ├── icon-96.png
│   ├── icon.svg
│   ├── maskable-192.png
│   ├── maskable-512.png
│   └── maskable.svg
├── js/
│   ├── lib/
│   │   └── jszip.min.js
│   ├── 00-base.js
│   ├── 10-projeto.js
│   ├── 20-mapa.js
│   ├── 30-fatiar.js
│   ├── 40-ia.js
│   ├── 41-voz-kit.js
│   ├── 45-rascunho.js
│   ├── 46-molde.js
│   ├── 47-nuvem.js
│   ├── 50-converter.js
│   ├── 55-previa-viva.js
│   ├── 60-previa.js
│   ├── 70-terminal.js
│   └── 99-app.js
├── apk.config.json
├── favicon.ico
├── hub.html
├── hub.webmanifest
├── index.html
├── manifest.json
├── PLANO.md
├── RECEITA.md
└── service-worker.js
```

===== ARQUIVO: .github/workflows/apk.yml =====
```yaml
# Receita para o GitHub montar o APK — gerada pelo painel 📦 APK do Mini SK.
# Nada aqui esconde erro: se um passo falhar, fica VERMELHO e o painel mostra onde.
name: "📦 Gerar APK"

on:
  workflow_dispatch:

permissions:
  contents: write

jobs:
  apk:
    runs-on: ubuntu-latest
    timeout-minutes: 40
    steps:
      - name: "1. Baixar o projeto"
        uses: actions/checkout@v4

      - name: "2. Conferir configuração"
        run: |
          test -f apk.config.json || { echo "::error::Falta o apk.config.json. Use 'Preparar arquivos' no painel 📦 APK."; exit 1; }
          test -f index.html || { echo "::error::Falta o index.html na raiz do projeto."; exit 1; }
          test -f android/app/build.gradle || { echo "::error::Falta a pasta android/. Use 'Preparar arquivos' no painel 📦 APK."; exit 1; }
          jq . apk.config.json

      - name: "3. Instalar Java 17"
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: "17"

      - name: "4. Instalar Gradle"
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: "8.7"

      - name: "5. Chave de assinatura (só na primeira vez)"
        run: |
          if [ -f android/release.keystore ]; then
            echo "Chave já existe — o APK novo instala por cima do antigo."
          else
            keytool -genkeypair -v -keystore android/release.keystore -alias app -keyalg RSA -keysize 2048 -validity 10000 -storepass minisk-apk -keypass minisk-apk -dname "CN=Mini SK, O=App, C=BR"
            git config user.name "github-actions[bot]"
            git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
            git add android/release.keystore
            git commit -m "Chave de assinatura do APK (não apagar)"
            git push
          fi

      - name: "6. Colocar o site dentro do APK"
        run: |
          mkdir -p android/app/src/main/assets/www
          rsync -a --exclude '.git' --exclude '.github' --exclude 'android' --exclude '.sk' --exclude 'apk.config.json' ./ android/app/src/main/assets/www/
          echo "Arquivos dentro do APK: $(find android/app/src/main/assets/www -type f | wc -l)"

      - name: "7. Montar o APK"
        working-directory: android
        run: gradle assembleRelease --no-daemon --stacktrace

      - name: "8. Dar nome ao APK"
        id: apk
        run: |
          NOME=$(jq -r '.arquivo' apk.config.json)
          VER=$(jq -r '.versao' apk.config.json)
          SAIDA="${NOME}-v${VER}.apk"
          cp android/app/build/outputs/apk/release/app-release.apk "$SAIDA"
          ls -la "$SAIDA"
          echo "arquivo=$SAIDA" >> "$GITHUB_OUTPUT"

      - name: "9. Guardar o APK"
        uses: actions/upload-artifact@v4
        with:
          name: apk
          path: ${{ steps.apk.outputs.arquivo }}
          if-no-files-found: error

      - name: "10. Link de download (Releases)"
        uses: softprops/action-gh-release@v2
        with:
          tag_name: apk-${{ github.run_number }}
          name: "APK ${{ steps.apk.outputs.arquivo }}"
          files: ${{ steps.apk.outputs.arquivo }}
```
===== FIM: .github/workflows/apk.yml =====

===== ARQUIVO: manifest.json =====
```json
{
  "name": "SK Um por Um",
  "short_name": "SK Um por Um",
  "description": "SK Um por Um",
  "id": "./app-sk-um-por-um",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "orientation": "any",
  "background_color": "#ffffff",
  "theme_color": "#00ffff",
  "lang": "pt-BR",
  "dir": "ltr",
  "icons": [
    {
      "src": "icons/icon-48.png",
      "sizes": "48x48",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "icons/icon-72.png",
      "sizes": "72x72",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "icons/icon-96.png",
      "sizes": "96x96",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "icons/icon-128.png",
      "sizes": "128x128",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "icons/icon-144.png",
      "sizes": "144x144",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "icons/icon-152.png",
      "sizes": "152x152",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "icons/icon-180.png",
      "sizes": "180x180",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "icons/icon-384.png",
      "sizes": "384x384",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "icons/maskable-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "maskable"
    },
    {
      "src": "icons/maskable-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable"
    },
    {
      "src": "icons/icon.svg",
      "sizes": "any",
      "type": "image/svg+xml",
      "purpose": "any"
    }
  ]
}
```
===== FIM: manifest.json =====

