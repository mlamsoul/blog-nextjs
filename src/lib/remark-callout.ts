import { visit } from "unist-util-visit";
import type { Root, Blockquote, Paragraph } from "mdast";

// Converts Obsidian callouts (> [!tip] Title) into styled <div> blocks
export default function remarkCallout() {
  return (tree: Root) => {
    visit(tree, "blockquote", (node: Blockquote) => {
      const first = node.children[0];
      if (!first || first.type !== "paragraph") return;

      const textNode = first.children[0];
      if (!textNode || textNode.type !== "text") return;

      const match = textNode.value.match(
        /^\[!([A-Za-z]+)\][+-]?[ \t]*([^\n]*)(?:\n|$)/,
      );
      if (!match) return;

      const type = match[1].toLowerCase();
      const title =
        match[2].trim() || type.charAt(0).toUpperCase() + type.slice(1);

      // Remove the "[!type] Title" line from the content
      textNode.value = textNode.value.slice(match[0].length);
      if (!textNode.value) first.children.shift();
      if (first.children.length === 0) node.children.shift();

      const titleNode: Paragraph = {
        type: "paragraph",
        children: [{ type: "text", value: title }],
        data: { hName: "div", hProperties: { className: ["callout-title"] } },
      };
      node.children.unshift(titleNode);

      node.data = {
        hName: "div",
        hProperties: { className: ["callout", `callout-${type}`] },
      };
    });
  };
}
