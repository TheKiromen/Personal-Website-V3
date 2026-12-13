import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/nav.css';
import './styles/banner.css';
import './styles/about.css';
import './styles/skills.css';
import './styles/process.css';
import './styles/footer.css';

import { initNav } from './sections/nav';
import { initBanner } from './sections/banner';
import { initAbout } from './sections/about';
import { initProcess } from './sections/process';
import { initFooter } from './sections/footer';

initNav();
initBanner();
initAbout();
initProcess();
initFooter();
