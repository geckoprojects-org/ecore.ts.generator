# TypeScript Model Generator

Ein TypeScript-basierter Generator für Ecore-Modelle, der aus Ecore-Modelldefinitionen TypeScript-Code erzeugt.

## Übersicht

Dieses Projekt implementiert einen  Ecore-Stack in TypeScript und bietet einen Generator, der aus `.ecore`-Modelldateien typsicheren TypeScript-Code generiert. Es unterstützt die wichtigsten EMF-Features einschließlich generischer Typen (EGenericType).

## Features

- **Ecore-Implementierung** in TypeScript
- **Code-Generierung** aus Ecore-Modellen (`.ecore` Dateien)
- **Unterstützung für EGenericType** - kompatibel mit Java EMF
- **Generierung von Klassen, Interfaces und Enums**
- **Factory-Generierung** für Package-Instantiierung


- **Annotations-Support** für Metadaten

## geplante Features
- **Binary Codec** für effiziente Serialisierung
- **Generator Model**
- **hybride Implementierung** für zusätzliche reflektive Ebene
- **Serialisierung nach XMI**


## Installation

```bash
npm install
```

## Verwendung

### Code-Generierung

Generiere TypeScript-Code aus einem Ecore-Modell:

```bash
npm run build
npm start -- --model-path ./model/model.ecore --gen-path ./gen
```

### Kommandozeilenoptionen

```
Usage: npm start -- [options]

Options:
  -m, --model-path <path>    Pfad zur Ecore-Modelldatei (Standard: ./model/model.ecore)
  -g, --gen-path <path>      Pfad zum Ausgabeverzeichnis (Standard: ./output)
  --no_factories             Factories nicht generieren
  -a, --ano-pak <package>    Annotations aus separatem Package importieren
  -i, --instances            Contained References standardmäßig instanziieren
  -h, --help                 Hilfe anzeigen
```

### Beispiele

```bash
# Generiere Code mit benutzerdefinierten Pfaden
npm start -- -m ./models/example.ecore -g ./src/generated

# Generiere ohne Factories
npm start -- --model-path ./model.ecore --no_factories

# Mit Instances-Flag
npm start -- -m ./model.ecore -i
```

## Projektstruktur

```
.
├── src/
│   ├── ecore/              # Ecore-Implementierung
│   │   ├── EObject.ts      # Basis-Objekt-Interface
│   │   ├── EClass.ts       # Klassen-Metadaten
│   │   ├── EPackage.ts     # Package-Verwaltung
│   │   ├── EResource.ts    # Ressourcen-Verwaltung
│   │   └── ...             # Weitere Ecore-Komponenten
│   ├── main.ts             # Generator-Hauptdatei
│   └── helpers.ts          # Hilfsfunktionen
├── templates/
│   └── partials/           # EJS-Templates für Code-Generierung
│       ├── class-file.ejs
│       ├── interface-file.ejs
│       ├── enum-file.ejs
│       └── package-file.ejs
├── model/                  # Ecore-Modelldateien (Input)
├── gen/                    # Generierter Code (Output)
└── dist/                   # Kompilierter Build
```

## Ecore-Features

### EGenericType-Unterstützung

Das Projekt unterstützt vollständig generische Typen:

```typescript
// Beispiel: VariableWrapper<EString>
let textFeature = eClass.getEStructuralFeatureFromName('text');
if (textFeature.eGenericType) {
    let classifier = textFeature.eGenericType.eClassifier;  // VariableWrapper
    let typeArgs = textFeature.eGenericType.eTypeArguments; // [EString]
}
```

Details siehe: [EGENERIC_TYPE_CHANGES.md](./EGENERIC_TYPE_CHANGES.md)

## Build

```bash
npm run build
```

Das Projekt verwendet Vite für den Build-Prozess. Der kompilierte Code wird in `./dist` ausgegeben.

## Entwicklung

### Voraussetzungen

- Node.js 20.19.4 (konfiguriert via Volta)
- TypeScript 5.9.2

### Dependencies

- **ejs** - Template-Engine für Code-Generierung
- **id128** - UUID-Generierung
- **reflect-metadata** - Reflection-Unterstützung
- **ts-results-es** - Result-Type für Fehlerbehandlung

## Lizenz

Eclipse Public License 2.0 (EPL-2.0)

Copyright (c) 2023 Contributors to the Eclipse Foundation

## Mitwirkende

Smart City Jena

## Weitere Informationen

Weitere Details zur EGenericType-Implementierung finden sich in [EGENERIC_TYPE_CHANGES.md](./EGENERIC_TYPE_CHANGES.md).
