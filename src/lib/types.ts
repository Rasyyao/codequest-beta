export type Zone =
  | "HTML Structure"
  | "CSS Styling"
  | "JS Interaction"
  | "DOM Manipulation";

export type Role = "student" | "admin";

export type EvaluationType =
  | "dom"
  | "dom_structure"
  | "dom_query"
  | "dom_absent"
  | "dom_attr"
  | "css"
  | "css_multi"
  | "interaction";

export interface TargetEvaluation {
  type: EvaluationType;
  selector?: string;
  innerText?: string;
  parent?: string;
  children?: string[];
  attribute?: string;
  value?: string;
  property?: string;
  also_check?: { property: string; value: string };
  checks?: { property: string; value: string }[];
  trigger?: string;
  expected_style?: { property: string; value: string };
  check_target?: string;
  expected_text?: string;
  check_class?: { target: string; class_name: string };
}

export interface Level {
  id: string;
  zone: Zone;
  zone_order: number;
  level_order: number;
  title: string;
  instruction: string;
  hint?: string | null;
  initial_code: string;
  target_evaluation: TargetEvaluation;
  is_published: boolean;
  created_at?: string;
}

export interface Progress {
  id?: string;
  user_id: string;
  level_id: string;
  completed: boolean;
  completed_at?: string | null;
  attempts: number;
  created_at?: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name?: string | null;
  role: Role;
}
