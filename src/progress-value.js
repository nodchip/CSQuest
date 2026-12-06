export function progressValue(done, total, suffix = '') {
  return metricValue(`${done} / ${total}${suffix}`);
}

export function metricValue(text) {
  return `<span class="metric-value">${text}</span>`;
}
