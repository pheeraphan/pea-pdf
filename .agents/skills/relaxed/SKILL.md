---
name: relaxed
description: Create publication-quality PDF documents interactively using HTML, Pug, SCSS, Markdown, KaTeX, and Mermaid with ReLaXed (RelaxedJS). Use when generating beautiful reports, books, slides, invoices, and certificates from web technologies.
---

# ReLaXed (RelaxedJS) - Web-Based PDF Generation Engine

[ReLaXed](https://github.com/RelaxedJS/ReLaXed) creates PDF documents interactively using HTML or Pug. It allows complex layouts to be defined with CSS and JavaScript, while writing content in a friendly syntax.

## Key Features
- **Pug and HTML Support**: Write clean templates using Pug or standard HTML5.
- **SCSS/CSS Styling**: Full CSS power including CSS Grid, Flexbox, Web Fonts, and `@page` rules.
- **Math and Diagrams**: Integrated KaTeX math formulas and Mermaid diagram charts.
- **Markdown**: Mix markdown sections inside documents.
- **Real-Time Live Preview**: Watch mode re-compiles PDFs whenever source files change.

## Basic Usage

### CLI
```bash
# Compile HTML or Pug to PDF
npx relaxed document.pug document.pdf

# Watch mode for interactive editing
npx relaxed document.pug --watch
```

### Page Layout and Margins (@page CSS)
```css
@page {
  size: A4 portrait;
  margin: 20mm 15mm 20mm 15mm;
  @bottom-right {
    content: "Page " counter(page) " of " counter(pages);
    font-family: 'Sarabun', sans-serif;
    font-size: 9pt;
    color: #666;
  }
}
```

### Headers and Footers
Use page-break classes:
```html
<div class="page-break" style="page-break-after: always;"></div>
```
