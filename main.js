class CBR {
    constructor() {
        this.apiUrl = 'https://cbr.ru/scripts/XML_val.asp?d=0';
        this.currencies = [];
        this.startTime = null;
        this.endTime = null;
    }

    // Start timing
    startTimer() {
        this.startTime = new Date();
        console.log('Execution started at:', this.startTime.toLocaleTimeString());
    }

    // End timing
    endTimer() {
        this.endTime = new Date();
        const executionTime = this.endTime - this.startTime;
        console.log('Execution ended at:', this.endTime.toLocaleTimeString());
        console.log('Total execution time:', executionTime + 'ms');
    }

    // Fetch XML data from CBR API
    async fetchCurrencies() {
        try {
            console.log('🔄 Fetching currencies from CBR API...');
            
            // Using a CORS proxy since CBR API doesn't support CORS
            const proxyUrl = 'https://api.allorigins.win/raw?url=';
            const response = await fetch(proxyUrl + encodeURIComponent(this.apiUrl));
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const xmlText = await response.text();
            console.log('📄 XML data received, parsing...');
            
            // Parse XML
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlText, "text/xml");
            
            // Check for XML parsing errors
            const parserError = xmlDoc.querySelector('parsererror');
            if (parserError) {
                throw new Error('XML parsing error: ' + parserError.textContent);
            }
            
            // Extract currency data
            const items = xmlDoc.getElementsByTagName('Item');
            this.currencies = [];
            
            console.log(`📊 Found ${items.length} currency items`);
            
            for (let item of items) {
                try {
                    const currency = {
                        id: item.getAttribute('ID') || '',
                        name: item.getElementsByTagName('Name')[0]?.textContent?.trim() || '',
                        engName: item.getElementsByTagName('EngName')[0]?.textContent?.trim() || '',
                        nominal: parseInt(item.getElementsByTagName('Nominal')[0]?.textContent?.trim() || '0'),
                        parentCode: item.getElementsByTagName('ParentCode')[0]?.textContent?.trim() || ''
                    };
                    
                    // Only add valid currencies
                    if (currency.id && currency.name) {
                        this.currencies.push(currency);
                    }
                } catch (itemError) {
                    console.warn('⚠️ Error parsing currency item:', itemError);
                }
            }
            
            console.log(`✅ Successfully loaded ${this.currencies.length} currencies`);
            
            // Log some sample currencies with their nominals for debugging
            console.log('📋 Sample currencies and their nominals:');
            this.currencies.slice(0, 10).forEach(currency => {
                console.log(`  - ${currency.name}: nominal = ${currency.nominal}`);
            });
            
            // Show unique nominal values
            const nominals = [...new Set(this.currencies.map(c => c.nominal))].sort((a, b) => a - b);
            console.log('🔢 Available nominal values:', nominals);
            
            return this.currencies;
            
        } catch (error) {
            console.error('❌ Error fetching currencies:', error);
            throw new Error(`Failed to load currency data: ${error.message}`);
        }
    }

    // Get currency by Item ID
    GetByItemID(itemId) {
        console.log(`🔍 Searching for currency with ID: ${itemId}`);
        
        if (!itemId || typeof itemId !== 'string') {
            console.warn('⚠️ Invalid item ID provided');
            return null;
        }
        
        const result = this.currencies.find(currency => 
            currency.id && currency.id.toLowerCase() === itemId.toLowerCase()
        );
        
        console.log(result ? `✅ Found currency: ${result.name}` : '❌ Currency not found');
        return result || null;
    }

    // Get currencies by nominal range
    GetItemByNominal(minNominal, maxNominal) {
        console.log(`🔍 Searching for currencies with nominal between ${minNominal} and ${maxNominal}`);
        
        // Validate input parameters
        const min = parseInt(minNominal);
        const max = parseInt(maxNominal);
        
        // Check if both values are valid numbers
        if (isNaN(min) || isNaN(max)) {
            console.warn('⚠️ Both minimum and maximum nominal values must be valid numbers');
            return [];
        }
        
        if (min < 0 || max < 0) {
            console.warn('⚠️ Nominal values cannot be negative');
            return [];
        }
        
        if (min > max) {
            console.warn('⚠️ Minimum nominal cannot be greater than maximum');
            return [];
        }
        
        const results = this.currencies.filter(currency => {
            const isInRange = currency.nominal >= min && currency.nominal <= max;
            if (isInRange) {
                console.log(`💰 Currency "${currency.name}" with nominal ${currency.nominal} matches range ${min}-${max}`);
            }
            return isInRange;
        });
        
        console.log(`✅ Found ${results.length} currencies in nominal range ${min}-${max}`);
        
        // Log all found currencies for debugging
        results.forEach(currency => {
            console.log(`  - ${currency.name} (${currency.engName}): nominal = ${currency.nominal}`);
        });
        
        return results;
    }

    // Get currency by name
    GetItemByName(name) {
        console.log(`🔍 Searching for currency with name: ${name}`);
        
        if (!name || typeof name !== 'string') {
            console.warn('⚠️ Invalid name provided');
            return null;
        }
        
        const searchName = name.toLowerCase().trim();
        const result = this.currencies.find(currency => {
            const currencyName = (currency.name || '').toLowerCase();
            const currencyEngName = (currency.engName || '').toLowerCase();
            
            return currencyName.includes(searchName) || 
                   currencyEngName.includes(searchName) ||
                   currencyName === searchName ||
                   currencyEngName === searchName;
        });
        
        console.log(result ? `✅ Found currency: ${result.name}` : '❌ Currency not found');
        return result || null;
    }

    // Display currency information with animation
    displayCurrency(currency, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        if (!currency) {
            container.innerHTML = '<div class="no-result">💱 Валюта не найдена</div>';
            return;
        }

        // Add loading effect
        container.innerHTML = '<div class="loading-spinner">🔄 Загрузка...</div>';
        
        setTimeout(() => {
            container.innerHTML = `
                <div class="currency-item" style="animation-delay: 0.1s">
                    <div class="currency-header">
                        <h4>💰 ${currency.name}</h4>
                        <span class="currency-badge">${currency.parentCode}</span>
                    </div>
                    <div class="currency-details">
                        <p><strong>🆔 ID:</strong> <span class="highlight">${currency.id}</span></p>
                        <p><strong>🌍 English Name:</strong> <span class="highlight">${currency.engName}</span></p>
                        <p><strong>💵 Nominal:</strong> <span class="highlight">${currency.nominal}</span></p>
                        <p><strong>📊 Parent Code:</strong> <span class="highlight">${currency.parentCode}</span></p>
                    </div>
                </div>
            `;
            this.addSparkleEffect(container);
        }, 500);
    }

    // Display multiple currencies with staggered animation
    displayCurrencies(currencies, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        if (!currencies || currencies.length === 0) {
            container.innerHTML = '<div class="no-result">💱 Валюты не найдены</div>';
            return;
        }

        // Add loading effect
        container.innerHTML = '<div class="loading-spinner">🔄 Загрузка...</div>';
        
        setTimeout(() => {
            let html = '';
            currencies.forEach((currency, index) => {
                html += `
                    <div class="currency-item" style="animation-delay: ${index * 0.1}s">
                        <div class="currency-header">
                            <h4>💰 ${currency.name}</h4>
                            <span class="currency-badge">${currency.parentCode}</span>
                        </div>
                        <div class="currency-details">
                            <p><strong>🆔 ID:</strong> <span class="highlight">${currency.id}</span></p>
                            <p><strong>🌍 English Name:</strong> <span class="highlight">${currency.engName}</span></p>
                            <p><strong>💵 Nominal:</strong> <span class="highlight">${currency.nominal}</span></p>
                            <p><strong>📊 Parent Code:</strong> <span class="highlight">${currency.parentCode}</span></p>
                        </div>
                    </div>
                `;
            });

            container.innerHTML = html;
            this.addSparkleEffect(container);
        }, 500);
    }

    // Add sparkle effect to container
    addSparkleEffect(container) {
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                const sparkle = document.createElement('div');
                sparkle.className = 'sparkle';
                sparkle.innerHTML = '✨';
                sparkle.style.position = 'absolute';
                sparkle.style.left = Math.random() * container.offsetWidth + 'px';
                sparkle.style.top = Math.random() * container.offsetHeight + 'px';
                sparkle.style.pointerEvents = 'none';
                sparkle.style.animation = 'sparkleAnimation 2s ease-out forwards';
                
                container.style.position = 'relative';
                container.appendChild(sparkle);
                
                setTimeout(() => {
                    if (sparkle.parentNode) {
                        sparkle.parentNode.removeChild(sparkle);
                    }
                }, 2000);
            }, i * 200);
        }
    }

    // Add button loading state
    setButtonLoading(buttonId, loading) {
        const button = document.getElementById(buttonId);
        if (!button) return;
        
        if (loading) {
            button.classList.add('loading');
            button.innerHTML = '🔄 Поиск...';
            button.disabled = true;
        } else {
            button.classList.remove('loading');
            const originalTexts = {
                'get-by-id-btn': 'Найти валюту',
                'get-by-nominal-btn': 'Найти валюты', 
                'get-by-name-btn': 'Найти валюту'
            };
            button.innerHTML = originalTexts[buttonId] || 'Найти';
            button.disabled = false;
        }
    }
}

// Initialize the application
const cbr = new CBR();

// DOM loaded event
document.addEventListener('DOMContentLoaded', async function() {
    const loadingScreen = document.getElementById('loading-screen');
    const loadingProgress = document.querySelector('.loading-progress');
    
    // Simulate loading progress
    let progress = 0;
    const progressInterval = setInterval(() => {
        progress += Math.random() * 20;
        if (progress > 90) progress = 90;
        loadingProgress.style.width = progress + '%';
    }, 200);
    
    cbr.startTimer();
    
    try {
        // Load currencies data
        await cbr.fetchCurrencies();
        
        // Complete loading
        clearInterval(progressInterval);
        loadingProgress.style.width = '100%';
        
        // Set up event handlers for the demo functions
        setupEventHandlers();
        
        cbr.endTimer();
        
        // Hide loading screen
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            
            // Add entrance animation to main content
            document.querySelector('.container').style.animation = 'slideInFromBottom 0.8s ease forwards';
        }, 1000);
        
    } catch (error) {
        console.error('Failed to initialize application:', error);
        clearInterval(progressInterval);
        
        // Show error on loading screen
        document.querySelector('.loading-content h2').textContent = 'Ошибка загрузки данных!';
        document.querySelector('.loading-content h2').style.color = '#ff6b6b';
        
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            document.getElementById('error-message').innerHTML = 
                '<p style="color: red;">Ошибка загрузки данных валют: ' + error.message + '</p>';
        }, 2000);
    }
});

function setupEventHandlers() {
    // Get by ID demo
    document.getElementById('get-by-id-btn').addEventListener('click', function() {
        const id = document.getElementById('currency-id').value.trim();
        if (!id) {
            alert('🚫 Пожалуйста, введите ID валюты!');
            return;
        }
        
        cbr.setButtonLoading('get-by-id-btn', true);
        
        setTimeout(() => {
            const currency = cbr.GetByItemID(id);
            cbr.displayCurrency(currency, 'result-by-id');
            cbr.setButtonLoading('get-by-id-btn', false);
        }, 800);
    });

    // Get by nominal range demo
    document.getElementById('get-by-nominal-btn').addEventListener('click', function() {
        const minValue = document.getElementById('nominal-min').value.trim();
        const maxValue = document.getElementById('nominal-max').value.trim();
        
        console.log('🔍 Input values - Min:', minValue, 'Max:', maxValue);
        
        // Check if both fields have values
        if (!minValue || !maxValue) {
            alert('🚫 Пожалуйста, введите оба значения: минимальный и максимальный номинал!');
            return;
        }
        
        const min = parseInt(minValue);
        const max = parseInt(maxValue);
        
        console.log('🔢 Parsed values - Min:', min, 'Max:', max);
        
        // Validate numbers
        if (isNaN(min) || isNaN(max)) {
            alert('🚫 Пожалуйста, введите корректные числовые значения!');
            return;
        }
        
        if (min < 0 || max < 0) {
            alert('🚫 Номинальные значения не могут быть отрицательными!');
            return;
        }
        
        if (min > max) {
            alert('🚫 Минимальное значение не может быть больше максимального!');
            return;
        }
        
        console.log('✅ Values validated, searching for currencies...');
        cbr.setButtonLoading('get-by-nominal-btn', true);
        
        setTimeout(() => {
            const currencies = cbr.GetItemByNominal(min, max);
            cbr.displayCurrencies(currencies, 'result-by-nominal');
            cbr.setButtonLoading('get-by-nominal-btn', false);
        }, 800);
    });

    // Get by name demo
    document.getElementById('get-by-name-btn').addEventListener('click', function() {
        const name = document.getElementById('currency-name').value.trim();
        if (!name) {
            alert('🚫 Пожалуйста, введите название валюты!');
            return;
        }
        
        cbr.setButtonLoading('get-by-name-btn', true);
        
        setTimeout(() => {
            const currency = cbr.GetItemByName(name);
            cbr.displayCurrency(currency, 'result-by-name');
            cbr.setButtonLoading('get-by-name-btn', false);
        }, 800);
    });

    // Add Enter key support for inputs
    document.getElementById('currency-id').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            document.getElementById('get-by-id-btn').click();
        }
    });

    document.getElementById('currency-name').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            document.getElementById('get-by-name-btn').click();
        }
    });

    // Add input animations
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.style.transform = 'scale(1.02)';
            this.parentElement.style.boxShadow = '0 5px 20px rgba(102, 126, 234, 0.2)';
        });
        
        input.addEventListener('blur', function() {
            this.parentElement.style.transform = 'scale(1)';
            this.parentElement.style.boxShadow = '';
        });
    });
}
