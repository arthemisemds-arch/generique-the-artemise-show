# generique-the-artemise-show

Générique officiel de **THE ARTEMISE SHOW** (YouTube), 18 secondes, 16:9.

## État
Deux directions visuelles attendent une validation : **A**, le collier de perles ; **B**, le plateau de télé-réalité.
Les emplacements « ton plan ici » attendent les vraies vidéos.

| Temps | Partie | Change à chaque épisode ? |
|---|---|---|
| 0 à 4 s | Ouverture et narratrice | oui |
| 4 à 9 s | Montage lifestyle | images remplaçables |
| 9 à 15 s | Titre THE ARTEMISE SHOW | non |
| 15 à 18 s | Titre de l'épisode | oui |

## Dossiers
- `eng/` : images. `main.js` est la version 18 s, `main_v1.js` la première maquette de 15 s, `shot.js` exporte les images.
- `aud/` : partition (`music18.py`), mixage (`mix18.py`), voix (`v3.py`), pistes MIDI (`partition/`).
- `audio/` : musique seule (`music18.wav`) et musique avec bruitages (`musique.wav`).
- `page/` : page de storyboard de la première maquette.

## Fabriquer une vidéo
Il faut Node, Playwright avec Chromium, ffmpeg, fluidsynth et la banque de sons `musescore-general-soundfont`,
Python avec `numpy soundfile librosa pedalboard pyloudnorm mido kokoro-onnx` (et `faster-whisper` pour `check.py`).
La voix demande `voice/kokoro.onnx` et `voice/voices.bin`, à prendre dans les publications de `thewh1teagle/kokoro-onnx` (`model-files-v1.0`).

Les photos ne sont pas dans ce dépôt public : placer `portrait.jpg` et `lunettes.jpg` dans `eng/a/`.

```sh
python3 aud/music18.py && python3 aud/v3.py && python3 aud/mix18.py
cd eng && npm ci && npx esbuild main.js --bundle --outfile=bundle.js
node shot.js hB 1920 7 "dir=B&t1=FRIENDSMAS&t2=The Christmas Gathering" 0-432/1
ffmpeg -framerate 24 -i hB/%04d.jpg -i ../aud/dB.wav -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 256k -t 18 generique.mp4
```

Pour un autre épisode, changer `t1` (titre) et `t2` (sous-titre). `dir=A` ou `dir=B` choisit la direction.

## Palette
Bordeaux `#48142F`, rose poudré `#EFAFCB`, rose clair `#F6D3E1`, crème `#F5E9DF`. Titres en Bodoni Moda, textes en Jost (licences dans `eng/a/`).
