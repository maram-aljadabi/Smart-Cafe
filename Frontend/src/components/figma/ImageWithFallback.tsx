import React, { useEffect, useState } from 'react';
import { Coffee, CakeSlice, CupSoda, ImageOff } from 'lucide-react';

export function ImageWithFallback(props: React.ImgHTMLAttributes<HTMLImageElement>) {
  const { src, alt, style, className, onError, ...rest } = props;
  const [didError, setDidError] = useState(false);
  useEffect(() => setDidError(false), [src]);

  const name = alt || '';
  const Icon = /coffee|espresso|latte|cappuccino|mocha|americano|tea|macchiato/i.test(name)
    ? Coffee : /cake|cookie|croissant|muffin|pastry|brownie|donut|dessert/i.test(name)
      ? CakeSlice : /juice|smoothie|iced|lemonade|shake/i.test(name) ? CupSoda : ImageOff;

  if (!src || didError) {
    return <div className={`cafe-image-fallback ${className ?? ''}`} style={style} role="img" aria-label={`Image unavailable: ${name || 'product'}`}><Icon aria-hidden="true" /></div>;
  }
  return <img src={src} alt={alt} className={className} style={style} {...rest} onError={(event) => { setDidError(true); onError?.(event); }} />;
}