function convertHtml2JsonAndSet() {
  const htmlTextAreaValue = document.getElementById("html").value;
  const jsonObj = html2json(htmlTextAreaValue);
  const jsonArea = document.getElementById("json");
  jsonArea.textContent = JSON.stringify(jsonObj, null, 2);
}

function html2json(html) {
  const VOID_TAGS = new Set([
    "area",
    "base",
    "br",
    "col",
    "embed",
    "hr",
    "img",
    "input",
    "link",
    "meta",
    "param",
    "source",
    "track",
    "wbr",
  ]);

  const RAW_TEXT_TAGS = {
    script: "javascript",
    style: "css",
    pre: "text",
    textarea: "text",
  };

  const root = { tag: "#root", children: [] };
  const stack = [root];

  function current() {
    return stack[stack.length - 1];
  }

  function parseRawContent(tag, startIndex) {
    const closeTag = `</${tag}`;
    const end = html.toLowerCase().indexOf(closeTag, startIndex);
    const raw =
      end === -1 ? html.slice(startIndex) : html.slice(startIndex, end);

    return {
      content: raw.trim(),
      nextIndex: end === -1 ? html.length : end,
    };
  }

  let buffer = "";
  let inTag = false;
  let i = 0;

  while (i <= html.length) {
    const ch = i < html.length ? html[i] : "<";

    if (ch === "<" && !inTag) {
      const text = buffer.trim();
      if (text) current().children.push({ type: "text", content: text });
      buffer = "";
      inTag = true;
      i++;
      continue;
    }

    if (ch === ">" && inTag) {
      const tagContent = buffer.trim();
      buffer = "";
      inTag = false;
      i++;

      if (tagContent.startsWith("!") || tagContent.startsWith("?")) continue;

      if (tagContent.startsWith("--")) {
        current().children.push({
          type: "comment",
          content: tagContent.slice(2).trim(),
        });
        continue;
      }

      if (tagContent.startsWith("/")) {
        const tagName = tagContent.slice(1).trim().toLowerCase();
        for (let j = stack.length - 1; j >= 1; j--) {
          if (stack[j].tag === tagName) {
            stack.length = j;
            break;
          }
        }
        continue;
      }

      const selfClosing = tagContent.endsWith("/");
      const clean = selfClosing ? tagContent.slice(0, -1).trim() : tagContent;
      const spaceAt = clean.search(/\s/);
      const tagName = (
        spaceAt === -1 ? clean : clean.slice(0, spaceAt)
      ).toLowerCase();
      const attrStr = spaceAt === -1 ? "" : clean.slice(spaceAt);

      const node = {
        tag: tagName,
        attributes: parseAttributes(attrStr),
        children: [],
      };

      current().children.push(node);

      if (selfClosing || VOID_TAGS.has(tagName)) {
        continue;
      }

      if (tagName in RAW_TEXT_TAGS) {
        const { content, nextIndex } = parseRawContent(tagName, i);
        if (content) {
          node.children.push({
            type: RAW_TEXT_TAGS[tagName],
            content: content,
          });
        }
        i = nextIndex;
        continue;
      }

      stack.push(node);
      continue;
    }

    buffer += ch;
    i++;
  }

  const children = root.children;
  return children.length === 1 ? children[0] : children;
}

function parseAttributes(attrStr) {
  const attrs = {};
  const re = /([^\s=]+)(?:=(?:"([^"]*)"|'([^']*)'|(\S+)))?/g;

  for (const m of attrStr.matchAll(re)) {
    const val = m[2] ?? m[3] ?? m[4];
    attrs[m[1]] = val !== undefined ? val : true;
  }

  return attrs;
}

function showExample1() {
  const htmlExample = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport">
    <title>Sample HTML</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <header>
        <h1>Welcome to My Website</h1>
    </header>
    <nav>
        <ul>
            <li><a href="#home">Home</a></li>
            <li><a href="#about">About</a></li>
            <li><a href="#contact">Contact</a></li>
        </ul>
    </nav>
    <main>
        <section id="home">
            <h2>Home Section</h2>
            <p>This is the home section of the webpage.</p>
        </section>
        <section id="about">
            <h2>About Section</h2>
            <p>This is the about section of the webpage.</p>
        </section>
    </main>
    <footer>
        <p>&copy; 2024 My Website</p>
    </footer>
    <script src="script.js"></script>
</body>
</html>
`;
  const jsonContent = {
    "Comment 1":
      "You have to think about how to take into account various html inputs so your json structure will cover them all and handle different cases.",
    "Comment 2":
      "When you make any choice in terms of selecting specific json structure for conversion - be ready to provide reasoning behind such choice.",
  };

  document.getElementById("html").value = htmlExample;
  document.getElementById("json").textContent = JSON.stringify(
    jsonContent,
    null,
    2,
  );
}

function showExample2() {
  const htmlExample = `<div>
<p>Hello world!</p>
  <button>Click me!</button>
  <textarea>Some very very very very very very very very very very very very very very very very very very very very very very very very very very very very very very very very very very very long string.</textarea>
</div>
`;
  const jsonContent = {
    "Comment 1":
      "You have to think about how to take into account various html inputs so your json structure will cover them all and handle different cases.",
    "Comment 2":
      "When you make any choice in terms of selecting specific json structure for conversion - be ready to provide reasoning behind such choice.",
  };

  document.getElementById("html").value = htmlExample;
  document.getElementById("json").textContent = JSON.stringify(
    jsonContent,
    null,
    2,
  );
}
