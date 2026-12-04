export const workshopExperimentLimit = 24;
export const experimentFields = Symbol('experimentFields');

export function replayWorkshopTrial(experiment, stage, actions) {
  if (!experiment?.prompts[stage]) return null;
  const [prompt, ...conditions] = [experiment.prompts[stage]].flat();
  const controls = experiment.controls(stage);
  const history = Array.isArray(actions) && actions.length <= workshopExperimentLimit &&
    actions.every(action => typeof action === 'string' && Object.hasOwn(controls, action)) ? actions : [];
  let state = experiment.start(stage);
  const traces = history.map(action => {
    const before = state;
    const result = experiment.apply(state, action, stage);
    state = result[0];
    return {action, before, text: result[1], evidence: result[2]};
  });
  const fields = controls[experimentFields];
  const selected = fields?.values(state);
  return {
    prompt, conditions, controls, history,
    groups: fields?.options.map(([name, label, choices]) => ({
      label,
      options: Object.entries(choices).map(([value, label]) => ({
        action: name + ':' + value, label, selected: selected?.[name] === value,
      })),
    })),
    swipe: experiment.swipe?.(stage,state),
    keys: experiment.keys, repeatKeyAction: experiment.repeatKeyAction?.(stage),
    observations: traces.map(trace => trace.text),
    evidence: traces.flatMap(trace => trace.evidence?[trace.evidence]:[]),
    readings: experiment.view(state, stage),
    pending: experiment.pending?.(stage, state) ?? [],
    picture: experiment.picture?.(stage, state),
    disclosure: experiment.disclosure?.(stage, state),
    done: experiment.complete(stage, state, traces),
  };
}
