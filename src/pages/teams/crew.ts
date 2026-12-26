import team from '../../data/team.json';

/** One entry of src/data/team.json. Only the name is required. */
export interface CrewMember {
  id: string;
  name: string;
  role?: string;
  affiliation?: string;
  tag?: string;
  about?: string;
  image?: string;
  linkedin?: string;
  github?: string;
}

export const CREW: CrewMember[] = (team as Omit<CrewMember, 'id'>[]).map((member, i) => ({ ...member, id: `${i}-${member.name}` }));
