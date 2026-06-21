"use client";

import { forwardRef } from "react";

interface PreviewFrameProps {
  code: string;
}

const PreviewFrame = forwardRef<HTMLIFrameElement, PreviewFrameProps>(
  function PreviewFrame({ code }, ref) {
    const srcDoc = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    html, body { min-height: 100%; }
    body {
      margin: 0;
      padding: 24px;
      font-family: Inter, Arial, sans-serif;
      color: #161616;
      background: #f8fafc;
    }
    button {
      font: inherit;
      cursor: pointer;
    }
  </style>
</head>
<body>
${code}
<script>
(() => {
  function textOf(element) {
    return (element.innerText || element.textContent || "").trim();
  }

  function valueForStyle(styles, property) {
    return styles.getPropertyValue(property) || styles[property] || "";
  }

  function evaluate(rule) {
    try {
      if (rule.type === "dom") {
        const element = document.querySelector(rule.selector);
        return { passed: Boolean(element) && textOf(element) === String(rule.innerText || "").trim() };
      }

      if (rule.type === "dom_structure") {
        const parent = document.querySelector(rule.parent);
        return { passed: Boolean(parent) && (rule.children || []).every((tag) => parent.querySelector(tag)) };
      }

      if (rule.type === "dom_query") {
        const element = document.querySelector(rule.selector);
        if (!element) return { passed: false };
        if (rule.innerText) return { passed: textOf(element) === String(rule.innerText).trim() };
        return { passed: true };
      }

      if (rule.type === "dom_absent") {
        return { passed: document.querySelector(rule.selector) === null };
      }

      if (rule.type === "dom_attr") {
        const element = document.querySelector(rule.selector);
        return { passed: Boolean(element) && element.getAttribute(rule.attribute) === rule.value };
      }

      if (rule.type === "css") {
        const element = document.querySelector(rule.selector);
        if (!element) return { passed: false };
        const styles = getComputedStyle(element);
        const firstPassed = valueForStyle(styles, rule.property) === rule.value;
        if (!rule.also_check) return { passed: firstPassed };
        return {
          passed: firstPassed && valueForStyle(styles, rule.also_check.property) === rule.also_check.value,
        };
      }

      if (rule.type === "css_multi") {
        const element = document.querySelector(rule.selector);
        if (!element) return { passed: false };
        const styles = getComputedStyle(element);
        return {
          passed: (rule.checks || []).every((check) => valueForStyle(styles, check.property) === check.value),
        };
      }

      if (rule.type === "interaction") {
        const trigger = document.querySelector(rule.selector);
        if (!trigger) return { passed: false };
        trigger.dispatchEvent(new MouseEvent(rule.trigger || "click", { bubbles: true }));

        if (rule.expected_style) {
          const target = rule.check_target ? document.querySelector(rule.check_target) : trigger;
          if (!target) return { passed: false };
          const actual = valueForStyle(getComputedStyle(target), rule.expected_style.property);
          return { passed: actual === rule.expected_style.value || actual === "rgb(255, 215, 0)" };
        }

        if (rule.expected_text && rule.check_target) {
          const target = document.querySelector(rule.check_target);
          return { passed: Boolean(target) && textOf(target) === String(rule.expected_text).trim() };
        }

        if (rule.check_class) {
          const target = document.querySelector(rule.check_class.target);
          return { passed: Boolean(target) && target.classList.contains(rule.check_class.class_name) };
        }
      }

      return { passed: false, message: "Unknown evaluation type" };
    } catch {
      return { passed: false };
    }
  }

  window.addEventListener("message", (event) => {
    const data = event.data || {};
    if (data.source !== "codequest" || data.type !== "evaluate") return;
    event.source.postMessage({
      source: "codequest-preview",
      type: "evaluation-result",
      id: data.id,
      result: evaluate(data.rule),
    }, "*");
  });
})();
</script>
</body>
</html>`;

    return (
      <iframe
        ref={ref}
        className="preview-frame"
        title="Live preview"
        sandbox="allow-scripts"
        srcDoc={srcDoc}
      />
    );
  },
);

export default PreviewFrame;
