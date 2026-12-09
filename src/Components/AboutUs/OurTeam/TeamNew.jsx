import { useState, useEffect } from 'react';
import '../OurTeam/OurTeam.css';
import { client } from '../../../api/contentful.js';
import { loadTeamMembers, getTeamCard } from './teamNewData.js';
import './TeamNew.css';

// Initialize Contentful client


// Same published Contentful model and ordering as the original Team page.
const ManagementTeam = () => {
  const [members, setMembers] = useState([]);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setStatus('loading');
    loadTeamMembers(client)
      .then((items) => {
        if (active) { setMembers(items); setStatus('ready'); }
      })
      .catch(() => { if (active) setStatus('error'); });
    return () => { active = false; };
  }, [attempt]);

  if (status === 'loading') return <p className="team-new-state" role="status">Loading management team…</p>;
  if (status === 'error') return <div className="team-new-state" role="alert">
    <p>We couldn’t load the management team. Please try again.</p>
    <button className="team-new-retry" type="button" onClick={() => setAttempt((value) => value + 1)}>Try again</button>
  </div>;
  if (!members.length) return <p className="team-new-state" role="status">Team profiles will appear here when published.</p>;

  return <div className="team-new-grid" aria-label="Management team profiles">
    {members.map((member) => {
      const { name, designation, image } = getTeamCard(member);
      return <article className="team-new-card" key={member.sys.id} tabIndex={0} aria-label={[name, designation].filter(Boolean).join(', ')}>
        {image ? <img className="team-new-photo" src={image} alt="" loading="lazy" decoding="async"
          onError={(event) => { event.currentTarget.hidden = true; }} /> : null}
        <div className="team-new-card-text">
          <h2 className="team-new-name">{name}</h2>
          {designation && <p className="team-new-designation">{designation}</p>}
        </div>
      </article>;
    })}
  </div>;
};

// Corporate Members Component
const CorporateMembers = () => {
  const [corporateMembersData, setCorporateMembersData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client
      .getEntries({ content_type: 'corporateTeam', order: 'fields.index' }) // Sort by `index` field
      .then((response) => {
        setCorporateMembersData(response.items); // Set corporate member data
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching Contentful data:', error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="row">
      {corporateMembersData.map((member) => (
        <div key={member.fields.name} className="col-md-4 mb-4">
          <h5 className="global-p-2 membername">{member.fields.name}</h5>
          <p className="global-p-2 memberdesignation">{member.fields.designation}</p>
          <p className="global-p-2 memberexperience">Total Experience: {member.fields.experience} Years</p>
          <p className="global-p-2 timewith">Time With JIL: {member.fields.time}+ years</p>
          <p className="global-p-2 membercontact">Contact: {member.fields.contactMail}</p>
        </div>
      ))}
    </div>
  );
};

// Main Team Component
const TeamNew = () => {
  return (
    <div className="team-new-page">
      <section className="manage-team">
        <div className="team-hero">
          <h1 className="heading-top">Our Management Team</h1>
        </div>
        <div className="team-new-profiles">
          <ManagementTeam />
        </div>
      </section>

      <section className="cor-team">
        <div className="container">
          <h2 className="g-heading-4-yellow text-center memberheading">Corporate Members</h2>
          <CorporateMembers />
        </div>
      </section>
    </div>
  );
};

export default TeamNew;
