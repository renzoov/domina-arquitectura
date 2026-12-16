// Tema de resaltado de código con los colores de la paleta R (docs/decisiones.md, Diseño):
// palabras clave en naranja claro, tipos en azul, textos en lima y comentarios en gris claro.
// Es un tema de VS Code mínimo que Expressive Code convierte con ExpressiveCodeTheme.

export const temaCodigo = {
  name: 'pizarra-r',
  type: 'dark',
  colors: {
    'editor.background': '#111113',
    'editor.foreground': '#e4e4e7',
    'editorLineNumber.foreground': '#6b6b74',
    'editor.selectionBackground': '#ff4d2e44',
    'editorGroupHeader.tabsBackground': '#0f0f10',
    'tab.activeBackground': '#111113',
    'tab.activeForeground': '#fafafa',
    'tab.inactiveForeground': '#b0b0b8',
    'tab.activeBorderTop': '#ff4d2e',
    'titleBar.activeBackground': '#0f0f10',
    'titleBar.activeForeground': '#b0b0b8',
    'terminal.background': '#111113',
    'terminal.foreground': '#e4e4e7',
  },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: '#a1a1aa', fontStyle: 'italic' } },
    { scope: ['keyword', 'storage', 'storage.type', 'storage.modifier', 'keyword.operator.new', 'keyword.control', 'variable.language.this', 'constant.language'], settings: { foreground: '#ff7a5c' } },
    { scope: ['keyword.operator', 'punctuation'], settings: { foreground: '#d4d4d8' } },
    { scope: ['entity.name.type', 'entity.name.class', 'entity.other.inherited-class', 'support.type', 'support.class', 'entity.name.type.interface', 'meta.type.annotation entity.name.type'], settings: { foreground: '#6fb0ff' } },
    { scope: ['string', 'string.quoted', 'string.template', 'punctuation.definition.string'], settings: { foreground: '#c8f560' } },
    { scope: ['constant.numeric', 'constant.character'], settings: { foreground: '#ff7ac6' } },
    { scope: ['entity.name.function', 'support.function', 'meta.function-call entity.name.function'], settings: { foreground: '#ffd23f' } },
    { scope: ['variable.parameter'], settings: { foreground: '#fafafa' } },
    { scope: ['entity.name.tag', 'keyword.other.http', 'keyword.http'], settings: { foreground: '#ff7a5c' } },
    { scope: ['markup.inserted'], settings: { foreground: '#7cf29a' } },
    { scope: ['markup.deleted'], settings: { foreground: '#ff6b6b' } },
    // Markdown (ADR, README, documentos de arquitectura)
    { scope: ['markup.heading', 'entity.name.section.markdown', 'markup.heading.markdown entity.name.section'], settings: { foreground: '#ffd23f', fontStyle: 'bold' } },
    { scope: ['punctuation.definition.heading.markdown'], settings: { foreground: '#ff7a5c', fontStyle: 'bold' } },
    { scope: ['punctuation.definition.list.begin.markdown', 'punctuation.definition.list.markdown', 'beginning.punctuation.definition.list.markdown'], settings: { foreground: '#ff7a5c' } },
    { scope: ['markup.bold', 'punctuation.definition.bold.markdown'], settings: { foreground: '#ff7ac6', fontStyle: 'bold' } },
    { scope: ['markup.italic', 'punctuation.definition.italic.markdown'], settings: { foreground: '#ff7ac6', fontStyle: 'italic' } },
    { scope: ['markup.inline.raw', 'markup.inline.raw.string.markdown', 'markup.fenced_code.block.markdown', 'markup.raw.block.markdown'], settings: { foreground: '#c8f560' } },
    { scope: ['markup.underline.link', 'string.other.link.title.markdown', 'string.other.link.description.markdown', 'meta.link'], settings: { foreground: '#6fb0ff' } },
    { scope: ['markup.quote', 'punctuation.definition.quote.begin.markdown'], settings: { foreground: '#a1a1aa', fontStyle: 'italic' } },
    { scope: ['markup.table', 'punctuation.definition.table.markdown', 'punctuation.separator.table.markdown'], settings: { foreground: '#6fb0ff' } },
    { scope: ['meta.separator.markdown'], settings: { foreground: '#71717a' } },
  ],
};
