import { localTeamMembers } from './teamLocalData.js';
import './OurTeam.css';
import './TeamNew.css';

// Unlisted direct-route variant: same hero/cards, entirely local content.
// No Corporate Members data was supplied, so no CMS-backed section is mounted.
const TeamLocal = () => (
  <div className="team-new-page team-local-page">
    <section className="manage-team">
      <div className="team-hero">
        <h1 className="heading-top">Our Management Team</h1>
      </div>
      <div className="team-new-profiles">
        <div className="team-new-grid" aria-label="Management team profiles">
          {localTeamMembers.map(({ id, name, designation, image }) => (
            <article className="team-new-card" key={id} tabIndex={0} aria-label={`${name}, ${designation}`}>
              <img className="team-new-photo" src={image} alt="" loading="lazy" decoding="async"
                onError={(event) => { event.currentTarget.hidden = true; }} />
              <div className="team-new-card-text">
                <h2 className="team-new-name">{name}</h2>
                <p className="team-new-designation">{designation}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  </div>
);

export default TeamLocal;
