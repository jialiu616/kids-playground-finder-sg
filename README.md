# Singapore Kids Playground Finder

A comprehensive web application to help parents find the perfect playgrounds for their children in Singapore.

## Features

- 🔍 **Advanced Search**: Find playgrounds by location, facilities, age groups, and more
- 🗺️ **Interactive Maps**: Visualize playground locations with Google Maps integration
- ⚙️ **Smart Filtering**: Filter by indoor/outdoor, weather suitability, cost, ratings, and features
- 📱 **Mobile Responsive**: Fully optimized for mobile devices
- ❤️ **Favorites System**: Save your preferred playgrounds
- ⭐ **User Ratings**: See community ratings and reviews
- 🌤️ **Weather Considerations**: Find playgrounds suitable for different weather conditions

## Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Maps**: Google Maps API
- **Data**: Client-side JSON with localStorage caching
- **Responsive**: Mobile-first design approach

## Project Structure

```
kids-playground-finder/
├── index.html          # Main application page
├── css/
│   └── styles.css      # Responsive styling
├── js/
│   ├── data.js         # Data management and API integration
│   ├── filters.js      # Filtering system
│   ├── map.js          # Google Maps integration
│   └── script.js       # Main application logic
├── data/
│   └── community_playgrounds.json  # Sample community data
└── assets/
    └── images/         # Placeholder images
```

## Getting Started

1. Clone or download the project
2. Open `index.html` in a web browser
3. Start exploring playgrounds!

## Configuration

### Google Maps API Key

To enable map functionality, you'll need to add your Google Maps API key:

1. Get an API key from [Google Cloud Console](https://console.cloud.google.com/)
2. Enable the Maps JavaScript API and Places API
3. Replace `YOUR_API_KEY` in `index.html` with your actual API key

```html
<script src="https://maps.googleapis.com/maps/api/js?key=YOUR_ACTUAL_API_KEY&libraries=places"></script>
```

## Data Sources

The application combines data from multiple sources:

1. **NParks API** - Official Singapore park facilities data
2. **Community Data** - Curated playground information
3. **Manual Curation** - Sample data for demonstration

## Performance Features

- **Lazy Loading**: Images and data load as needed
- **Caching**: localStorage for offline access and faster loading
- **Debounced Search**: Prevents excessive API calls
- **Efficient Filtering**: Optimized algorithms for quick results

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Development

### Adding New Playgrounds

Add new playgrounds to `data/community_playgrounds.json` following the existing schema:

```json
{
  "id": "unique_identifier",
  "name": "Playground Name",
  "address": "Full address",
  "postalCode": "123456",
  "coordinates": {
    "lat": 1.2345,
    "lng": 103.6789
  },
  "region": "central|north|south|east|west",
  "type": "indoor|outdoor",
  "weatherSuitable": ["sunny", "rainy", "hot"],
  "cost": "free|paid",
  "ageGroups": ["toddlers", "preschoolers", "school-age", "teens"],
  "facilities": ["slides", "swings", "climbing", "sandpit", "water-play", "sports"],
  "features": {
    "shaded": true,
    "covered": false,
    "toilets": true,
    "parking": true,
    "wheelchairAccessible": true,
    "food": false
  },
  "operatingHours": "6:00 AM - 10:00 PM",
  "rating": 4.5,
  "reviews": 127
}
```

## Contributing

Feel free to contribute by:
- Adding new playground data
- Improving the filtering system
- Enhancing the user interface
- Adding new features

## License

This project is open source and available under the MIT License.

## Contact

For questions or feedback, please open an issue on the project repository.