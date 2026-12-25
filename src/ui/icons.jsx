import { memo } from 'react';
import { ART } from './iconArt.js';
import { RELIC_ART } from './relicArt.js';
import { VOW_ART } from './vowArt.js';

export const Icon = memo(function Icon({ id, className = '', place }) {
  return <svg className={`icon ${className}`} style={place === undefined ? undefined : { '--i': place }} viewBox="0 0 32 32" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: ART[id] || RELIC_ART[id] || VOW_ART[id] || ART.unknown }} />;
});
