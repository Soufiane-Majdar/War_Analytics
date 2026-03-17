/**
 * WAR ANALYTICS 2026 - MAIN APPLICATION LOGIC
 * 
 * A sophisticated data-driven dashboard for analyzing global conflicts
 * Features: Data loading, filtering, visualization, and strategic insights
 * Data Sources: France24 (Breaking News), Wikipedia (References)
 */

// ============================================
// STATE MANAGEMENT
// ============================================

const AppState = {
    rawData: null,
    filteredData: null,
    charts: {},
    filters: {
        region: '',
        dateRange: '',
        conflictType: ''
    }
};

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
    console.log('📊 War Analytics 2026 - Initializing...');
    
    try {
        // Load data from JSON file
        await loadData();
        
        // Initialize event listeners
        initializeEventListeners();
        
        // Generate all visualizations
        await generateAllVisualizations();
        
        console.log('✅ Dashboard loaded successfully');
    } catch (error) {
        console.error('❌ Error initializing dashboard:', error);
        showError('Failed to load dashboard. Please check the console.');
    }
});

// ============================================
// DATA LOADING
// ============================================

/**
 * Load data from embedded data or local JSON file
 * Uses embedded data for file:// protocol compatibility
 */
async function loadData() {
    try {
        // Check if data is embedded in the page (for file:// protocol)
        if (window.WarAnalyticsData) {
            AppState.rawData = window.WarAnalyticsData;
            AppState.filteredData = JSON.parse(JSON.stringify(AppState.rawData)); // Deep copy
            console.log(`✓ Loaded ${AppState.rawData.metadata.statistics.total_records} records from embedded data`);
        } else {
            // Fallback to fetch from file (for http:// protocol)
            const response = await fetch('data/war_analytics_lite.json');
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            
            AppState.rawData = await response.json();
            AppState.filteredData = JSON.parse(JSON.stringify(AppState.rawData)); // Deep copy
            console.log(`✓ Loaded ${AppState.rawData.metadata.statistics.total_records} records from file`);
        }
        
        // Update header statistics
        updateHeaderStats();
    } catch (error) {
        console.error('Error loading data:', error);
        showError('Unable to load data. Please refresh the page or check your browser console.');
        throw error;
    }
}

/**
 * Update header metadata and statistics
 */
function updateHeaderStats() {
    const meta = AppState.rawData.metadata;
    const stats = meta.statistics;
    
    document.getElementById('totalConflicts').textContent = Object.keys(
        groupByRegion(AppState.rawData.breaking_news.articles)
    ).length;
    document.getElementById('totalNews').textContent = stats.breaking_news;
    document.getElementById('totalEncyclopedia').textContent = stats.encyclopedia_entries;
    document.getElementById('lastUpdated').textContent = new Date(meta.last_updated).toLocaleDateString();
    
    // Calculate metrics
    updateKeyMetrics();
}

/**
 * Calculate and update key metrics
 */
function updateKeyMetrics() {
    const articles = AppState.filteredData.breaking_news.articles;
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    // Count critical incidents (last 30 days)
    const criticalKeywords = ['kill', 'strike', 'attack', 'incident', 'death'];
    const criticalIncidents = articles.filter(a => {
        const articleDate = new Date(a.date);
        const titleLower = a.title.toLowerCase();
        return articleDate >= thirtyDaysAgo && 
               criticalKeywords.some(word => titleLower.includes(word));
    }).length;
    
    document.getElementById('criticalIncidents').textContent = criticalIncidents;
    
    // Count active regions
    const regions = groupByRegion(articles);
    document.getElementById('activeRegions').textContent = Object.keys(regions).length;
    
    // Calculate trend (comparing 7-day vs 30-day)
    const last7Days = articles.filter(a => new Date(a.date) >= sevenDaysAgo).length;
    const last30Days = articles.filter(a => new Date(a.date) >= thirtyDaysAgo).length;
    const trendPercent = last30Days > 0 ? Math.round((last7Days / last30Days) * 100) : 0;
    const trendIndicator = document.getElementById('trendIndicator');
    
    if (trendPercent > 50) {
        trendIndicator.textContent = '↑ Rising';
        trendIndicator.style.color = '#ff6b6b';
    } else if (trendPercent > 30) {
        trendIndicator.textContent = '→ Stable';
        trendIndicator.style.color = '#ffa500';
    } else {
        trendIndicator.textContent = '↓ Declining';
        trendIndicator.style.color = '#51cf66';
    }
    
    // Calculate severity score (0-100) based on multiple factors
    const severityFactors = {
        incidents: Math.min(criticalIncidents * 5, 30), // max 30 points
        regions: Math.min(Object.keys(regions).length * 5, 30), // max 30 points
        newsFrequency: Math.min((last7Days / 7) * 20, 20), // max 20 points
        trendMomentum: trendPercent > 50 ? 20 : 10 // 20 if rising, 10 if not
    };
    
    const severityScore = Math.round(
        severityFactors.incidents + 
        severityFactors.regions + 
        severityFactors.newsFrequency + 
        severityFactors.trendMomentum
    );
    
    document.getElementById('severityScore').textContent = severityScore + '/100';
}

// ============================================
// EVENT LISTENERS & FILTERING
// ============================================

function initializeEventListeners() {
    // Filter controls
    document.getElementById('categoryFilter').addEventListener('change', applyFilters);
    document.getElementById('dateRangeFilter').addEventListener('change', applyFilters);
    document.getElementById('conflictTypeFilter').addEventListener('change', applyFilters);
    document.getElementById('resetFilters').addEventListener('click', resetFilters);
    
    // Timeline controls
    document.getElementById('expandAllNews').addEventListener('click', expandAllNews);
    document.getElementById('collapseAllNews').addEventListener('click', collapseAllNews);
}

/**
 * Apply all active filters to the data
 */
function applyFilters() {
    AppState.filters.region = document.getElementById('categoryFilter').value;
    AppState.filters.dateRange = document.getElementById('dateRangeFilter').value;
    AppState.filters.conflictType = document.getElementById('conflictTypeFilter').value;
    
    // Filter data
    let filtered = JSON.parse(JSON.stringify(AppState.rawData));
    
    // Apply region filter
    if (AppState.filters.region) {
        filtered.breaking_news.articles = filtered.breaking_news.articles.filter(
            a => a.category === AppState.filters.region
        );
    }
    
    // Apply date range filter (days)
    if (AppState.filters.dateRange) {
        const daysBack = parseInt(AppState.filters.dateRange);
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysBack);
        
        filtered.breaking_news.articles = filtered.breaking_news.articles.filter(
            a => new Date(a.date) >= cutoffDate
        );
    }
    
    // Apply conflict type filter
    if (AppState.filters.conflictType === 'news') {
        filtered.encyclopedia.articles = [];
    } else if (AppState.filters.conflictType === 'encyclopedia') {
        filtered.breaking_news.articles = [];
    }
    
    AppState.filteredData = filtered;
    
    // Regenerate all visualizations
    generateAllVisualizations();
}

/**
 * Reset all filters to default
 */
function resetFilters() {
    document.getElementById('categoryFilter').value = '';
    document.getElementById('dateRangeFilter').value = '';
    document.getElementById('conflictTypeFilter').value = '';
    
    AppState.filters = { region: '', dateRange: '', conflictType: '' };
    AppState.filteredData = JSON.parse(JSON.stringify(AppState.rawData));
    
    generateAllVisualizations();
    console.log('🔄 Filters reset');
}

// ============================================
// HELPER FUNCTIONS - DATA ANALYSIS
// ============================================

/**
 * Group articles by region/category
 */
function groupByRegion(articles) {
    const grouped = {};
    articles.forEach(article => {
        const category = article.category || 'Other';
        if (!grouped[category]) {
            grouped[category] = [];
        }
        grouped[category].push(article);
    });
    return grouped;
}

/**
 * Group articles by date
 */
function groupByDate(articles) {
    const grouped = {};
    articles.forEach(article => {
        const date = new Date(article.date).toISOString().split('T')[0];
        if (!grouped[date]) {
            grouped[date] = [];
        }
        grouped[date].push(article);
    });
    return grouped;
}

/**
 * Calculate intensity score for a region
 * Based on frequency of critical incidents
 */
function calculateRegionIntensity(articles) {
    const criticalKeywords = ['kill', 'attack', 'strike', 'death', 'casualty', 'incident'];
    let criticalCount = 0;
    
    articles.forEach(article => {
        const titleLower = article.title.toLowerCase();
        const hasCriticalWord = criticalKeywords.some(word => titleLower.includes(word));
        if (hasCriticalWord) criticalCount++;
    });
    
    return Math.min((criticalCount / articles.length) * 100, 100);
}

/**
 * Generate strategic insights from data
 */
function generateStrategicInsights() {
    const articles = AppState.filteredData.breaking_news.articles;
    const regions = groupByRegion(articles);
    const insights = [];
    
    // Sort regions by article count
    const sortedRegions = Object.entries(regions)
        .sort((a, b) => b[1].length - a[1].length);
    
    // Insight 1: Most active region
    if (sortedRegions.length > 0) {
        const [topRegion, topArticles] = sortedRegions[0];
        const intensity = calculateRegionIntensity(topArticles);
        
        insights.push({
            icon: '🎯',
            title: 'Primary Conflict Zone',
            type: intensity > 70 ? 'critical' : intensity > 40 ? 'warning' : 'info',
            description: `${topRegion} is the most active conflict zone with ${topArticles.length} reported incidents. Conflict intensity: ${Math.round(intensity)}%`,
            stat: `${topArticles.length} incidents`
        });
    }
    
    // Insight 2: Emerging conflicts
    if (sortedRegions.length > 1) {
        const emerging = sortedRegions.slice(1, 3);
        if (emerging.length > 0) {
            const [region, articles] = emerging[0];
            insights.push({
                icon: '📈',
                title: 'Emerging Hotspot',
                type: 'warning',
                description: `Rising activity detected in ${region}. Recent escalation suggests potential for further developments.`,
                stat: `${articles.length} recent reports`
            });
        }
    }
    
    // Insight 3: Trend analysis
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentArticles = articles.filter(a => new Date(a.date) >= sevenDaysAgo).length;
    
    insights.push({
        icon: '📊',
        title: 'Temporal Trend',
        type: recentArticles > 10 ? 'critical' : 'info',
        description: `${recentArticles} incidents reported in the last 7 days. ${recentArticles > 10 ? 'Escalating trend detected.' : 'Stable situation maintained.'}`,
        stat: `${recentArticles}/week`
    });
    
    // Insight 4: Predictive heuristic
    if (articles.length > 0) {
        const criticalCount = articles.filter(a => 
            ['kill', 'attack', 'strike'].some(w => a.title.toLowerCase().includes(w))
        ).length;
        const criticalPercentage = Math.round((criticalCount / articles.length) * 100);
        
        insights.push({
            icon: '⚠️',
            title: 'Conflict Severity Index',
            type: criticalPercentage > 60 ? 'critical' : 'info',
            description: `${criticalPercentage}% of reports contain critical conflict indicators (strikes, attacks, casualties).`,
            stat: `Severity: ${Math.round(criticalPercentage)}%`
        });
    }
    
    return insights;
}

// ============================================
// VISUALIZATION GENERATION
// ============================================

/**
 * Generate all visualizations
 */
async function generateAllVisualizations() {
    console.log('🎨 Generating visualizations...');
    
    // Clear previous charts
    Object.values(AppState.charts).forEach(chart => {
        if (chart instanceof Chart) chart.destroy();
    });
    AppState.charts = {};
    
    // Generate visualizations
    generateRegionalDistributionChart();
    generateTimelineChart();
    generateHeatmap();
    generateStrategicInsightsSection();
    generateNewsTimelineSection();
    generateReferencesSection();
    
    // Update metrics
    updateKeyMetrics();
}

/**
 * Regional Distribution Pie/Doughnut Chart
 */
function generateRegionalDistributionChart() {
    const articles = AppState.filteredData.breaking_news.articles;
    const regions = groupByRegion(articles);
    
    const labels = Object.keys(regions);
    const data = Object.values(regions).map(arr => arr.length);
    
    const colors = [
        '#667eea', '#764ba2', '#ff6b6b', '#ffa500', 
        '#51cf66', '#4dabf7', '#748ffc', '#f783ac'
    ];
    
    const ctx = document.getElementById('regionChart').getContext('2d');
    
    if (AppState.charts.region) {
        AppState.charts.region.destroy();
    }
    
    AppState.charts.region = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors.slice(0, labels.length),
                borderColor: 'white',
                borderWidth: 3,
                hoverOffset: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        font: { size: 12, weight: '600' },
                        padding: 15,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return `${context.label}: ${context.parsed} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
    
    // Update legend
    const legendHtml = labels.map((label, i) => `
        <div class="legend-item">
            <div class="legend-color" style="background-color: ${colors[i]}"></div>
            <span>${label}: ${data[i]}</span>
        </div>
    `).join('');
    
    document.getElementById('regionLegend').innerHTML = legendHtml;
}

/**
 * Timeline Chart - Incidents over last 30 days
 */
function generateTimelineChart() {
    const articles = AppState.filteredData.breaking_news.articles;
    const grouped = groupByDate(articles);
    
    // Get last 30 days
    const dates = [];
    const counts = [];
    const today = new Date();
    
    for (let i = 29; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        dates.push(new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        counts.push(grouped[dateStr] ? grouped[dateStr].length : 0);
    }
    
    const ctx = document.getElementById('timelineChart').getContext('2d');
    
    if (AppState.charts.timeline) {
        AppState.charts.timeline.destroy();
    }
    
    AppState.charts.timeline = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [{
                label: 'Incidents per Day',
                data: counts,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#667eea',
                pointBorderColor: 'white',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    labels: { font: { size: 12, weight: '600' } }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: { size: 13, weight: '600' },
                    bodyFont: { size: 12 }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { font: { size: 11 } },
                    grid: { color: 'rgba(0, 0, 0, 0.05)' }
                },
                x: {
                    ticks: { font: { size: 10 } },
                    grid: { display: false }
                }
            }
        }
    });
}

/**
 * Conflict Intensity Heatmap
 */
function generateHeatmap() {
    const articles = AppState.filteredData.breaking_news.articles;
    const regions = groupByRegion(articles);
    
    const heatmapHtml = Object.entries(regions)
        .sort((a, b) => b[1].length - a[1].length)
        .map(([region, regionArticles]) => {
            const intensity = calculateRegionIntensity(regionArticles);
            const intensityClass = intensity > 60 ? 'high' : intensity > 30 ? 'medium' : 'low';
            const width = Math.max(10, intensity) + '%';
            
            return `
                <div class="heatmap-row">
                    <div class="heatmap-label">${region}</div>
                    <div class="heatmap-bar-container">
                        <div class="heatmap-bar ${intensityClass}" style="width: ${width}"></div>
                        <div class="heatmap-value">${intensity.toFixed(0)}%</div>
                    </div>
                </div>
            `;
        })
        .join('');
    
    document.getElementById('heatmapContainer').innerHTML = heatmapHtml || 
        '<p class="loading">No data available for heatmap</p>';
}

/**
 * Generate Strategic Insights Cards
 */
function generateStrategicInsightsSection() {
    const insights = generateStrategicInsights();
    
    const insightsHtml = insights.map(insight => `
        <div class="insight-card ${insight.type}">
            <div class="insight-title">${insight.icon} ${insight.title}</div>
            <div class="insight-description">${insight.description}</div>
            ${insight.stat ? `<div class="insight-stat">📌 <strong>${insight.stat}</strong></div>` : ''}
        </div>
    `).join('');
    
    document.getElementById('insightContainer').innerHTML = insightsHtml;
}

/**
 * Generate News Timeline Section
 */
function generateNewsTimelineSection() {
    const articles = AppState.filteredData.breaking_news.articles
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 20); // Show top 20 recent
    
    if (articles.length === 0) {
        document.getElementById('newsTimeline').innerHTML = '<p class="loading">No news articles available</p>';
        return;
    }
    
    const timelineHtml = articles.map((article, index) => {
        const date = new Date(article.date);
        const formattedDate = date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        return `
            <div class="timeline-item" data-index="${index}">
                <div class="timeline-header" onclick="toggleTimelineItem(this)">
                    <div>
                        <div class="timeline-date">${formattedDate}</div>
                        <div class="timeline-title">${escapeHtml(article.title)}</div>
                    </div>
                    <span class="timeline-category">${escapeHtml(article.category)}</span>
                </div>
                <div class="timeline-content">
                    <div class="timeline-body">
                        <p>Source: <strong>${article.source || 'France24'}</strong></p>
                        <a href="${article.link}" target="_blank" class="timeline-link">
                            📖 Read Full Article →
                        </a>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    document.getElementById('newsTimeline').innerHTML = timelineHtml;
}

/**
 * Generate Encyclopedia References Section
 */
function generateReferencesSection() {
    const references = AppState.filteredData.encyclopedia.articles.slice(0, 12);
    
    if (references.length === 0) {
        document.getElementById('referencesContainer').innerHTML = '<p class="loading">No reference materials available</p>';
        return;
    }
    
    const referenceHtml = references.map(ref => {
        const preview = (ref.content || 'No preview available').substring(0, 120) + '...';
        
        return `
            <div class="reference-card">
                <div class="reference-title">${escapeHtml(ref.title)}</div>
                <div class="reference-preview">${escapeHtml(preview)}</div>
                <div class="reference-meta">
                    ${ref.image_count ? `📸 ${ref.image_count} images` : ''}
                </div>
                <a href="${ref.url}" target="_blank" class="reference-link">
                    View on Wikipedia →
                </a>
            </div>
        `;
    }).join('');
    
    document.getElementById('referencesContainer').innerHTML = referenceHtml;
}

// ============================================
// INTERACTIVE FEATURES
// ============================================

/**
 * Toggle timeline item expansion
 */
function toggleTimelineItem(header) {
    const item = header.parentElement;
    item.classList.toggle('expanded');
}

/**
 * Expand all news timeline items
 */
function expandAllNews() {
    document.querySelectorAll('.timeline-item').forEach(item => {
        item.classList.add('expanded');
    });
}

/**
 * Collapse all news timeline items
 */
function collapseAllNews() {
    document.querySelectorAll('.timeline-item').forEach(item => {
        item.classList.remove('expanded');
    });
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Escape HTML special characters
 */
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Show error message
 */
function showError(message) {
    console.error('❌ ' + message);
    // Optionally display in UI
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error';
    errorDiv.textContent = '⚠️ ' + message;
    document.querySelector('.container').prepend(errorDiv);
    setTimeout(() => errorDiv.remove(), 5000);
}

/**
 * Format large numbers with commas
 */
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Format date in a human-readable way
 */
function formatDate(date) {
    const d = new Date(date);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

// ============================================
// EXPORT FUNCTIONALITY
// ============================================

/**
 * Export current dashboard data as JSON
 */
function exportDataAsJSON() {
    const dataStr = JSON.stringify(AppState.filteredData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `war-analytics-export-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

/**
 * Export current insights as text report
 */
function exportInsightsReport() {
    const insights = generateStrategicInsights();
    let report = 'WAR ANALYTICS 2026 - INSIGHTS REPORT\n';
    report += `Generated: ${new Date().toLocaleString()}\n`;
    report += '='.repeat(60) + '\n\n';
    
    insights.forEach((insight, i) => {
        report += `${i + 1}. ${insight.title}\n`;
        report += `   ${insight.description}\n`;
        report += `   ${insight.stat}\n\n`;
    });
    
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `war-analytics-report-${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
    URL.revokeObjectURL(url);
}

console.log('✨ War Analytics 2026 - Script loaded successfully');
