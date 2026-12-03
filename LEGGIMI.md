# Cuoio e Pelle Fai da Tre

Estrai l’archivio. Su Windows, fai doppio clic su **Apri il sito con musica.cmd** per aprire la copia locale in una finestra dedicata di Chrome con avvio automatico della musica, anche al ricaricamento. Serve Google Chrome. La finestra usa un profilo separato e le impostazioni del profilo Chrome abituale restano intatte.

Puoi anche aprire `index.html` direttamente nel browser. Conserva tutti i file nelle posizioni indicate.

```text
cuoio-e-pelle/
├── index.html       Pagina, menu, catalogo e contatti
├── stili.css        Palette, tipografia e impaginazione responsive
├── script.js        Filtri, riproduzione audio e gestione dei video
├── Apri il sito con musica.cmd
├── LEGGIMI.md
└── assets/
    ├── marchio.svg
    ├── banco.jpg
    ├── pochette-bianca.png
    ├── borsa-avorio.jpeg
    ├── borsa-rossa.jpeg
    ├── borsa-miele.jpeg
    ├── finitura.jpg
    ├── materiali.jpg
    ├── dal-banco.mp4
    └── vida-loca.mp3
```

## Foto, video e prodotti

Le foto della Pochette Bianca e delle borse Avorio, Rossa e Miele sono quelle fornite dall’utente. I nomi delle tre borse e le loro descrizioni si basano sui dettagli visibili nelle immagini. Il catalogo mostra quattro prodotti, con le fotografie intere in una griglia a due colonne su PC e a una colonna sugli smartphone più piccoli.

Le immagini del banco di lavoro e dei materiali sono illustrative. Il breve video muto mostra tre immagini generate della lavorazione in sequenza. Sostituisci questi contenuti dimostrativi con il tuo materiale e aggiorna i testi, le etichette e gli attributi `alt` in `index.html`.

- Per un nuovo prodotto, duplica una scheda `<article class="product">` nel catalogo e modifica foto, titolo e descrizione. Il filtro legge `data-media="foto"` o `data-media="video"`.
- Per un video, sostituisci il file `assets/dal-banco.mp4` o modifica lo `src` del tag `<video>`. Aggiorna `poster`, durata e descrizione. Per un filmato parlato, aggiungi una traccia di sottotitoli con `<track kind="captions" srclang="it" src="assets/sottotitoli.vtt" label="Italiano">`.
- Per un pezzo in vendita, sostituisci `href="#contatti"` sulla sua scheda con il link del singolo annuncio e aggiorna il testo del pulsante e il suo `aria-label`.

## Audio

Il sito include il file fornito di [Ramzuto – Vida Loca (432 hertz)](https://www.youtube.com/watch?v=njFbNeGuPQQ) in `assets/vida-loca.mp3`, con il volume della copia ridotto di circa 18 dB. Il pulsante **Audio** permette di interrompere e riprendere la musica. Anche l’avvio di un video del catalogo mette in pausa il brano. Se il file audio è indisponibile, il sito mostra il link a YouTube.

Per chi apre `index.html` direttamente o visita il sito online, l’avvio automatico con audio dipende dal browser del visitatore. Se il browser lo blocca, il sito riprova al primo clic o tocco sulla pagina.

All’apertura, i testi della home appaiono in sequenza e la foto del banco di lavoro si svela con una transizione. Il sito rispetta la preferenza del dispositivo per ridurre le animazioni.

## Vinted e contatti

I pulsanti puntano al profilo Vinted condiviso per **alban323**. Il tasto “Scrivici su Vinted” porta allo stesso profilo, da cui si può aprire un annuncio per inviare un messaggio. Se vuoi usare una tua email, in `index.html` sostituisci l’indirizzo del link `id="contact-link"` con `mailto:` seguito dal tuo indirizzo e aggiorna l’etichetta del tasto.

Per pubblicare il sito, carica `index.html`, `stili.css`, `script.js` e la cartella `assets/` su un servizio di hosting statico. Gli acquisti si concludono su Vinted.
