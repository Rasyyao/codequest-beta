insert into public.levels (id, zone, zone_order, level_order, title, instruction, hint, initial_code, target_evaluation)
values
(
  'html-1',
  'HTML Structure',
  1,
  1,
  'Your First Element',
  'Create a <button> element with the text "Start Game" inside it. The button must appear in the preview to advance.',
  'Type: <button>Start Game</button>',
  '<!-- Write your HTML here -->
',
  '{"type":"dom","selector":"button","innerText":"Start Game"}'::jsonb
),
(
  'html-2',
  'HTML Structure',
  1,
  2,
  'Build a Card',
  'Create a <div> with class "card". Inside it, put an <h2> with any heading text, and a <p> with any paragraph text.',
  'A div can contain multiple elements inside it.',
  '<!-- Build your card here -->
',
  '{"type":"dom_structure","parent":".card","children":["h2","p"]}'::jsonb
),
(
  'html-3',
  'HTML Structure',
  1,
  3,
  'Link It Up',
  'Create an <a> tag with href="https://google.com" and the text "Go to Google".',
  'The href attribute goes inside the opening tag: <a href="...">',
  '<!-- Create your link here -->
',
  '{"type":"dom","selector":"a[href=\"https://google.com\"]","innerText":"Go to Google"}'::jsonb
),
(
  'css-1',
  'CSS Styling',
  2,
  1,
  'Center the Square',
  'Add display: flex and justify-content: center to the .container class to center the red square.',
  'Add the two properties inside the .container { } rule.',
  '<style>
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
</div>',
  '{"type":"css","selector":".container","property":"display","value":"flex","also_check":{"property":"justify-content","value":"center"}}'::jsonb
),
(
  'css-2',
  'CSS Styling',
  2,
  2,
  'Color the Text',
  'Change the color of the <h1> to #6c63ff using CSS. Target the h1 selector.',
  'Use: h1 { color: #6c63ff; }',
  '<style>
  /* Add your CSS here */
</style>

<h1>Hello, CodeQuest!</h1>',
  '{"type":"css","selector":"h1","property":"color","value":"rgb(108, 99, 255)"}'::jsonb
),
(
  'css-3',
  'CSS Styling',
  2,
  3,
  'Round the Box',
  'Give the .card a border-radius of 12px and a background-color of #2a2a4a.',
  'You need two properties inside .card { }',
  '<style>
  .card {
    width: 200px;
    height: 120px;
    padding: 16px;
    /* Style it here */
  }
</style>

<div class="card">I am a card</div>',
  '{"type":"css_multi","selector":".card","checks":[{"property":"border-radius","value":"12px"},{"property":"background-color","value":"rgb(42, 42, 74)"}]}'::jsonb
),
(
  'js-1',
  'JS Interaction',
  3,
  1,
  'Click to Color',
  'Add an onclick to the #character div so clicking it turns its background gold.',
  'Use: document.getElementById("character").onclick = function() { ... }',
  '<style>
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
</script>',
  '{"type":"interaction","selector":"#character","trigger":"click","expected_style":{"property":"backgroundColor","value":"rgb(255, 215, 0)"}}'::jsonb
),
(
  'js-2',
  'JS Interaction',
  3,
  2,
  'Change the Text',
  'Make the #message paragraph show "Level Complete!" when the #btn button is clicked.',
  'Get the element by id, then set its textContent inside the onclick.',
  '<p id="message">Click the button...</p>
<button id="btn">Click me!</button>

<script>
  // Add your JavaScript here
</script>',
  '{"type":"interaction","selector":"#btn","trigger":"click","check_target":"#message","expected_text":"Level Complete!"}'::jsonb
),
(
  'js-3',
  'JS Interaction',
  3,
  3,
  'Toggle the Class',
  'When #toggleBtn is clicked, add the class "active" to the #box div.',
  'Use element.classList.add("active")',
  '<style>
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
</script>',
  '{"type":"interaction","selector":"#toggleBtn","trigger":"click","check_class":{"target":"#box","class_name":"active"}}'::jsonb
),
(
  'dom-1',
  'DOM Manipulation',
  4,
  1,
  'Create an Element',
  'Use JavaScript to create a new <li> element with the text "New Item" and append it to the #list.',
  'Steps: createElement, textContent, appendChild',
  '<ul id="list">
  <li>Item 1</li>
  <li>Item 2</li>
</ul>

<script>
  // Create and append a new <li> here
</script>',
  '{"type":"dom_query","selector":"#list li:last-child","innerText":"New Item"}'::jsonb
),
(
  'dom-2',
  'DOM Manipulation',
  4,
  2,
  'Remove the Enemy',
  'Remove the #enemy div from the page using JavaScript.',
  'Use: document.getElementById("enemy").remove()',
  '<div id="enemy" style="background:red;padding:8px;color:white">I am the enemy!</div>
<div id="hero" style="background:green;padding:8px;color:white">I am the hero!</div>

<script>
  // Remove #enemy here
</script>',
  '{"type":"dom_absent","selector":"#enemy"}'::jsonb
),
(
  'dom-3',
  'DOM Manipulation',
  4,
  3,
  'Change the Attribute',
  'Change the src attribute of the #img image to "https://placekitten.com/200/150".',
  'Use: document.getElementById("img").src = "..."',
  '<img id="img" src="https://placekitten.com/200/100" alt="cat" />

<script>
  // Change the src attribute here
</script>',
  '{"type":"dom_attr","selector":"#img","attribute":"src","value":"https://placekitten.com/200/150"}'::jsonb
);
