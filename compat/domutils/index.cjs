// css-select 4/5 expects the domhandler predicates re-exported by domutils 2/3.
// Remove this bridge when Cheerio, RenderKid and SVGO support domutils 4 directly.
const {isTag, isCDATA, isText, isComment, isDirective, isDocument, hasChildren} = require('domhandler');
module.exports = {
  ...require('domutils-patched'),
  isTag, isCDATA, isText, isComment, isDirective, isDocument, hasChildren,
};