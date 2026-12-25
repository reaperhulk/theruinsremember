import { memo } from 'react';
import { ART } from './iconArt.js';

export const Icon = memo(function Icon({ id, className = '' }) {
  return <svg className={`icon ${className}`} viewBox="0 0 32 32" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: ART[id] || ART.unknown }} />;
});
