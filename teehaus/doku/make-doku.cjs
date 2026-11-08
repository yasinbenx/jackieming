// Erzeugt die Projektdokumentation „Das Teehaus“ als Word-Datei (docx-js).
// Aufruf: node teehaus/doku/make-doku.cjs <bilderordner>
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, ShadingType,
  AlignmentType, ImageRun, ExternalHyperlink, LevelFormat, BorderStyle, Footer, PageNumber,
} = require('docx');

const IMG = process.argv[2];
const OUT = path.join(__dirname, 'Projektdokumentation-Teehaus.docx');
const FONT = 'Arial';
const RED = '9B2A1A';
const W = 9638; // Textbreite A4 mit 2 cm Rand (DXA)

const p = (text, opts = {}) =>
  new Paragraph({ spacing: { after: 120 }, ...opts, children: Array.isArray(text) ? text : [new TextRun(text)] });
const b = (t) => new TextRun({ text: t, bold: true });
const t = (s) => new TextRun(s);
const bullet = (children) =>
  new Paragraph({ numbering: { reference: 'punkte', level: 0 }, spacing: { after: 60 }, children: Array.isArray(children) ? children : [t(children)] });
const link = (text, url) => new ExternalHyperlink({ link: url, children: [new TextRun({ text, style: 'Hyperlink' })] });
const h1 = (s) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(s)] });
const h2 = (s) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(s)] });

const border = { style: BorderStyle.SINGLE, size: 4, color: 'C8B48A' };
const borders = { top: border, bottom: border, left: border, right: border };
function table(widths, header, rows) {
  const cell = (content, w, head) =>
    new TableCell({
      borders,
      width: { size: w, type: WidthType.DXA },
      shading: head ? { fill: 'F2E6CC', type: ShadingType.CLEAR, color: 'auto' } : undefined,
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
      children: (Array.isArray(content) ? content : [content]).map((c) =>
        c instanceof Paragraph
          ? c
          : new Paragraph({ children: [new TextRun({ text: String(c), bold: !!head, size: 19 })] }),
      ),
    });
  return new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: widths,
    rows: [
      new TableRow({ tableHeader: true, children: header.map((h, i) => cell(h, widths[i], true)) }),
      ...rows.map((r) => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, widths[i], false)) })),
    ],
  });
}
function bild(file, caption) {
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 120, after: 40 },
      children: [
        new ImageRun({
          type: 'jpg',
          data: fs.readFileSync(path.join(IMG, file)),
          transformation: { width: 560, height: 315 },
          altText: { title: caption, description: caption, name: file },
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [new TextRun({ text: caption, italics: true, size: 18, color: '555555' })],
    }),
  ];
}

// ───────────────────────────────────────── Inhalt

const PHASEN = [
  ['08.10.', 'Idee und erste Webseite', 7,
    'Präsentationsidee gewählt; erstes atmosphärisches Browser-Erlebnis mit Teehaus, Dialogen, Musik, Lernkarten und Quiz; Veröffentlichung auf Vercel; großer Umbau mit 3D-Szene, Licht und Atmosphäre'],
  ['09.–11.10.', 'Begehbares 3D-Spiel und Figuren', 8,
    'Eigene Spielfigur, Steuerung, Teemeister und Gäste; Charaktermodelle eingebaut; Animations-Upgrade gegen „steife Holzpuppen“; Korrektur-Runde für Aussehen, Kleidung, Sitzen, Musik und Startbild'],
  ['13.–14.10.', 'Spielinhalte und Welt', 15,
    'Hauptmenü, Spielstand, Pausemenü, Einstellungen, Tutorial; Tee-Mini-Spiel, Aufgaben, Xiangqi; Tal, Dorf, Bewohner, Karte, Wetter; Bestellen auf Chinesisch, Wörterbuch, Quiz mit Abzeichen; Fehlerbehebung (Menü, Ruckeln)'],
  ['27.10.', 'Stabilität', 6,
    'Screenshots für die Präsentation; Hänger beim Übergang vom Ladebildschirm ins Spiel gefunden und behoben; Watchdog und Notausgänge gegen Einfrieren'],
  ['02.11.', 'Veröffentlichung', 2, 'Pull Request auf GitHub, Vorschau-Link, automatische Prüfung durch Vercel'],
  ['04.11.', 'Lebendigkeit, Optik, Leistung', 4,
    'Markt mit 8 Ständen, Bewohner mit Tagesablauf, Feste, Tiere; Optik und Farben; Angeln, Fotomodus, Album, Feilschen, Jahreszeiten; Messungen und 20-Minuten-Langzeittest. Ab hier: „ohne auf mein OK zu warten“'],
  ['05.11.', 'Licht, Schatten, Tageszeit', 4,
    'Schatten weicher, warmes Laternenlicht; Suche nach schwarzen Flächen; neues Spiel startet bei Tag oder Nacht'],
  ['05.11.', 'Auswertung und Trailer', 5,
    'Auswertung der Prompts für die Präsentation; Trailer-Video (55 s) aus dem echten Spiel'],
  ['08.11.', 'Dokumentation', 1, 'Diese Word-Datei'],
];

const PROMPTS = [
  ['08.10.', 'Präsentationsidee zu Jackie Chan (成龙) und Yao Ming (姚明) für den Chinesischkurs', 'Ideen zur Auswahl'],
  ['08.10.', '„okay mach mal idee 1“, Link zum Öffnen', 'erste Version'],
  ['08.10.', 'Großer Auftrag: hochwertiges, atmosphärisches Browser-Erlebnis für Vercel (einmal abgebrochen und neu geschickt)', 'Teehaus mit Dialogen, Musik, Lernkarten, Quiz'],
  ['08.10.', '„a, a und sonnet 5 bitte also keine kosten dazu“', 'Entscheidungen zu Varianten und Kosten'],
  ['08.10.', 'Großer Umbau „Das Teehaus“ (Qualität vor Tempo), „Ok“', '3D-Szene, Licht, Atmosphäre'],
  ['09.10.', 'Begehbares 3D-Spiel, erst Plan, dann „A A A“', 'Spielfigur, Steuerung, Teemeister, Gäste'],
  ['09.10.', 'Eigene Charaktermodelle (GLB) hochgeladen, „ok“', 'Figuren eingebaut'],
  ['09.10.', 'Animations- und Charakter-Upgrade', 'flüssige Bewegungen statt Holzpuppen'],
  ['10.–11.10.', 'Korrektur-Runde (Aussehen, Kleidung, Sitzen, UI, Musik, Startbild), „Figuren freigegeben, Musik B“', 'überarbeitete Figuren und Musik'],
  ['13.10.', 'Welt-Erweiterung und Stabilisierung, Plan bestätigt', 'Reihenfolge der Meilensteine'],
  ['13.10.', '„weiter mit S2“ … „weiter mit W2“ (8 kurze Weiter-Befehle)', 'Menü, Tutorial, Tee-Spiel, Aufgaben, Xiangqi, Welt, Dorf'],
  ['13.10.', '„man kann im menü auf nichts klicken“', 'Fehler behoben'],
  ['13.10.', '„nur für PC, nicht fürs Handy“', 'Richtungswechsel'],
  ['14.10.', '„weiter mit W3“, „W4 und S3d und fix bugs und lags“, „weiter mit S4“', 'Bewohner, Karte, Wetter, Bestellen, Wörterbuch, Leistung'],
  ['27.10.', 'Screenshots (4 kurze Prompts)', 'Bilder für die Präsentation'],
  ['27.10.', '„manchmal hängt das spiel noch“, Ladebildschirm-Hänger genau beschrieben', 'Hänger behoben'],
  ['02.11.', 'Pull Request erstellen, PR beobachten', 'Vorschau-Link, Prüfung grün'],
  ['04.11.', 'Großer Auftrag: Lebendigkeit, Optik und Performance (nur Desktop)', 'Markt, Feste, Angeln, Fotomodus, Jahreszeiten …'],
  ['04.11.', 'Fragen zum Laptop, dann „Mach alles durch, ohne auf mein OK zu warten“', 'Arbeit ohne Zwischenfreigaben'],
  ['05.11.', 'Schatten- und Licht-Korrektur', 'weiche Schatten, Laternenlicht'],
  ['05.11.', '„immer noch dunkel“ (2 Prompts mit Screenshots)', 'drei Lösungsversuche'],
  ['05.11.', 'Neues Spiel automatisch bei Tag oder Nacht', 'umgesetzt'],
  ['05.11.', 'Wie viele Prompts? Fehler? Erklärung des Projekts (3 Prompts)', 'Auswertung'],
  ['05.11.', 'Trailer-Video selbstständig erstellen; „kannst du mir das video schicken“', 'Trailer 55 s'],
  ['08.11.', 'Word-Datei mit der Durchführung', 'dieses Dokument'],
];

const FEHLER = [
  ['Menü ließ sich nicht anklicken', 'Klicks kamen im Menü nicht an (Fehler im Code)', 'behoben (1 Prompt)', 'erledigt'],
  ['Figuren wirkten steif wie Holzpuppen', 'einfache Figuren ohne echte Animation', 'neue Figuren mit Skelett-Animation, Korrektur-Runde', 'erledigt'],
  ['Spiel hing und ruckelte, vor allem nach dem Ladebildschirm', 'Grafik wurde erst beim ersten Anblick vorbereitet; einzelne Abläufe konnten hängen bleiben', 'alles im Ladebildschirm vorbereiten, Watchdog und Notausgänge', 'erledigt'],
  ['Richtungswechsel Handy → nur PC', 'meine Entscheidung im Lauf des Projekts', 'Handy-Steuerung entfernt, Test für mehrere Bildschirmgrößen', 'erledigt'],
  ['Viele kurze Zwischen-Prompts', 'die KI wartete nach jedem Abschnitt auf mein OK', 'später „ohne auf mein OK zu warten“', 'gelernt'],
  ['Schwarze Flächen abends und nachts', 'Licht- und Grafikfehler, der nur auf meiner Grafikkarte auftritt; die Testumgebung der KI hat keine echte Grafikkarte', 'drei Anläufe (Schatten aus, Umgebungslicht repariert, Mindesthelligkeit); Zwischenlösung: Start bei Tag oder Nacht', 'noch offen'],
  ['Trailer: Rendern sehr langsam, Schriftzeichen als Kästchen', 'Software-Grafik ohne Grafikkarte; Schriften nur teilweise vorhanden', 'kleiner rendern und hochskalieren; vollständige Schriften', 'erledigt'],
];

const doc = new Document({
  creator: 'Projekt „Das Teehaus“',
  title: 'Projektdokumentation „Das Teehaus“',
  styles: {
    default: { document: { run: { font: FONT, size: 21 } } },
    paragraphStyles: [
      { id: 'Title', name: 'Title', basedOn: 'Normal', run: { font: FONT, size: 52, bold: true, color: RED }, paragraph: { spacing: { before: 0, after: 120 }, keepNext: true } },
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 30, bold: true, color: RED }, paragraph: { spacing: { before: 320, after: 140 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 24, bold: true, color: '5A3A22' }, paragraph: { spacing: { before: 220, after: 100 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: {
    config: [{ reference: 'punkte', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] }],
  },
  sections: [
    {
      properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
      footers: {
        default: new Footer({
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Projektdokumentation „Das Teehaus“ · Seite ', size: 16, color: '777777' }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: '777777' })] })],
        }),
      },
      children: [
        new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Projektdokumentation „Das Teehaus“ (茶馆)')] }),
        p([new TextRun({ text: 'Ein begehbares 3D-Lernspiel im Browser für meine Präsentation über Jackie Chan (成龙) und Yao Ming (姚明) im Chinesischkurs, erstellt mit einer KI (Claude Code).', size: 24 })]),
        p([b('Zeitraum: '), t('8. Oktober bis 8. November 2026')]),
        p([b('Erstellt von: '), t('_______________________')]),
        ...bild('t2.5.jpg', 'Titelbild aus dem Trailer: das Teehaus bei Nacht'),

        h1('1. Das Projekt in Kürze'),
        p('„Das Teehaus“ ist ein kleines 3D-Spiel, das direkt im Browser läuft. Man läuft als eigene Figur durch ein chinesisches Teehaus und ein Dorf in einem Tal. Im Teehaus sitzen Jackie Chan und Yao Ming als gezeichnete Figuren. Man kann ihnen Fragen stellen; ihre Antworten beruhen auf öffentlich bekannten Fakten aus ihrem Leben. Nebenbei lernt man chinesische Wörter mit Schriftzeichen und Pinyin.'),
        p('Ich habe das Spiel nicht selbst programmiert. Ich habe es einer KI (Claude Code von Anthropic) in Aufträgen, sogenannten Prompts, beschrieben, die Ergebnisse geprüft, Fehler gemeldet und Entscheidungen getroffen. Die KI hat den Code geschrieben, getestet und veröffentlicht.'),
        p([b('Wichtiger Hinweis: '), t('Die Gespräche im Spiel sind fiktiv und beruhen auf öffentlich bekannten Fakten. Es sind keine echten Zitate, und das Spiel ist nicht mit den dargestellten Personen verbunden. Die Figuren sind stilisiert und sollen den echten Personen nicht ähnlich sehen.')]),

        h2('Links'),
        table([2600, 7038], ['Was', 'Adresse'], [
          ['Spiel (am Computer öffnen)', new Paragraph({ children: [link('https://jackieming-teehaus.vercel.app', 'https://jackieming-teehaus.vercel.app')] })],
          ['Quellcode auf GitHub', new Paragraph({ children: [link('https://github.com/yasinbenx/jackieming', 'https://github.com/yasinbenx/jackieming')] })],
          ['Pull Request (alle Änderungen)', new Paragraph({ children: [link('https://github.com/yasinbenx/jackieming/pull/1', 'https://github.com/yasinbenx/jackieming/pull/1')] })],
          ['Trailer-Video (55 s)', 'im Repository: teehaus/trailer/teehaus-trailer.mp4'],
          ['Werkzeuge', 'Claude Code (KI), GitHub (Speicherort), Vercel (Veröffentlichung), Browser'],
        ]),

        h2('Was man im Spiel machen kann'),
        bullet([b('Gespräche: '), t('Jackie Chan und Yao Ming je 14 Fragen stellen, Antworten erscheinen in Sprechblasen')]),
        bullet([b('Chinesisch lernen: '), t('146 Wörter sammeln, Wörterbuch mit Suche, Quiz mit Abzeichen, auf Chinesisch Tee bestellen (请给我一杯茉莉花茶)')]),
        bullet([b('Mini-Spiele: '), t('Tee zubereiten, chinesisches Schach (象棋), Angeln, Feilschen mit chinesischen Zahlen, Drachen steigen lassen')]),
        bullet([b('Lebendiges Dorf: '), t('Markt mit 8 Ständen, 39 Bewohner mit Tagesablauf, Tai-Chi, Drachentanz, Laternenfest, Tiere')]),
        bullet([b('Welt: '), t('Tag und Nacht, Wetter, vier Jahreszeiten mit Schnee, Karte mit Schnellreise, Fotomodus und Album')]),
        bullet([b('Bedienung: '), t('am Computer mit Maus und Tastatur, Tutorial und Einstellungen')]),
        ...bild('t30.jpg', 'Der Dorfplatz mit Markt und Laternen am Abend'),

        h1('2. Zahlen zur Durchführung'),
        table([5200, 4438], ['Kennzahl', 'Wert'], [
          ['Prompts insgesamt (meine Nachrichten an die KI)', '52 (einer davon ein Abbruch mit erneutem Senden)'],
          ['davon große Aufträge', '15'],
          ['davon kurze Freigaben und Weiter-Befehle (z. B. „OK“, „weiter mit S3b“)', 'etwa 20'],
          ['davon Fehlermeldungen und Rückfragen', 'etwa 17'],
          ['Dauer', 'gut 4 Wochen (8.10.–8.11.2026)'],
          ['Gespeicherte Arbeitsstände (Commits) auf GitHub', '50'],
          ['Programmcode', 'rund 38 000 Zeilen TypeScript'],
          ['Automatische Tests', '94 Einzeltests und mehrere Browser-Tests (Layout, Gesamtablauf, 20-Minuten-Langzeittest)'],
          ['Kosten', 'keine zusätzlichen; nur mein Claude-Abo, kostenlose Veröffentlichung auf Vercel'],
        ]),

        h1('3. Ablauf in Phasen'),
        p('Die Arbeit lief in Phasen. Zu Beginn habe ich große Aufträge geschrieben, die KI hat einen Plan vorgestellt, ich habe ihn bestätigt, und dann wurde Abschnitt für Abschnitt gebaut.'),
        table([1250, 2100, 1100, 5188], ['Datum', 'Phase', 'Prompts', 'Ergebnis / Fortschritt'], PHASEN.map(([d, ph, n, e]) => [d, ph, String(n), e])),
        ...bild('t15.jpg', 'Im Teehaus: die beiden Gäste warten auf Fragen'),

        h1('4. Alle Prompts im Überblick'),
        p('Die Tabelle fasst meine Prompts zusammen (ähnliche kurze Nachrichten sind zusammengefasst).'),
        table([1300, 5100, 3238], ['Datum', 'Mein Prompt (Kurzfassung)', 'Ergebnis'], PROMPTS),

        h1('5. Schwierigkeiten und Lösungen'),
        table([2300, 2700, 3138, 1500], ['Problem', 'Ursache', 'Lösung', 'Stand'], FEHLER),
        h2('Was den Ablauf erschwert hat'),
        bullet('Die KI arbeitet in einer Cloud-Umgebung ohne echte Grafikkarte. Fehler, die nur auf meinem Computer auftreten, kann sie dort nicht sehen; sie braucht dann meine Screenshots.'),
        bullet('Die Cloud-Umgebung wurde zwischendurch neu gestartet. Lange Tests mussten deshalb in kürzere Abschnitte geteilt werden.'),
        bullet('Am Anfang hat die KI nach jedem Abschnitt auf meine Freigabe gewartet. Das hat viele kurze Prompts gekostet.'),
        ...bild('t42.jpg', 'Mini-Spiel: chinesisches Schach (象棋) am Brettspieltisch'),

        h1('6. Der Trailer'),
        p('Zum Schluss hat die KI auf meinen Auftrag hin selbstständig einen Trailer von 55 Sekunden erstellt (1920×1080, mit selbst erzeugter Musik). Dafür wurde das echte Spiel Bild für Bild aufgenommen: Titel bei Nacht, Anflug über das Tal, das Teehaus von innen, der Dorfplatz vom Abend in die Nacht, die Mini-Spiele und eine Schlusskarte mit dem Link.'),
        ...bild('t50.jpg', 'Schlusskarte des Trailers'),

        h1('7. Was ich gelernt habe'),
        bullet('Klare, große Aufträge mit allen Wünschen auf einmal sparen viele Prompts.'),
        bullet('Der Satz „ohne auf mein OK zu warten“ beschleunigt die Arbeit deutlich.'),
        bullet('Bei Fehlern helfen Screenshots am meisten, weil die KI das Spiel auf meinem Computer nicht sehen kann.'),
        bullet('Ich muss trotzdem selbst prüfen und entscheiden: Fehler fallen oft erst beim eigenen Spielen auf.'),
        bullet('Mit KI kann man in wenigen Wochen ein Projekt umsetzen, für das man allein Monate bräuchte; die Ideen, Entscheidungen und das Testen bleiben aber meine Aufgabe.'),
      ],
    },
  ],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(OUT, buf);
  console.log('geschrieben', OUT);
});
