import { useRef } from 'react';
import { Bookshelf, type ShelfBook } from '../components/bookshelf';
import institute from '../../images/about/MCKVIE.png';
import hackathon from '../../images/about/MCKVIE_HACKATHON_2K27.png';
import naac from '../../images/about/NAAC.png';
import aicte from '../../images/about/AICTE.png';
import iic from '../../images/about/IIC.png';
import campusIic from '../../images/about/IIC MCKVIE.png';
import education from '../../images/about/IIC_Moto_1.png';
import innovation from '../../images/about/IIC_Moto_2.png';
import gdgoc from '../../images/about/GDGoC at MCKVIE.png';
import './About.css';

const logos = {
  institute: { src: institute, alt: 'MCKV Institute of Engineering' },
  hackathon: { src: hackathon, alt: 'MCKVIE Hackathon 2K27' },
  naac: { src: naac, alt: 'NAAC A grade accreditation' },
  aicte: { src: aicte, alt: 'All India Council for Technical Education' },
  iic: { src: iic, alt: 'Institution’s Innovation Council' },
  campusIic: { src: campusIic, alt: 'IIC MCKVIE' },
  education: { src: education, alt: 'Goal 4 – Quality Education' },
  innovation: { src: innovation, alt: 'Goal 9 – Industry, Innovation and Infrastructure' },
  gdgoc: { src: gdgoc, alt: 'GDGoC at MCKVIE' },
};

function PrefaceLogos({ rows }: { rows: (keyof typeof logos)[][] }) {
  return (
    <div className="about-preface-logos" data-pair={rows.length === 1 && rows[0].length === 2}>
      {rows.map(row => (
        <div key={row[0]} className="about-logo-row">
          {row.map(name => {
            const logo = logos[name];
            return (
              <img
                key={name}
                src={logo.src}
                alt={logo.alt}
                className={name === 'naac' || name === 'iic' || name === 'gdgoc' ? 'about-wide-logo' : undefined}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

const books: ShelfBook[] = [
  {
    id: 'hackathon',
    preface: <PrefaceLogos rows={[[ 'institute', 'hackathon' ]]} />,
    title: 'About MCKVIE Hackathon',
    author: 'GDGoC MCKVIE and the Department of CSE (AI & ML)',
    label: '2K27',
    cloth: '#1D4ED8',
    foil: '#F8FAFF',
    height: 356,
    width: 68,
    blurb: 'A 12-hour offline hackathon for developers building solutions with AI and modern software.',
    content: (
      <>
        <p>
          Welcome to MCKVIE Hackathon 2K27, jointly hosted by GDGoC MCKVIE and the Department of CSE (AI & ML).
          MCKV Institute of Engineering presents a 12-hour offline, open-innovation hackathon where creativity
          meets technology.
        </p>
        <p>
          Focused on real-world problem-solving through AI and modern software technologies, it brings together
          aspiring developers to collaborate, innovate, and build impactful solutions for digital and local communities.
        </p>
      </>
    ),
  },
  {
    id: 'institute',
    preface: <PrefaceLogos rows={[[ 'institute', 'naac', 'aicte' ]]} />,
    title: 'About MCKV Institute of Engineering',
    author: 'MCKVIE',
    label: 'Our College',
    centerSpineTitle: true,
    cloth: '#14223F',
    foil: '#F8D78F',
    height: 376,
    width: 72,
    blurb: 'An autonomous engineering institution in Liluah, Howrah, established in 1999.',
    content: (
      <>
        <p>
          MCKV Institute of Engineering (MCKVIE), established in 1999, is an autonomous engineering institution
          located in Liluah, Howrah, West Bengal. With a commitment to academic excellence and technological
          advancement, the institute provides a dynamic learning environment that encourages students to explore,
          innovate, and develop practical skills.
        </p>
        <p>
          Accredited with an ‘A’ Grade by NAAC and approved by AICTE, MCKVIE offers undergraduate and postgraduate
          programs across engineering, technology, and management. With a strong emphasis on research,
          entrepreneurship, industry collaboration, and holistic development, the institute strives to nurture
          skilled professionals and future innovators.
        </p>
      </>
    ),
  },
  {
    id: 'innovation-council',
    preface: <PrefaceLogos rows={[[ 'institute', 'iic', 'campusIic' ], [ 'education', 'innovation' ]]} />,
    title: 'About IIC MCKVIE',
    author: 'Institution’s Innovation Council',
    label: 'Innovation',
    cloth: '#F5AD39',
    foil: '#151D30',
    height: 318,
    width: 58,
    blurb: 'Students and faculty turn creative ideas into practical solutions through workshops and entrepreneurship.',
    content: (
      <>
        <p>
          The Institution’s Innovation Council (IIC) at MCKVIE, established under the Ministry of Education’s
          Innovation Cell initiative, promotes a culture of innovation and entrepreneurship among students and faculty.
        </p>
        <p>
          Through innovation-driven activities, workshops, expert interactions, and entrepreneurial initiatives,
          IIC encourages young minds to transform creative ideas into practical solutions.
        </p>
      </>
    ),
  },
  {
    id: 'developer-community',
    title: 'About GDGoC MCKVIE',
    preface: <PrefaceLogos rows={[[ 'institute', 'gdgoc' ]]} />,
    author: 'Google Developer Groups on Campus',
    label: 'Community',
    cloth: '#176E79',
    foil: '#F2FFFC',
    height: 344,
    width: 62,
    blurb: 'A student-driven developer community at MCKV Institute of Engineering.',
    content: (
      <>
        <p>We are a community of curious minds and future innovators.</p>
        <p>
          Google Developer Groups on Campus at MCKV Institute of Engineering is a student-driven developer
          community that learns, builds, and innovates through technical sessions, workshops, hackathons,
          mentorship, collaborations, and real-world projects.
        </p>
        <p>
          We bring together aspiring developers to explore emerging technologies, exchange ideas, and turn
          innovation into impact.
        </p>
        <p>Connect, Learn & Innovate.</p>
      </>
    ),
  },
];

export function About() {
  const stage = useRef<HTMLElement>(null);
  return (
    <section ref={stage} aria-labelledby="about-title" className="about-stage">
      <h1 id="about-title" className="section-title">All about our Hackathon</h1>
      <p className="mt-3 text-sm text-[var(--text-muted)] sm:text-base">
        <span className="about-scroll-hint">Scroll to start reading or choose a book.</span>
        <span className="about-choose-hint">Choose a book to read.</span>
      </p>
      <Bookshelf books={books} scrollArea={stage} series="MCKVIE Hackathon 2K27" />
    </section>
  );
}
