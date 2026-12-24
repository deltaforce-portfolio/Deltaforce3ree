// What the parts of a line of code are, in the order in which they are looked for. The texts of the page stand in
// between, so words that are also English, such as "for" and "of", need the right company to count as code.
const KINDS = {
  comment: /\/\*[^]*?\*\/|(?<!:)\/\/[^\n]*/,
  string: /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/,
  tag: /<\/?[A-Za-z][\w.]*|<\/?>|\/>/,
  word: new RegExp(
    [
      /\b(?:import|export|default|function|return|const|async|await|null|true|false|undefined)\b/,
      /\b(?:if|for|while)(?= \()/,
      /\belse(?= \{| if)|(?<=^ *)else\b/,
      /\bnew(?= [A-Z])/,
      /\blet(?= [^\n]*[=;])/,
      /(?<=\bfor \([^\n]*)\b(?:of|in)\b/,
      /(?<=^(?:import|export|\})[^\n]*)\bfrom\b|\bfrom(?= \{)/,
    ]
      .map(({ source }) => source)
      .join('|'),
  ),
  name: /@[\w-]+|--[\w-]+/,
};
const NAMES = Object.keys(KINDS);
const TOKEN = new RegExp(NAMES.map((name) => `(${KINDS[name].source})`).join('|'), 'gm');

/** Code as a list of lines, each a list of { text, kind }. Small on purpose: it has to read our own files, no others. */
export function highlight(code) {
  const lines = [[]];
  const add = (text, kind) =>
    text.split('\n').forEach((part, i) => {
      if (i) lines.push([]);
      if (part) lines.at(-1).push({ text: part, kind });
    });
  let done = 0;
  for (const match of code.matchAll(TOKEN)) {
    add(code.slice(done, match.index));
    add(match[0], NAMES[match.slice(1).findIndex(Boolean)]);
    done = match.index + match[0].length;
  }
  add(code.slice(done));
  if (!lines.at(-1).length) lines.pop(); // files end in a line break
  return lines;
}
