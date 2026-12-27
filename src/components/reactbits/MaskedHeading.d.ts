import type { ComponentPropsWithoutRef } from 'react';

interface MaskedHeadingProps extends ComponentPropsWithoutRef<'span'> {
  text: string;
  tag?: 'span' | 'h1' | 'h2' | 'h3';
  reveal?: 'rise' | 'scale' | 'blur' | 'wipe' | 'fade' | 'none';
  trigger?: 'view' | 'hover' | 'mount';
  duration?: number;
  stagger?: number;
  outline?: boolean;
  outlineWidth?: number;
  weight?: number;
  tracking?: number;
  lineHeight?: number;
  textScale?: number | null;
  drift?: number;
  parallax?: number;
}

export default function MaskedHeading(props: MaskedHeadingProps): JSX.Element;
