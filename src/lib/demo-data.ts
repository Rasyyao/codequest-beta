import type { Level, Progress, Zone } from "@/lib/types";

export const ZONES: { zone: Zone; label: string; order: number; short: string }[] = [
  { zone: "HTML Structure", label: "HTML Structure", order: 1, short: "HTML" },
  { zone: "CSS Styling", label: "CSS Styling", order: 2, short: "CSS" },
  { zone: "JS Interaction", label: "JS Interaction", order: 3, short: "JS" },
  { zone: "DOM Manipulation", label: "DOM Manipulation", order: 4, short: "DOM" },
];

export const DEMO_USER_ID = "demo-user";

export const demoLevels: Level[] = [
  {
    id: "html-1",
    zone: "HTML Structure",
    zone_order: 1,
    level_order: 1,
    title: "Your First Element",
    instruction:
      'Create a <button> element with the text "Start Game" inside it. The button must appear in the preview to advance.',
    hint: "Type: <button>Start Game</button>",
    initial_code: "<!-- Write your HTML here -->\n",
    target_evaluation: {
      type: "dom",
      selector: "button",
      innerText: "Start Game",
    },
    is_published: true,
  },
  {
    id: "html-2",
    zone: "HTML Structure",
    zone_order: 1,
    level_order: 2,
    title: "Build a Card",
    instruction:
      'Create a <div> with class "card". Inside it, put an <h2> with any heading text, and a <p> with any paragraph text.',
    hint: "A div can contain multiple elements inside it.",
    initial_code: "<!-- Build your card here -->\n",
    target_evaluation: {
      type: "dom_structure",
      parent: ".card",
      children: ["h2", "p"],
    },
    is_published: true,
  },
  {
    id: "html-3",
    zone: "HTML Structure",
    zone_order: 1,
    level_order: 3,
    title: "Link It Up",
    instruction:
      'Create an <a> tag with href="https://google.com" and the text "Go to Google".',
    hint: 'The href attribute goes inside the opening tag: <a href="...">',
    initial_code: "<!-- Create your link here -->\n",
    target_evaluation: {
      type: "dom",
      selector: 'a[href="https://google.com"]',
      innerText: "Go to Google",
    },
    is_published: true,
  },
  {
    id: "css-1",
    zone: "CSS Styling",
    zone_order: 2,
    level_order: 1,
    title: "Center the Square",
    instruction:
      "Add display: flex and justify-content: center to the .container class to center the red square.",
    hint: "Add the two properties inside the .container { } rule.",
    initial_code: `<style>
  .container {
    width: 300px;
    height: 200px;
    background: #1e1e2e;
    border: 2px dashed #6c63ff;
    /* Add flexbox here */
  }
  .square {
    width: 60px;
    height: 60px;
    background: #ff4f5e;
    border-radius: 4px;
  }
</style>

<div class="container">
  <div class="square"></div>
</div>`,
    target_evaluation: {
      type: "css",
      selector: ".container",
      property: "display",
      value: "flex",
      also_check: { property: "justify-content", value: "center" },
    },
    is_published: true,
  },
  {
    id: "css-2",
    zone: "CSS Styling",
    zone_order: 2,
    level_order: 2,
    title: "Color the Text",
    instruction:
      "Change the color of the <h1> to #6c63ff using CSS. Target the h1 selector.",
    hint: "Use: h1 { color: #6c63ff; }",
    initial_code: `<style>
  /* Add your CSS here */
</style>

<h1>Hello, CodeQuest!</h1>`,
    target_evaluation: {
      type: "css",
      selector: "h1",
      property: "color",
      value: "rgb(108, 99, 255)",
    },
    is_published: true,
  },
  {
    id: "css-3",
    zone: "CSS Styling",
    zone_order: 2,
    level_order: 3,
    title: "Round the Box",
    instruction:
      "Give the .card a border-radius of 12px and a background-color of #2a2a4a.",
    hint: "You need two properties inside .card { }",
    initial_code: `<style>
  .card {
    width: 200px;
    height: 120px;
    padding: 16px;
    /* Style it here */
  }
</style>

<div class="card">I am a card</div>`,
    target_evaluation: {
      type: "css_multi",
      selector: ".card",
      checks: [
        { property: "border-radius", value: "12px" },
        { property: "background-color", value: "rgb(42, 42, 74)" },
      ],
    },
    is_published: true,
  },
  {
    id: "js-1",
    zone: "JS Interaction",
    zone_order: 3,
    level_order: 1,
    title: "Click to Color",
    instruction:
      "Add an onclick to the #character div so clicking it turns its background gold.",
    hint: 'Use: document.getElementById("character").onclick = function() { ... }',
    initial_code: `<style>
  #character {
    width: 80px;
    height: 80px;
    background: #6c63ff;
    border-radius: 50%;
    cursor: pointer;
    transition: background 0.3s;
  }
</style>

<div id="character"></div>

<script>
  // Add your JavaScript here
</script>`,
    target_evaluation: {
      type: "interaction",
      selector: "#character",
      trigger: "click",
      expected_style: {
        property: "backgroundColor",
        value: "rgb(255, 215, 0)",
      },
    },
    is_published: true,
  },
  {
    id: "js-2",
    zone: "JS Interaction",
    zone_order: 3,
    level_order: 2,
    title: "Change the Text",
    instruction:
      'Make the #message paragraph show "Level Complete!" when the #btn button is clicked.',
    hint: "Get the element by id, then set its textContent inside the onclick.",
    initial_code: `<p id="message">Click the button...</p>
<button id="btn">Click me!</button>

<script>
  // Add your JavaScript here
</script>`,
    target_evaluation: {
      type: "interaction",
      selector: "#btn",
      trigger: "click",
      check_target: "#message",
      expected_text: "Level Complete!",
    },
    is_published: true,
  },
  {
    id: "js-3",
    zone: "JS Interaction",
    zone_order: 3,
    level_order: 3,
    title: "Toggle the Class",
    instruction:
      'When #toggleBtn is clicked, add the class "active" to the #box div.',
    hint: 'Use element.classList.add("active")',
    initial_code: `<style>
  #box {
    width: 100px;
    height: 100px;
    background: gray;
    transition: background 0.3s;
  }
  #box.active {
    background: #00f5a0;
  }
</style>

<div id="box"></div>
<button id="toggleBtn">Activate!</button>

<script>
  // Add your JavaScript here
</script>`,
    target_evaluation: {
      type: "interaction",
      selector: "#toggleBtn",
      trigger: "click",
      check_class: { target: "#box", class_name: "active" },
    },
    is_published: true,
  },
  {
    id: "dom-1",
    zone: "DOM Manipulation",
    zone_order: 4,
    level_order: 1,
    title: "Create an Element",
    instruction:
      'Use JavaScript to create a new <li> element with the text "New Item" and append it to the #list.',
    hint: "Steps: createElement, textContent, appendChild",
    initial_code: `<ul id="list">
  <li>Item 1</li>
  <li>Item 2</li>
</ul>

<script>
  // Create and append a new <li> here
</script>`,
    target_evaluation: {
      type: "dom_query",
      selector: "#list li:last-child",
      innerText: "New Item",
    },
    is_published: true,
  },
  {
    id: "dom-2",
    zone: "DOM Manipulation",
    zone_order: 4,
    level_order: 2,
    title: "Remove the Enemy",
    instruction: "Remove the #enemy div from the page using JavaScript.",
    hint: 'Use: document.getElementById("enemy").remove()',
    initial_code: `<div id="enemy" style="background:red;padding:8px;color:white">I am the enemy!</div>
<div id="hero" style="background:green;padding:8px;color:white">I am the hero!</div>

<script>
  // Remove #enemy here
</script>`,
    target_evaluation: {
      type: "dom_absent",
      selector: "#enemy",
    },
    is_published: true,
  },
  {
    id: "dom-3",
    zone: "DOM Manipulation",
    zone_order: 4,
    level_order: 3,
    title: "Change the Attribute",
    instruction:
      'Change the src attribute of the #img image to "https://placekitten.com/200/150".',
    hint: 'Use: document.getElementById("img").src = "..."',
    initial_code: `<img id="img" src="https://placekitten.com/200/100" alt="cat" />

<script>
  // Change the src attribute here
</script>`,
    target_evaluation: {
      type: "dom_attr",
      selector: "#img",
      attribute: "src",
      value: "https://placekitten.com/200/150",
    },
    is_published: true,
  },
];

export const demoProgress: Progress[] = [];

export function getNextLevelId(current: Level) {
  const sorted = [...demoLevels].sort((a, b) => {
    if (a.zone_order !== b.zone_order) return a.zone_order - b.zone_order;
    return a.level_order - b.level_order;
  });

  const currentIndex = sorted.findIndex((level) => level.id === current.id);
  return sorted[currentIndex + 1]?.id ?? null;
}
