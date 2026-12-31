import '@fontsource-variable/archivo/wdth.css';
import '../style.css';
import './zh.css';
import { begin } from './index';

// The loading screen turns Chinese before the large rest of the page has arrived.
begin();
void import('../main');
