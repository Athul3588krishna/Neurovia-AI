export const MEDICAL_DISCLAIMER_TEXT = 
  "Neurovia AI DOES NOT diagnose mental illness or provide clinical medical treatment. " +
  "It is designed solely as an AI-assisted mental wellness self-assessment, emotional risk tracking, " +
  "and supportive counseling platform. In case of emergency or severe emotional distress, please contact " +
  "certified medical professionals or local crisis emergency helplines immediately.";

export const CRISIS_HELPLINES = [
  { name: "National Suicide Prevention & Crisis Line", number: "988 (USA)", region: "US" },
  { name: "KIRAN Mental Health Helpline", number: "1800-599-0019", region: "India" },
  { name: "Vandrevala Foundation Helpline", number: "+91 9999 666 555", region: "India" },
  { name: "iCall Crisis Line", number: "9152987821", region: "India" },
  { name: "Emergency Medical Services", number: "112 / 911", region: "Global" }
];

export const SEVERITY_LEVELS = {
  NONE: { label: "Not Assessed Yet", color: "#64748B", bg: "bg-slate-500/10 text-slate-300 border-slate-500/20" },
  MINIMAL: { label: "Minimal Risk", color: "#10B981", bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  MILD: { label: "Mild Distress", color: "#06B6D4", bg: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" },
  MODERATE: { label: "Moderate Risk", color: "#F59E0B", bg: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
  HIGH: { label: "Severe Distress / High Risk", color: "#EF4444", bg: "bg-rose-500/10 text-rose-400 border-rose-500/20" },
  SEVERE: { label: "Severe Distress / High Risk", color: "#EF4444", bg: "bg-rose-500/10 text-rose-400 border-rose-500/20" },
};
