const galleryData = [
  { id: 1, title: 'MPL Captains Meeting 2026', src: '/images/captains-meeting.jpg' },
  { id: 2, title: 'Dept. of CSE Cricket Team', src: '/images/cse-cricket-team.jpg' },
  { id: 3, title: 'Match Toss Ceremony', src: '/images/toss-ceremony.jpg' },
  { id: 4, title: 'Law & Justice Team Huddle', src: '/images/team-huddle.jpg' },
  { id: 5, title: 'CSE Fest 2025 Team Huddle', src: '/images/cse-fest-huddle.jpg' },
  { id: 6, title: 'Female Badminton Tournament Poster', src: '/images/badminton-poster.jpg' },
  { id: 7, title: 'Tournament Inauguration Ceremony', src: '/images/inauguration.jpg' },
  { id: 8, title: 'League M Season 9 Opening', src: '/images/league-m-opening.jpg' },
  { id: 9, title: 'League M Season 9 Poster', src: '/images/league-m-poster.jpg' },
  { id: 10, title: 'MUSC Executive Committee 2024-2025', src: '/images/musc-ec-committee.jpg' }
];

function GalleryApp() {
  return (
    <div>
      <div className="section-heading">
        <div>
          <p className="section-kicker">THE HIGHLIGHT REEL</p>
          <h2 id="gallery-title">Club Gallery</h2>
        </div>
        <p className="section-note">Moments from the fields, courts, and sidelines.</p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '20px',
        marginTop: '20px'
      }}>
        {galleryData.map(item => (
          <div key={item.id} className="gallery-card">
            <img 
              src={item.src} 
              alt={item.title} 
              style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px 8px 0 0' }} 
            />
            <div style={{ padding: '12px' }}>
              <h3 style={{ fontSize: '1rem', margin: '0 0 5px 0' }}>{item.title}</h3>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const container = document.getElementById('react-gallery-root');
if (container) {
  const root = ReactDOM.createRoot(container);
  root.render(<GalleryApp />);
}