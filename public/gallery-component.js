<<<<<<< HEAD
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
=======
function Gallery() {
  const [galleryItems, setGalleryItems] = React.useState([]);
  const [categories, setCategories] = React.useState(["Cricket", "Football", "Meetings", "Tournaments"]);
  const [selectedCategory, setSelectedCategory] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(function() {
    async function fetchGalleryData() {
      try {
        const response = await fetch('/api/gallery');
        const result = await response.json();

        if (result.success && result.data && result.data.length > 0) {
          setGalleryItems(result.data);
          const dynamicCategories = [...new Set(result.data.map(function(item) { return item.category; }))].filter(Boolean);
          if (dynamicCategories.length > 0) {
            setCategories(dynamicCategories);
          }
        } else {
          useFallbackData();
        }
      } catch (error) {
        console.error("Gallery API fetch error:", error);
        useFallbackData();
      } finally {
        setLoading(false);
      }
    }

    function useFallbackData() {
      const demoData = [
        { 
          id: 1, 
          title: "MPL Captains Meeting 2026", 
          category: "Meetings", 
          image: "images/captains-meeting.jpg.jpeg", 
          date: "22 Jan 2026" 
        },
        { 
          id: 2, 
          title: "Dept. of CSE Cricket Team", 
          category: "Cricket", 
          image: "images/cse-cricket-team.jpg.jpeg", 
          date: "15 Feb 2026" 
        },
        { 
          id: 3, 
          title: "Match Toss Ceremony", 
          category: "Cricket", 
          image: "images/toss-ceremony.jpg.jpeg", 
          date: "18 Aug 2026" 
        },
        { 
          id: 4, 
          title: "Law & Justice Team Huddle", 
          category: "Football", 
          image: "images/team-huddle.jpg.jpeg", 
          date: "20 Aug 2026" 
        },
        { 
          id: 5, 
          title: "Tournament Inauguration Ceremony", 
          category: "Tournaments", 
          image: "images/inauguration.jpg.jpeg", 
          date: "10 Aug 2026" 
        }
      ];
      setGalleryItems(demoData);
    }

    fetchGalleryData();
  }, []);

  const filteredItems = selectedCategory
    ? galleryItems.filter(function(item) { return item.category === selectedCategory; })
    : [];

  if (loading) {
    return React.createElement('div', { style: { color: '#ffffff', textAlign: 'center', padding: '40px' } }, 'Loading Gallery...');
  }

  return React.createElement(
    'div',
    null,
    React.createElement(
      'div',
      { className: 'section-heading' },
      React.createElement(
        'div',
        null,
        React.createElement('p', { className: 'section-kicker' }, 'THE HIGHLIGHT REEL'),
        React.createElement('h2', { id: 'gallery-title' }, 'Club Gallery')
      ),
      React.createElement('p', { className: 'section-note' }, 'Moments from the fields, courts, and sidelines.')
    ),
    !selectedCategory
      ? React.createElement(
          'div',
          { className: 'category-folder-grid' },
          categories.map(function(cat, index) {
            const count = galleryItems.filter(function(item) { return item.category === cat; }).length;
            return React.createElement(
              'div',
              {
                key: index,
                className: 'category-folder-card',
                onClick: function() { setSelectedCategory(cat); }
              },
              React.createElement('div', { className: 'folder-icon' }, '📁'),
              React.createElement('h3', null, cat),
              React.createElement('p', null, count + ' Items')
            );
          })
        )
      : React.createElement(
          'div',
          null,
          React.createElement(
            'button',
            {
              className: 'back-category-btn',
              onClick: function() { setSelectedCategory(null); }
            },
            '← Back to Albums'
          ),
          React.createElement(
            'div',
            { className: 'gallery-grid', style: { marginTop: '20px' } },
            filteredItems.map(function(item) {
              let displayImg = 'images/logo.jpg.jpeg';

              if (item.images && item.images.length > 0) {
                displayImg = typeof item.images[0] === 'string' ? item.images[0] : item.images[0].url;
              } else if (item.image) {
                displayImg = item.image;
              }

              return React.createElement(
                'article',
                { key: item._id || item.id, className: 'gallery-card' },
                React.createElement(
                  'div',
                  { style: { width: '100%', height: '180px', overflow: 'hidden', borderRadius: '8px 8px 0 0' } },
                  React.createElement('img', {
                    src: displayImg,
                    alt: item.eventName || item.title || 'Gallery Image',
                    style: { width: '100%', height: '100%', objectFit: 'cover' },
                    onError: function(e) {
                      e.target.onerror = null;
                      e.target.src = 'images/logo.jpg.jpeg';
                    }
                  })
                ),
                React.createElement(
                  'div',
                  { style: { padding: '15px' } },
                  React.createElement('span', { className: 'tag-badge' }, (item.category || '').toUpperCase()),
                  React.createElement('h3', { style: { margin: '10px 0 5px 0', fontSize: '16px' } }, item.eventName || item.title),
                  React.createElement('p', { style: { fontSize: '12px', color: '#aaa', margin: 0 } }, item.eventDate ? new Date(item.eventDate).toDateString() : item.date)
                )
              );
            })
          )
        )
>>>>>>> 218aa5b (handle photo upload and category)
  );
}

const container = document.getElementById('react-gallery-root');
if (container) {
  const root = ReactDOM.createRoot(container);
<<<<<<< HEAD
  root.render(<GalleryApp />);
=======
  root.render(React.createElement(Gallery));
>>>>>>> 218aa5b (handle photo upload and category)
}