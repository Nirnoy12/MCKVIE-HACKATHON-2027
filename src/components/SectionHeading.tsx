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
      <span className="text-[#2563EB] font-bold">{'</>'}</span>
      <span className="tabular-nums text-[#0B0F19] font-bold">{index}</span>
      <span className="text-[#525C6D]">{label}</span>
    </div>
    <h2 className="section-title text-[#0B0F19]">{title}</h2>
    {description && <p className="lead max-w-2xl text-[#525C6D]">{description}</p>}
  </div>
);

export default SectionHeading;
