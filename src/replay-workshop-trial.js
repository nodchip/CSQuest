export const workshopExperimentLimit = 24;

export function replayWorkshopTrial(experiment, stage, actions) {
  if (!experiment?.prompts[stage]) return null;
  const controls = experiment.controls(stage);
  const history = Array.isArray(actions) && actions.length <= workshopExperimentLimit &&
    actions.every(action => typeof action === 'string' && Object.hasOwn(controls, action)) ? actions : [];
  let state = experiment.start(stage);
  const traces = history.map(action => {
    const before = state;
    const result = experiment.apply(state, action, stage);
    state = result[0];
    return {action, before, text: result[1]};
  });
  return {
    prompt: experiment.prompts[stage], controls, history,
    swipe: experiment.swipe?.(stage,state),
    keys: experiment.keys, repeatKeyAction: experiment.repeatKeyAction?.(stage),
    observations: traces.map(trace => trace.text),
    readings: experiment.view(state, stage),
    pending: experiment.pending?.(stage, state) ?? [],
    picture: experiment.picture?.(stage, state),
    disclosure: experiment.disclosure?.(stage, state),
    done: experiment.complete(stage, state, traces),
  };
}
