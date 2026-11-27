import {configureQuestionTaxonomy} from './lib/questionBank'
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Keep direct links from the deployed site working with the existing hash router.
if(location.pathname!=='/'&&!location.hash.startsWith('#/'))history.replaceState(null,'','/#'+location.pathname+location.search+location.hash);

await fetch('/api/question-taxonomy',{signal:AbortSignal.timeout(5000)}).then(r=>r.ok?r.json():null).then(configureQuestionTaxonomy).catch(()=>{});
createRoot(document.getElementById('root')!).render(<App />);
