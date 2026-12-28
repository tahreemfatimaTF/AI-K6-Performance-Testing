
const fs = require('node:fs');
const path = require('node:path');

const reportDir = path.join(__dirname, '../reports');

const tests = [
    { name: 'Stress Testing', file: 'stress-results.json' },
    { name: 'Spike Testing', file: 'spike-results.json' },
    { name: 'Multiple Scenarios', file: 'scenario-results.json' }
];

const results = tests.map(test => {
    const data = JSON.parse(
        fs.readFileSync(path.join(reportDir, test.file), 'utf8')
    );

    const metrics = data.metrics;
    const thresholds = [];

    for (const [metric, details] of Object.entries(metrics)) {
        for (const [rule, result] of Object.entries(
            details.thresholds || {}
        )) {
            thresholds.push({
                metric,
                rule,
                passed: result.ok
            });
        }
    }

    return {
        test: test.name,
        average_ms: metrics.http_req_duration?.values?.avg,
        p95_ms: metrics.http_req_duration?.values?.['p(95)'],
        maximum_ms: metrics.http_req_duration?.values?.max,
        error_rate: metrics.http_req_failed?.values?.rate,
        requests: metrics.http_reqs?.values?.count,
        iterations: metrics.iterations?.values?.count,
        custom_metrics: Object.fromEntries(
            Object.entries(metrics).filter(([name]) =>
                /custom_|spike_|homepage_|news_|business_|successful_/.test(name)
            )
        ),
        thresholds,
        status: thresholds.length === 0
            ? 'UNKNOWN'
            : thresholds.every(t => t.passed)
                ? 'PASS' : 'FAIL'
    };
});

async function analyzePerformance() {
    console.log('Reading K6 performance results...');
    console.table(results.map(r => ({
        Test: r.test,
        Average: r.average_ms?.toFixed(2),
        P95: r.p95_ms?.toFixed(2),
        Errors: (r.error_rate * 100).toFixed(2) + '%',
        Status: r.status
    })));

    console.log('Gemma AI is analyzing performance results...');

    const response = await fetch(
        'http://localhost:11434/api/generate',
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'gemma3:4b',
                stream: false,
                options: {
                    temperature: 0.2,
                    num_predict: 1200
                },
                prompt: `
You are a Senior Performance QA Engineer.

Analyze these actual K6 test results:
${JSON.stringify(results, null, 2)}

Provide a professional report covering:
1. Executive Summary
2. Stress vs Spike vs Scenario Comparison
3. Threshold Pass/Fail Analysis
4. Potential Performance Bottlenecks
5. Performance Risks
6. Prioritized Improvement Recommendations
7. Final Performance Assessment

Use only the supplied metrics.
Do not invent results or claim confirmed root causes.
Explain that these are short, small-scale demo tests.
Keep the report concise and actionable.
`
            }),
            signal: AbortSignal.timeout(300000)
        }
    );

    if (!response.ok) {
        throw new Error(`Ollama API error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.response?.trim()) {
        throw new Error('AI returned an empty response.');
    }

    const report = {
        generatedAt: new Date().toISOString(),
        aiModel: 'gemma3:4b',
        results,
        aiAnalysis: data.response
    };

    fs.writeFileSync(
        path.join(reportDir, 'ai-analysis.json'),
        JSON.stringify(report, null, 2)
    );

    fs.writeFileSync(
        path.join(reportDir, 'ai-analysis.md'),
        '# AI Performance Analysis\n\n' + data.response
    );

    console.log('\n========== AI ANALYSIS ==========\n');
    console.log(data.response);
    console.log('\nAI reports generated successfully!');
}

analyzePerformance().catch(error => {
    console.error('AI Analysis Failed:', error.message);
    process.exitCode = 1;
});
