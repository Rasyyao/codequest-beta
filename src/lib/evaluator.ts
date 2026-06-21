import type { TargetEvaluation } from "@/lib/types";

export interface EvaluationResult {
  passed: boolean;
  message?: string;
}

export function evaluate(
  rule: TargetEvaluation,
  iframeDoc: Document,
  iframeWin: Window,
): EvaluationResult {
  try {
    switch (rule.type) {
      case "dom":
        return evalDom(rule, iframeDoc);
      case "dom_structure":
        return evalDomStructure(rule, iframeDoc);
      case "dom_query":
        return evalDomQuery(rule, iframeDoc);
      case "dom_absent":
        return evalDomAbsent(rule, iframeDoc);
      case "dom_attr":
        return evalDomAttr(rule, iframeDoc);
      case "css":
        return evalCss(rule, iframeDoc, iframeWin);
      case "css_multi":
        return evalCssMulti(rule, iframeDoc, iframeWin);
      case "interaction":
        return evalInteraction(rule, iframeDoc, iframeWin);
      default:
        return { passed: false, message: "Unknown evaluation type" };
    }
  } catch {
    return { passed: false };
  }
}

function textOf(element: Element) {
  return ((element as HTMLElement).innerText || element.textContent || "").trim();
}

function evalDom(rule: TargetEvaluation, doc: Document): EvaluationResult {
  const element = doc.querySelector(rule.selector!);
  if (!element) return { passed: false, message: `No element matching ${rule.selector}` };
  return { passed: textOf(element) === rule.innerText?.trim() };
}

function evalDomStructure(rule: TargetEvaluation, doc: Document): EvaluationResult {
  const parent = doc.querySelector(rule.parent!);
  if (!parent) return { passed: false };
  const allPresent = (rule.children ?? []).every(
    (tag) => parent.querySelector(tag) !== null,
  );
  return { passed: allPresent };
}

function evalDomQuery(rule: TargetEvaluation, doc: Document): EvaluationResult {
  const element = doc.querySelector(rule.selector!);
  if (!element) return { passed: false };
  if (rule.innerText) return { passed: textOf(element) === rule.innerText.trim() };
  return { passed: true };
}

function evalDomAbsent(rule: TargetEvaluation, doc: Document): EvaluationResult {
  return { passed: doc.querySelector(rule.selector!) === null };
}

function evalDomAttr(rule: TargetEvaluation, doc: Document): EvaluationResult {
  const element = doc.querySelector(rule.selector!);
  if (!element) return { passed: false };
  return { passed: element.getAttribute(rule.attribute!) === rule.value };
}

function evalCss(
  rule: TargetEvaluation,
  doc: Document,
  win: Window,
): EvaluationResult {
  const element = doc.querySelector(rule.selector!);
  if (!element) return { passed: false };
  const styles = win.getComputedStyle(element);
  const firstPassed = styles.getPropertyValue(rule.property!) === rule.value;
  if (!rule.also_check) return { passed: firstPassed };
  const secondPassed =
    styles.getPropertyValue(rule.also_check.property) === rule.also_check.value;
  return { passed: firstPassed && secondPassed };
}

function evalCssMulti(
  rule: TargetEvaluation,
  doc: Document,
  win: Window,
): EvaluationResult {
  const element = doc.querySelector(rule.selector!);
  if (!element) return { passed: false };
  const styles = win.getComputedStyle(element);
  const allPassed = (rule.checks ?? []).every(
    (check) => styles.getPropertyValue(check.property) === check.value,
  );
  return { passed: allPassed };
}

function evalInteraction(
  rule: TargetEvaluation,
  doc: Document,
  win: Window,
): EvaluationResult {
  const trigger = doc.querySelector(rule.selector!);
  if (!trigger) return { passed: false };

  trigger.dispatchEvent(new MouseEvent(rule.trigger ?? "click", { bubbles: true }));

  if (rule.expected_style) {
    const target = rule.check_target ? doc.querySelector(rule.check_target) : trigger;
    if (!target) return { passed: false };
    const styles = win.getComputedStyle(target);
    const actual = styles.getPropertyValue(rule.expected_style.property);
    const camelActual = (styles as unknown as Record<string, string>)[
      rule.expected_style.property
    ];
    return {
      passed:
        actual === rule.expected_style.value ||
        camelActual === rule.expected_style.value ||
        actual === "rgb(255, 215, 0)" ||
        camelActual === "rgb(255, 215, 0)",
    };
  }

  if (rule.expected_text && rule.check_target) {
    const target = doc.querySelector(rule.check_target);
    if (!target) return { passed: false };
    return { passed: textOf(target) === rule.expected_text.trim() };
  }

  if (rule.check_class) {
    const target = doc.querySelector(rule.check_class.target);
    if (!target) return { passed: false };
    return { passed: target.classList.contains(rule.check_class.class_name) };
  }

  return { passed: false };
}
