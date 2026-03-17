# War Analytics 2026 - Dynamic Data-Driven Dashboard

## 🎯 Project Overview

**War Analytics 2026** is a sophisticated, fully-static data-driven dashboard built with vanilla JavaScript, HTML5, and CSS3. It performs real-time analysis of global conflicts and military operations by processing data from multiple sources (France24 news and Wikipedia articles).

This project demonstrates advanced frontend engineering principles including:
- Dynamic data loading and processing
- Interactive visualization (Chart.js)
- Real-time filtering and analysis
- Responsive design patterns
- Strategic data insights generation

## 📦 Project Structure

```
website/
├── index.html          # Main HTML structure
├── styles.css          # Complete CSS styling (responsive, modern)
├── script.js           # Application logic and data processing
└── data/
    ├── war_analytics_lite.json      # Recommended: Optimized dataset
    ├── war_analytics_complete.json  # Full dataset with all details
    ├── war_analytics_complete.json  # Complete dataset
    ├── api.json                     # API response format
    ├── news.json                    # Breaking news only
    ├── encyclopedia.json            # Wikipedia articles only
    └── [other data files]
```

## 🚀 Getting Started

### 1. Installation & Setup
No build process, npm, or backend required!

```bash
# Simply open in a web browser
open index.html

# Or use a local server (recommended)
python -m http.server 8000
# OR
npx http-server
# OR
php -S localhost:8000
```

Then navigate to `http://localhost:8000` in your browser.

### 2. Data Configuration
The dashboard uses `data/war_analytics_lite.json` by default (optimized for performance).

To use the complete dataset instead:
```javascript
// In script.js, line ~84, change:
const response = await fetch('data/war_analytics_lite.json');
// To:
const response = await fetch('data/war_analytics_complete.json');
```

## 🎨 Key Features

### 1. **Dynamic Data Loading**
- Loads JSON data asynchronously from local files
- Automatic error handling and fallback messages
- Support for multiple data formats and sizes

### 2. **Interactive Filtering System**
- **Region Filter**: Filter by Middle East, Europe, Americas, Asia
- **Time Range**: Last 7/30/90 days or all-time
- **Conflict Type**: Breaking News or Encyclopedia References
- **Real-time Updates**: Dashboard regenerates immediately on filter changes

### 3. **Advanced Visualizations**
- **Regional Distribution Chart**: Doughnut chart showing conflict distribution by region
- **Temporal Trends**: Line chart tracking incidents over 30 days
- **Conflict Intensity Heatmap**: Color-coded intensity bars for each region
- Uses Chart.js v4.4.0 for robust charting

### 4. **Strategic Insights**
Automated analysis generating:
- Primary conflict zones with intensity scoring
- Emerging hotspots with escalation detection
- Temporal trend analysis
- Conflict severity index calculation

### 5. **Key Metrics Dashboard**
Real-time calculated metrics:
- **Critical Incidents**: Count of violent/attack events (last 30 days)
- **Active Regions**: Number of conflict hotspots
- **Trend Indicator**: Rising/Stable/Declining status
- **Severity Score**: Composite rating (0-100) based on multiple factors

### 6. **News Timeline**
- Chronologically sorted recent news articles
- Expandable/collapsible items with full details
- Direct links to original sources
- Bulk expand/collapse controls

### 7. **Encyclopedia References**
- Wikipedia articles curated by the data source
- Preview text and metadata
- Direct links to Wikipedia

## 📊 Data Structure

### Breaking News Object
```javascript
{
  "title": "Israeli forces kill four in a car in West Bank",
  "link": "https://www.france24.com/...",
  "date": "2026-03-16T11:38:00+01:00",
  "category": "Middle East",
  "image_url": "https://...",
  "source": "France24"
}
```

### Encyclopedia Object
```javascript
{
  "title": "Prelude to the 2026 Iran war",
  "url": "https://en.wikipedia.org/wiki/...",
  "content": "Tensions between Iran...",
  "image_count": 5
}
```

## 🔧 Code Architecture

### State Management (`AppState`)
```javascript
AppState = {
  rawData: {},           // Original unfiltered data
  filteredData: {},      // Current filtered dataset
  charts: {},            // Chart.js instances
  filters: {}            // Active filter values
}
```

### Main Functions

#### Data Loading
- `loadData()`: Fetches and initializes data
- `updateHeaderStats()`: Updates top-level metrics
- `updateKeyMetrics()`: Calculates dynamic metrics

#### Filtering
- `applyFilters()`: Applies and combines all active filters
- `resetFilters()`: Clears all filters
- `groupByRegion()`, `groupByDate()`: Helper grouping functions

#### Analysis
- `calculateRegionIntensity()`: Scores conflict severity
- `generateStrategicInsights()`: Creates insight cards
- `generateAllVisualizations()`: Coordinates all chart generation

#### Visualization
- `generateRegionalDistributionChart()`: Doughnut chart
- `generateTimelineChart()`: Line chart with 30-day view
- `generateHeatmap()`: Intensity bars by region
- `generateNewsTimelineSection()`: Recent news display
- `generateReferencesSection()`: Wikipedia references

## 📈 Metrics Calculation Logic

### Critical Incidents
Keywords: "kill", "strike", "attack", "incident", "death"
- Counts articles containing these words in last 30 days

### Severity Score (0-100)
```
= Incidents (max 30) 
+ Regions (max 30) 
+ News Frequency (max 20) 
+ Trend Momentum (10-20)
```

### Trend Indicator
- **Rising**: >50% of recent incidents in last 7 days
- **Stable**: 30-50% in last 7 days
- **Declining**: <30% in last 7 days

### Conflict Intensity (by Region)
```
Percentage of articles with critical keywords
= (Critical Article Count / Total Articles) × 100
```

## 🎯 Advanced Features

### 1. Multi-Level Filtering
All filters work together - combine region + date + type

### 2. Event-Driven Architecture
All events trigger automatic recalculation:
```javascript
document.getElementById('categoryFilter').addEventListener('change', applyFilters);
```

### 3. Responsive Design
- **Desktop**: Full grid layouts, side-by-side charts
- **Tablet**: Adjusted grid columns, readable text
- **Mobile**: Single column, touch-friendly controls

### 4. Performance Optimizations
- Deep copy of data for filtering (no mutation)
- Chart.js instances destroyed/recreated on updates
- Lazy rendering of 20 most recent news items
- Efficient DOM manipulation with `.innerHTML`

### 5. Error Handling
- Try-catch blocks for data loading
- Graceful fallback UI messages
- Console logging for debugging

## 🔍 Strategic Analysis Features

### Predictive Heuristics
1. **Conflict Zone Priority**: Regions ranked by incident frequency
2. **Emerging Hotspots**: Secondary regions with rising frequency
3. **Temporal Patterns**: 7-day trends indicate escalation/de-escalation
4. **Severity Assessment**: Critical word frequency indicates violence level

### Insight Categories
- **Critical**: High severity conflicts (>70% intensity)
- **Warning**: Medium severity or emerging (40-70%)
- **Info**: Informational insights (<40%)

## 🎨 Design Characteristics

### Color Scheme
```css
--primary-accent: #667eea (Purple)
--secondary-accent: #764ba2 (Deep Purple)
--danger: #ff6b6b (Red)
--warning: #ffa500 (Orange)
--success: #51cf66 (Green)
--info: #4dabf7 (Blue)
```

### Typography
- Main font: 'Segoe UI', Tahoma, Geneva, Verdana
- Headings: 700 weight, 1.5-3em
- Body: 400 weight, 0.9-1em
- Labels: 600 weight, uppercase

### Animations
- Smooth transitions: 0.3s cubic-bezier
- Hover effects on cards
- Shimmer effect on heatmap bars
- Fade-in animations on load

## 📱 Responsive Breakpoints

```css
Desktop:    Full width, multi-column grids
Tablet:     768px - Adjusted columns
Mobile:     480px - Single column, compact
```

## 🔐 Data Privacy & Performance

- **No Backend**: All processing happens client-side
- **No Tracking**: No analytics or third-party scripts
- **Static Files**: Can be deployed to GitHub Pages, Netlify, etc.
- **Large Dataset Support**: Handles 70+ articles efficiently

## 📚 Usage Examples

### Analyze Middle East Conflicts (Last 7 Days)
1. Set "Region" → "Middle East"
2. Set "Time Period" → "Last 7 Days"
3. Dashboard updates automatically

### View Only Breaking News
1. Set "Conflict Type" → "Breaking News"
2. Encyclopedia section clears
3. Insights regenerate based on news only

### Export Current Insights
```javascript
// In browser console:
exportInsightsReport();  // Downloads as .txt
exportDataAsJSON();      // Downloads as .json
```

## 🛠️ Development & Customization

### Adding New Metrics
Edit `updateKeyMetrics()` function:
```javascript
function updateKeyMetrics() {
  // Add your metric calculation here
  document.getElementById('newMetricId').textContent = calculatedValue;
}
```

### Changing Severity Keywords
Edit line in `generateStrategicInsights()`:
```javascript
const criticalKeywords = ['kill', 'strike', 'attack', 'incident', 'death'];
```

### Custom Color Scheme
Edit CSS variables in `:root`:
```css
:root {
  --primary-accent: #yourColor;
  --danger: #yourColor;
  /* ... etc */
}
```

### Adding New Chart Type
1. Add canvas element to HTML
2. Create generation function in script.js
3. Call from `generateAllVisualizations()`

## ⚡ Performance Tips

1. **Use war_analytics_lite.json** for better performance
2. **Filter data** to reduce visualization size
3. **Clear browser cache** if styles don't update
4. **Use a local server** (not `file://` protocol)

## 🐛 Troubleshooting

### Charts Not Displaying
- Verify Chart.js CDN is loaded: `<script src="https://cdn.jsdelivr.net/npm/chart.js..."></script>`
- Check browser console for errors
- Ensure data files are in `data/` folder

### Data Not Loading
- Check browser console for network errors
- Verify JSON file path is correct
- Ensure local server is running (not opening as `file://`)
- Check JSON file formatting is valid

### Filters Not Working
- Open browser dev tools (F12)
- Check console for JavaScript errors
- Verify filter elements have correct IDs
- Check that `applyFilters()` is being called

### Responsive Issues
- Clear browser cache
- Check media queries in styles.css
- Test with browser dev tools device mode

## 📖 Additional Resources

### Data Sources
- **France24**: Breaking news articles about global conflicts
- **Wikipedia**: Detailed reference materials and historical context
- **Custom JSON**: Pre-processed and structured data

### Libraries Used
- **Chart.js 4.4.0**: Lightweight charting library (CDN)
- **Vanilla JavaScript**: No framework dependencies
- **CSS Grid & Flexbox**: Modern layout techniques

### Deployment

#### GitHub Pages
```bash
git add .
git commit -m "Deploy dashboard"
git push origin main
# Enable GitHub Pages in repo settings
```

#### Netlify
```bash
# Drag and drop the entire folder to Netlify
# Or connect GitHub repository
```

#### Any Static Host
Simply upload all files to your web server.

## 📝 File Sizes

- **index.html**: ~8 KB
- **styles.css**: ~25 KB  
- **script.js**: ~28 KB
- **Total (HTML/CSS/JS)**: ~61 KB (before gzip ~15 KB)
- **Data Files**: 20-520 KB (depending on which you use)

## 🎓 Learning Resources

This project demonstrates:
- Asynchronous data loading (Fetch API)
- DOM manipulation and events
- Mathematical analysis and statistics
- Data visualization techniques
- Responsive web design
- Performance optimization
- Code organization (modular functions)
- Error handling patterns

## 📄 License & Attribution

**Data Sources**:
- Breaking News: France24 (https://www.france24.com/)
- References: Wikipedia (https://www.wikipedia.org/)

**Libraries**:
- Chart.js: https://www.chartjs.org/

This project is for educational and analytical purposes.

---

**Built with ❤️ as a modern data analytics dashboard**

For issues or suggestions, review the code comments and check the browser console for detailed error messages.
