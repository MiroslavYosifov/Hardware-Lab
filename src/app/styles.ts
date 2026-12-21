import type { ModuleInfo } from '../lessons/registry';
import '../styles/index.css';
import common from '../styles/engines/common.css?inline';
import simulation from '../styles/sim.css?inline';
import lab from '../styles/engines/logic-board.css?inline';

// Route-specific rules always follow the common stylesheet, including in a production build.
const variants: Record<string, string> = {
  foundations: '',
  sim: common + '\n' + simulation,
  lab: common + '\n' + lab,
};
const overrides = document.createElement('style');
overrides.id = 'engine-css';
document.head.append(overrides);

export function applyViewStyles(module?: Pick<ModuleInfo, 'engine' | 'deep'> | null) {
  const variant = !module || module.engine === 'sim' ? 'sim' : module.deep ? 'lab' : 'foundations';
  if (overrides.dataset.view === variant) return;
  overrides.dataset.view = variant;
  overrides.textContent = variants[variant];
}
