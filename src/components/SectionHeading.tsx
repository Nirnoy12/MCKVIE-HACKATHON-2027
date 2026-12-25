import React from 'react';

interface SectionHeadingProps {
  index: string;
  label: string;
  title: React.ReactNode;
  description?: string;
  center?: boolean;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  index,
  label,
  title,
  description,
  center = false,
}) => (
  <div className={`section-head ${center ? 'section-head--center' : ''}`}>
    <div className="section-head__rule">
      <span className="text-[#B76549]">{'</>'}</span>
      <span className="tabular-nums text-[#514239]">{index}</span>
      <span>{label}</span>
    </div>
    <h2 className="section-title text-[#514239]">{title}</h2>
    {description && <p className="lead max-w-2xl">{description}</p>}
  </div>
);

export default SectionHeading;
