import { readdirSync, readFileSync } from "node:fs";

import ts from "typescript";

/** The admin area and the example posts stay in English. */
const NOT_TRANSLATED = /admin|src\/lib\/i18n|src\/db|CompanyView|LguView|example-posts/;
/** Files whose sentences reach people through a form, without a t() around them. */
const FORM_MESSAGES = /src\/actions\/(?!admin|accounts\.ts$)|validation\.ts$|action-error\.ts$/;

const files = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? files(`${folder}/${entry.name}`) : [`${folder}/${entry.name}`],
  );

/** Text between tags that isn't translated, so it would always show in English. */
export function findPlainText() {
  const found: string[] = [];
  for (const file of files("src")) {
    // Signs inside the drawings are part of the picture.
    if (/art\.tsx$|Scene\.tsx$/.test(file)) continue;
    if (!file.endsWith(".tsx") || NOT_TRANSLATED.test(file)) continue;
    const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
    const visit = (node: ts.Node) => {
      if (ts.isJsxText(node) && /[A-Za-z]{2}/.test(node.text)) found.push(`${file}: ${node.text.trim()}`);
      if (
        ts.isJsxAttribute(node) &&
        /^(label|title|hint|placeholder|description|question|confirm|dismiss|pendingLabel|action|aria-label|alt)$/.test(node.name.getText()) &&
        node.initializer &&
        ts.isStringLiteral(node.initializer) &&
        /^[A-Z]/.test(node.initializer.text)
      )
        found.push(`${file}: ${node.initializer.text}`);
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return found;
}

/** Every English text in the code that people can see, with where it is. */
export function findTexts() {
  const found = new Map<string, string>();
  for (const file of files("src")) {
    if (!/\.tsx?$/.test(file) || NOT_TRANSLATED.test(file)) continue;
    const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
    const add = (node: ts.Expression) => {
      if (ts.isStringLiteralLike(node)) found.set(node.text, file);
      else if (ts.isConditionalExpression(node)) {
        add(node.whenTrue);
        add(node.whenFalse);
      } else if (ts.isBinaryExpression(node)) add(node.right);
    };
    const visit = (node: ts.Node) => {
      if (ts.isCallExpression(node) && node.arguments[0]) {
        const called = node.expression.getText();
        if (/^(t|t\.rich|say|pageTitle|\(await getT\(\)\))$/.test(called)) add(node.arguments[0]);
        if (/^plural$/.test(called) && node.arguments[1] && ts.isStringLiteral(node.arguments[1])) {
          found.set(`{n} ${node.arguments[1].text}`, file);
          found.set(`{n} ${node.arguments[1].text}s`, file);
        }
      }
      if (FORM_MESSAGES.test(file)) {
        if (ts.isStringLiteralLike(node) && /^[A-Z].*\s.*[.!?]$/.test(node.text))
          found.set(node.text, file);
        else if (ts.isTemplateExpression(node) && /^[A-Z].*\s/.test(node.head.text))
          found.set(
            node.head.text + node.templateSpans.map((span) => `{n}${span.literal.text}`).join(""),
            file,
          );
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return found;
}
