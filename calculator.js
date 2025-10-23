let currentInput = '0';
let historyExpression = '';
let calculationHistory = [];

const display = document.getElementById('display');
const historyDiv = document.getElementById('history');
const historyList = document.getElementById('historyList');

function updateDisplay() {
    display.value = currentInput;
}

function updateHistory() {
    historyDiv.textContent = historyExpression;
}

function appendNumber(num) {
    if (currentInput === '0' || currentInput === 'Error') {
        currentInput = num;
    } else {
        currentInput += num;
    }
    updateDisplay();
}

function appendOperator(op) {
    if (currentInput === 'Error') {
        return;
    }

    const lastChar = currentInput[currentInput.length - 1];

    // 如果最后一个字符是运算符，替换它
    if (['+', '-', '×', '÷', '^'].includes(lastChar)) {
        currentInput = currentInput.slice(0, -1) + op;
    } else {
        currentInput += op;
    }

    updateDisplay();
}

function appendValue(value) {
    if (currentInput === '0' || currentInput === 'Error') {
        currentInput = value;
    } else {
        currentInput += value;
    }
    updateDisplay();
}

function appendFunction(func) {
    if (currentInput === '0' || currentInput === 'Error') {
        currentInput = func;
    } else {
        currentInput += func;
    }
    updateDisplay();
}

function clearAll() {
    currentInput = '0';
    historyExpression = '';
    updateDisplay();
    updateHistory();
}

function deleteLast() {
    if (currentInput.length > 1 && currentInput !== 'Error') {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '0';
    }
    updateDisplay();
}

function calculate() {
    try {
        historyExpression = currentInput;

        // 替换符号为JavaScript可识别的运算符
        let expression = currentInput
            .replace(/×/g, '*')
            .replace(/÷/g, '/')
            .replace(/\^/g, '**')
            .replace(/π/g, Math.PI)
            .replace(/e/g, Math.E);

        // 处理科学函数
        expression = expression
            .replace(/sin\(/g, 'Math.sin(')
            .replace(/cos\(/g, 'Math.cos(')
            .replace(/tan\(/g, 'Math.tan(')
            .replace(/log\(/g, 'Math.log10(')
            .replace(/ln\(/g, 'Math.log(')
            .replace(/sqrt\(/g, 'Math.sqrt(');

        // 计算结果
        let result = eval(expression);

        // 四舍五入到合理的小数位数
        if (typeof result === 'number') {
            result = Math.round(result * 1e10) / 1e10;
        }

        // 添加到历史记录
        addToHistory(historyExpression, result);

        currentInput = result.toString();
        updateDisplay();
        updateHistory();

    } catch (error) {
        currentInput = 'Error';
        updateDisplay();
    }
}

function addToHistory(expression, result) {
    const historyItem = {
        expression: expression,
        result: result,
        timestamp: new Date().toLocaleString('zh-CN')
    };

    calculationHistory.unshift(historyItem);

    // 限制历史记录数量为50条
    if (calculationHistory.length > 50) {
        calculationHistory.pop();
    }

    // 保存到localStorage
    localStorage.setItem('calculatorHistory', JSON.stringify(calculationHistory));

    renderHistory();
}

function renderHistory() {
    historyList.innerHTML = '';

    calculationHistory.forEach((item, index) => {
        const historyElement = document.createElement('div');
        historyElement.className = 'history-item';
        historyElement.innerHTML = `
            <div class="history-expression">${item.expression}</div>
            <div class="history-result">= ${item.result}</div>
        `;

        // 点击历史记录可以恢复该结果
        historyElement.onclick = () => {
            currentInput = item.result.toString();
            updateDisplay();
        };

        historyList.appendChild(historyElement);
    });
}

function clearHistory() {
    if (confirm('确定要清除所有历史记录吗？')) {
        calculationHistory = [];
        localStorage.removeItem('calculatorHistory');
        renderHistory();
    }
}

// 键盘支持
document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') {
        appendNumber(e.key);
    } else if (e.key === '.') {
        appendNumber('.');
    } else if (e.key === '+') {
        appendOperator('+');
    } else if (e.key === '-') {
        appendOperator('-');
    } else if (e.key === '*') {
        appendOperator('×');
    } else if (e.key === '/') {
        e.preventDefault();
        appendOperator('÷');
    } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        calculate();
    } else if (e.key === 'Escape') {
        clearAll();
    } else if (e.key === 'Backspace') {
        e.preventDefault();
        deleteLast();
    } else if (e.key === '(') {
        appendValue('(');
    } else if (e.key === ')') {
        appendValue(')');
    }
});

// 页面加载时恢复历史记录
window.addEventListener('load', () => {
    const savedHistory = localStorage.getItem('calculatorHistory');
    if (savedHistory) {
        calculationHistory = JSON.parse(savedHistory);
        renderHistory();
    }
});
