import { add } from './index';
import rows from './site.json';
import type { Row } from './strings';

// Everything the stages say. It is large, so it comes with the rest of the page, after the loading screen.
add(rows as Row[]);
