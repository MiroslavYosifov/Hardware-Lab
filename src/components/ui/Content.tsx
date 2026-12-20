import { memo } from 'react';
import parse, { Element, attributesToProps } from 'html-react-parser';

// Only bundled lesson markup and SVG. Notes, assembly source and search text
// are rendered as ordinary JSX text or controlled values.
export const Content = memo(function Content({ html }: { html: string }) {
  if (!html) return null;
  if (!/[<&]/.test(html)) return html;
  return parse(html, {
    replace(node) {
      if (!(node instanceof Element)) return;
      // HTML parsing can lowercase case-sensitive SVG names and break URL references.
      if (node.name === 'lineargradient') node.name = 'linearGradient';
      if (node.name === 'clippath') node.name = 'clipPath';
      if (node.name === 'radialgradient') node.name = 'radialGradient';
      if (node.name === 'input' && node.attribs.type === 'range') {
        const { defaultValue, ...props } = attributesToProps(node.attribs, 'input');
        // Change events are handled by the enclosing laboratory.
        return <input {...props} value={String(defaultValue)} onChange={() => {}} />;
      }
    },
  });
});
