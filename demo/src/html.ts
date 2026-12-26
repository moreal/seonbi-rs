export function parseHtmlWithoutInlineScripts(html: string): Node[] {
  const template = document.createElement("template");
  template.innerHTML = html;

  for (const element of template.content.querySelectorAll("*")) {
    for (const { name, value } of Array.from(element.attributes)) {
      if (name.startsWith("on") || isScriptUrl(value)) {
        element.removeAttribute(name);
      }
    }
  }

  return Array.from(template.content.childNodes);
}

function isScriptUrl(value: string): boolean {
  const base = document.baseURI;
  return URL.canParse(value, base) && new URL(value, base).protocol === "javascript:";
}
