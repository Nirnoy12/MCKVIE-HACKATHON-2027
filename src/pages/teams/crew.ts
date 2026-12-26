import team from '../../data/team.json';

/** One entry of src/data/team.json. Only the name is required. */
export interface CrewMember {
  id: string;
  name: string;
  demo?: boolean;
  role?: string;
  affiliation?: string;
  tag?: string;
  about?: string;
  image?: string;
  linkedin?: string;
  github?: string;
}

export const CREW: CrewMember[] = (team as Omit<CrewMember, 'id'>[]).map((member, i) => ({ ...member, id: `${i}-${member.name}` }));

export const CORE = CREW.filter(member => !member.demo);
export const DEMO = CREW.filter(member => member.demo);
