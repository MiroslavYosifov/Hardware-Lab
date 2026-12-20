import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { App } from './app/App';
import { createLocalStore } from './store/progress';
import './styles/tailwind.css';

const store = createLocalStore();
createRoot(document.getElementById('app')!).render(
  <HashRouter>
    <App store={store} />
  </HashRouter>,
);
