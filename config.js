// Configuration loader for IchiBot
// Reads configuration from .env file

class Config {
    constructor() {
        this.config = {};
        this.loadConfig();
    }

    async loadConfig() {
        try {
            const response = await fetch('.env');
            const text = await response.text();
            
            // Parse .env file
            const lines = text.split('\n');
            lines.forEach(line => {
                // Skip comments and empty lines
                if (line.trim().startsWith('#') || !line.trim()) {
                    return;
                }
                
                // Parse key=value
                const [key, ...valueParts] = line.split('=');
                if (key && valueParts.length > 0) {
                    const value = valueParts.join('=').trim();
                    this.config[key.trim()] = value;
                }
            });
        } catch (error) {
            console.warn('Could not load .env file, using defaults:', error);
            // Fallback to default values
            this.config.API_URL = 'http://localhost:8000/chat';
        }
    }

    get(key, defaultValue = null) {
        return this.config[key] || defaultValue;
    }
}

// Export singleton instance
const config = new Config();
