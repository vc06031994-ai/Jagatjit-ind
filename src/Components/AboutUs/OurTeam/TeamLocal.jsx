import { localTeamMembers, localCorporateMembers } from './teamLocalData.js';
import './OurTeam.css';
import './TeamNew.css';
import './TeamLocal.css';

// Unlisted direct-route variant: same hero/cards, entirely local content.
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
    <section className="cor-team" aria-labelledby="team-local-corporate-title">
      <div className="container">
        <h2 id="team-local-corporate-title" className="g-heading-4-yellow text-center memberheading">Corporate Members</h2>
        <div className="row">
          {localCorporateMembers.map((member) => (
            <div key={member.id} className="col-md-4 mb-4">
              <h3 className="global-p-2 membername">{member.name}</h3>
              <p className="global-p-2 memberdesignation">{member.designation}</p>
              <p className="global-p-2 memberexperience">Total Experience: {member.experience} Years</p>
              <p className="global-p-2 timewith">Time With JIL: {member.time} years</p>
              <p className="global-p-2 membercontact">Contact: {member.contactMail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  </div>
);

export default TeamLocal;
