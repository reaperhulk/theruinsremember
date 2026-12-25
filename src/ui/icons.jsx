import { memo } from 'react';
import { ART } from './iconArt.js';
import { RELIC_ART } from './relicArt.js';

export const Icon = memo(function Icon({ id, className = '' }) {
  return <svg className={`icon ${className}`} viewBox="0 0 32 32" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: ART[id] || RELIC_ART[id] || ART.unknown }} />;
});
