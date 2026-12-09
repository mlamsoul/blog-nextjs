import { visit } from "unist-util-visit";
import type { Root, Blockquote, Paragraph } from "mdast";

// Obsidian aliases mapped to their canonical callout type
const ALIASES: Record<string, string> = {
  summary: "abstract",
  tldr: "abstract",
  hint: "tip",
  important: "tip",
  check: "success",
  done: "success",
  help: "question",
  faq: "question",
  caution: "warning",
  attention: "warning",
  fail: "failure",
  missing: "failure",
  error: "danger",
  cite: "quote",
};

// Converts Obsidian callouts (> [!tip]+ Title) into styled blocks.
// "+" = foldable and open, "-" = foldable and closed (<details>), none = plain <div>
export default function remarkCallout() {
  return (tree: Root) => {
    visit(tree, "blockquote", (node: Blockquote) => {
      const first = node.children[0];
      if (!first || first.type !== "paragraph") return;

      const textNode = first.children[0];
      if (!textNode || textNode.type !== "text") return;

      const match = textNode.value.match(
        /^\[!([A-Za-z]+)\]([+-]?)[ \t]*([^\n]*)(?:\n|$)/,
      );
      if (!match) return;

      const rawType = match[1].toLowerCase();
      const type = ALIASES[rawType] ?? rawType;
      const fold = match[2];
      const foldable = fold === "+" || fold === "-";
      // Default title is the type as written, capitalized
      const title =
        match[3].trim() || rawType.charAt(0).toUpperCase() + rawType.slice(1);

      // Remove the "[!type] Title" line from the content
      textNode.value = textNode.value.slice(match[0].length);
      if (!textNode.value) first.children.shift();
      if (first.children.length === 0) node.children.shift();

      const titleNode: Paragraph = {
        type: "paragraph",
        children: [{ type: "text", value: title }],
        data: {
          hName: foldable ? "summary" : "div",
          hProperties: { className: ["callout-title"] },
        },
      };
      node.children.unshift(titleNode);

      node.data = {
        hName: foldable ? "details" : "div",
        hProperties: {
          className: ["callout", `callout-${type}`],
          ...(fold === "+" ? { open: true } : {}),
        },
      };
    });
  };
}
