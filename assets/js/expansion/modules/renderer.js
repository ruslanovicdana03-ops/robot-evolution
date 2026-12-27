import{LABELS}from"./constants.js";import{renderCodex}from"./codex.js";export function renderCategory(k,c){return"<h3>"+LABELS[k]+"</h3><div class=\"ex-grid\">"+renderCodex(c[k]||[])+"</div>"}
