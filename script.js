document.addEventListener('DOMContentLoaded', function() {
    // Inicializar ícones
    feather.replace();
    
    // Elementos do DOM
    const studyTimeSlider = document.getElementById('studyTime');
    const studyTimeValue = document.getElementById('studyTimeValue');
    const calculateBtn = document.getElementById('calculateBtn');
    const resetBtn = document.getElementById('resetBtn');
    const exportBtn = document.getElementById('exportBtn');
    
    // Atualizar valor do slider
    studyTimeSlider.addEventListener('input', function() {
        studyTimeValue.textContent = `${this.value}h`;
    });
    
    // Configurar gráficos
    const learningCurveCtx = document.getElementById('learningCurveChart').getContext('2d');
    const speedCtx = document.getElementById('speedChart').getContext('2d');
    const accelerationCtx = document.getElementById('accelerationChart').getContext('2d');
    
    const learningCurveChart = new Chart(learningCurveCtx, {
        type: 'line',
        data: { datasets: [] },
        options: {
            responsive: true,
            scales: {
                x: { title: { display: true, text: 'Tempo de Estudo (horas)' }},
                y: { title: { display: true, text: 'Proficiência (%)' }}
            }
        }
    });
    
    const speedChart = new Chart(speedCtx, {
        type: 'line',
        data: { datasets: [] },
        options: {
            responsive: true,
            scales: {
                x: { title: { display: true, text: 'Tempo de Estudo (horas)' }},
                y: { title: { display: true, text: 'Velocidade (%/hora)' }}
            }
        }
    });
    
    const accelerationChart = new Chart(accelerationCtx, {
        type: 'line',
        data: { datasets: [] },
        options: {
            responsive: true,
            scales: {
                x: { title: { display: true, text: 'Tempo de Estudo (horas)' }},
                y: { title: { display: true, text: 'Aceleração (%/hora²)' }}
            }
        }
    });
    // Função para calcular modelos
    function calculateModels() {
        const studyTime = parseInt(studyTimeSlider.value);
        const selectedModel = document.querySelector('input[name="model"]:checked').value;
        
        // Gerar dados
        const data = generateLearningData(studyTime, selectedModel);
        
        // Atualizar gráficos
        updateCharts(data, selectedModel);
        
        // Atualizar resultados
        updateResults(data);
    }

    // Gerar dados de aprendizado
    function generateLearningData(time, model) {
        const data = {
            timePoints: Array.from({length: time + 1}, (_, i) => i),
            exponential: [],
            logistic: []
        };

        // Parâmetros dos modelos
        const k = 0.2; // Taxa de aprendizado
        const L = 100; // Limite máximo de proficiência
        
        // Gerar curvas
        data.timePoints.forEach(t => {
            // Modelo Exponencial
            const exponential = L * (1 - Math.exp(-k * t));
            data.exponential.push(exponential);
            
            // Modelo Logístico
            const logistic = L / (1 + Math.exp(-k * (t - time/2)));
            data.logistic.push(logistic);
        });

        return data;
    }

    function updateCharts(data, model) {
        // Configurações comuns
        const commonOptions = {
            borderWidth: 2,
            pointRadius: 2,
            fill: false
        };

        // Atualizar gráfico principal
        learningCurveChart.data.labels = data.timePoints;
        learningCurveChart.data.datasets = [];
        
        if (model === 'exponential' || model === 'compare') {
            learningCurveChart.data.datasets.push({
                ...commonOptions,
                label: 'Exponencial',
                data: data.exponential,
                borderColor: '#4f46e5',
                backgroundColor: '#4f46e5'
            });
        }
        
        if (model === 'logistic' || model === 'compare') {
            learningCurveChart.data.datasets.push({
                ...commonOptions,
                label: 'Logístico',
                data: data.logistic,
                borderColor: '#dc2626',
                backgroundColor: '#dc2626'
            });
        }
        learningCurveChart.update();

        // Atualizar gráfico de velocidade (primeira derivada)
        speedChart.data.labels = data.timePoints;
        speedChart.data.datasets = [];
        
        if (model === 'exponential' || model === 'compare') {
            const speedExp = data.exponential.map((val, i, arr) => 
                i === 0 ? 0 : val - arr[i-1]
            );
            speedChart.data.datasets.push({
                ...commonOptions,
                label: 'Velocidade Exponencial',
                data: speedExp,
                borderColor: '#6366f1',
                backgroundColor: '#6366f1'
            });
        }
        
        if (model === 'logistic' || model === 'compare') {
            const speedLog = data.logistic.map((val, i, arr) => 
                i === 0 ? 0 : val - arr[i-1]
            );
            speedChart.data.datasets.push({
                ...commonOptions,
                label: 'Velocidade Logística',
                data: speedLog,
                borderColor: '#ef4444',
                backgroundColor: '#ef4444'
            });
        }
        speedChart.update();

        // Atualizar gráfico de aceleração (segunda derivada)
        accelerationChart.data.labels = data.timePoints;
        accelerationChart.data.datasets = [];
        
        if (model === 'exponential' || model === 'compare') {
            const accelExp = data.exponential.map((val, i, arr) => {
                if (i < 2) return 0;
                return (arr[i] - 2*arr[i-1] + arr[i-2]);
            });
            accelerationChart.data.datasets.push({
                ...commonOptions,
                label: 'Aceleração Exponencial',
                data: accelExp,
                borderColor: '#818cf8',
                backgroundColor: '#818cf8'
            });
        }
        
        if (model === 'logistic' || model === 'compare') {
            const accelLog = data.logistic.map((val, i, arr) => {
                if (i < 2) return 0;
                return (arr[i] - 2*arr[i-1] + arr[i-2]);
            });
            accelerationChart.data.datasets.push({
                ...commonOptions,
                label: 'Aceleração Logística',
                data: accelLog,
                borderColor: '#f87171',
                backgroundColor: '#f87171'
            });
        }
        accelerationChart.update();
    }

    function updateResults(data) {
        // Encontrar máximo para cada modelo
        const maxExp = Math.max(...data.exponential);
        const maxLog = Math.max(...data.logistic);
        
        // Calcular eficiência (área sob a curva / tempo total)
        const efficiencyExp = data.exponential.reduce((a, b) => a + b, 0) / data.timePoints.length;
        const efficiencyLog = data.logistic.reduce((a, b) => a + b, 0) / data.timePoints.length;
        
        // Atualizar UI
        document.getElementById('maxLearningPoint').innerHTML = 
            `<span style="color: black">📈 Exponencial: ${maxExp.toFixed(1)}% | 📊 Logístico: ${maxLog.toFixed(1)}%</span>`;
        
        document.getElementById('maxLearningRate').innerHTML = 
            `<span style="color: black">⚡ Exponencial: ${(data.exponential[1] - data.exponential[0]).toFixed(1)}%/h | 🚀 Logístico: ${(data.logistic[1] - data.logistic[0]).toFixed(1)}%/h</span>`;
        
        document.getElementById('learningEfficiency').innerHTML = 
            `<span style="color: black">🏆 Exponencial: ${efficiencyExp.toFixed(1)}% | 🎯 Logístico: ${efficiencyLog.toFixed(1)}%</span>`;
}
    // Event listeners
    calculateBtn.addEventListener('click', calculateModels);
    resetBtn.addEventListener('click', resetAll);
    // Calcular automaticamente ao carregar
    calculateModels();
function resetAll() {
        studyTimeSlider.value = 10;
        studyTimeValue.textContent = '10h';
        document.getElementById('exponential').checked = true;
        
        // Resetar gráficos
        learningCurveChart.data.datasets = [];
        learningCurveChart.update();
        
        speedChart.data.datasets = [];
        speedChart.update();
        
        accelerationChart.data.datasets = [];
        accelerationChart.update();
        
        // Resetar resultados
        document.getElementById('maxLearningPoint').textContent = '-';
        document.getElementById('maxLearningRate').textContent = '-';
        document.getElementById('learningEfficiency').textContent = '-';
    }
});